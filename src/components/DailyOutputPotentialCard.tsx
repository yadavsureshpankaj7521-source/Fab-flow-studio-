import React, { useState, useMemo } from 'react';
import {
  Zap,
  Cpu,
  Flame,
  Scissors,
  Printer,
  Clock,
  TrendingUp,
  Activity,
  Layers,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  BarChart3,
  Calendar,
  DollarSign,
  Maximize2,
  ChevronRight,
} from 'lucide-react';
import { WorkflowPackage, LanguageMode, MachineType, MachineFleetItem } from '../types';
import { INITIAL_MACHINE_FLEET } from '../data/maintenanceDatabase';

interface DailyOutputPotentialCardProps {
  currentWorkflow: WorkflowPackage;
  language: LanguageMode;
  onNavigateToTab?: (tab: string) => void;
}

export const DailyOutputPotentialCard: React.FC<DailyOutputPotentialCardProps> = ({
  currentWorkflow,
  language,
  onNavigateToTab,
}) => {
  // Custom Shift & Factory Setup
  const [shiftHours, setShiftHours] = useState<number>(8);
  const [shiftCount, setShiftCount] = useState<number>(1);
  const [oeeEfficiencyPct, setOeeEfficiencyPct] = useState<number>(85); // Overall Equipment Effectiveness / Uptime Buffer
  const [showConfigDrawer, setShowConfigDrawer] = useState<boolean>(false);

  // Machine Availability State (synced from localStorage or default fleet)
  const [fleet] = useState<MachineFleetItem[]>(() => {
    try {
      const saved = localStorage.getItem('fabflow_machine_maintenance_fleet');
      return saved ? JSON.parse(saved) : INITIAL_MACHINE_FLEET;
    } catch {
      return INITIAL_MACHINE_FLEET;
    }
  });

  // Calculate Machine Availability & Operational Health
  const machineAvailability = useMemo(() => {
    // Check which machine types are healthy/available vs maintenance due
    const statusMap: Record<MachineType, {
      total: number;
      available: number;
      maintenanceDue: number;
      avgUptimePct: number;
      status: 'operational' | 'degraded' | 'offline';
      models: string[];
    }> = {
      Laser: { total: 0, available: 0, maintenanceDue: 0, avgUptimePct: 100, status: 'operational', models: [] },
      CNC: { total: 0, available: 0, maintenanceDue: 0, avgUptimePct: 100, status: 'operational', models: [] },
      Vinyl: { total: 0, available: 0, maintenanceDue: 0, avgUptimePct: 100, status: 'operational', models: [] },
      UV_DTF: { total: 0, available: 0, maintenanceDue: 0, avgUptimePct: 100, status: 'operational', models: [] },
    };

    fleet.forEach((m) => {
      const t = m.machineType;
      if (statusMap[t]) {
        statusMap[t].total += 1;
        statusMap[t].models.push(m.name);
        if (m.status === 'healthy' || m.status === 'optimal') {
          statusMap[t].available += 1;
        } else if (m.status === 'maintenance_due' || m.status === 'warning') {
          statusMap[t].maintenanceDue += 1;
          // degraded operational capacity
          statusMap[t].available += 0.75;
        } else {
          // offline or critical
          statusMap[t].available += 0.2;
        }
      }
    });

    // Compute uptime percentage per type
    (Object.keys(statusMap) as MachineType[]).forEach((type) => {
      const entry = statusMap[type];
      if (entry.total > 0) {
        entry.avgUptimePct = Math.min(100, Math.round((entry.available / entry.total) * 100));
        entry.status = entry.avgUptimePct >= 80 ? 'operational' : entry.avgUptimePct >= 50 ? 'degraded' : 'offline';
      } else {
        // Fallback default
        entry.total = 1;
        entry.available = 1;
        entry.avgUptimePct = 95;
        entry.status = 'operational';
      }
    });

    return statusMap;
  }, [fleet]);

  // Extract batch cycle times from active workflow recipe
  const recipeData = useMemo(() => {
    // Extract minutes from estimated automated time (e.g., "28 - 35 Minutes" -> 30)
    const timeMatch = currentWorkflow.estimatedAutomatedTime.match(/(\d+)/);
    const cycleTimeMinutes = timeMatch ? parseInt(timeMatch[0], 10) : 30;

    const piecesPerBatch = currentWorkflow.batchOptimization?.piecesPerSheet || 12;
    const materialUtilization = currentWorkflow.batchOptimization?.materialUtilizationPct || 88;

    // Identify primary machines involved in the recipe
    const machinesInWorkflow = currentWorkflow.machinesUsed?.map((m) => m.machineType) || ['Laser'];
    const activeMachinesCount = machinesInWorkflow.length || 1;

    // Compute bottleneck machine factor based on availability of required machines
    let bottleneckFactor = 1.0;
    let bottleneckMachine = machinesInWorkflow[0] || 'Laser';
    let lowestUptime = 100;

    machinesInWorkflow.forEach((mType) => {
      const avail = machineAvailability[mType];
      if (avail && avail.avgUptimePct < lowestUptime) {
        lowestUptime = avail.avgUptimePct;
        bottleneckMachine = mType;
        bottleneckFactor = avail.available / Math.max(1, avail.total);
      }
    });

    return {
      cycleTimeMinutes,
      piecesPerBatch,
      materialUtilization,
      machinesInWorkflow,
      activeMachinesCount,
      bottleneckFactor: Math.max(0.3, Math.min(1.0, bottleneckFactor)),
      bottleneckMachine,
      lowestUptime,
    };
  }, [currentWorkflow, machineAvailability]);

  // Overall Daily Output & Capacity Calculations
  const outputMetrics = useMemo(() => {
    const totalWorkingHours = shiftHours * shiftCount;
    const effectiveWorkingMinutes = totalWorkingHours * 60 * (oeeEfficiencyPct / 100);

    // Number of theoretical batches machine can process
    const idealBatchesDaily = effectiveWorkingMinutes / Math.max(5, recipeData.cycleTimeMinutes);
    const actualBatchesDaily = idealBatchesDaily * recipeData.bottleneckFactor;

    // Total finished units / parts produced
    const theoreticalMaxUnits = Math.round((totalWorkingHours * 60 / Math.max(5, recipeData.cycleTimeMinutes)) * recipeData.piecesPerBatch);
    const realisticDailyUnits = Math.round(actualBatchesDaily * recipeData.piecesPerBatch);
    const hourlyThroughputUnits = Math.round(realisticDailyUnits / totalWorkingHours);

    // Sheets / Stock Consumed
    const sheetsConsumedDaily = Math.ceil(actualBatchesDaily);

    // Waste vs Useful Material Finished
    const materialEfficiencyPct = recipeData.materialUtilization;
    const scrapWasteLossUnits = Math.round(realisticDailyUnits * ((100 - materialEfficiencyPct) / 100));

    // Estimated Financial Output Value
    const estimatedValuePerUnit = 280; // Estimated market fabrication yield per piece (INR baseline)
    const estimatedDailyGrossYield = realisticDailyUnits * estimatedValuePerUnit;
    const monthlyProjectedUnits = realisticDailyUnits * 26; // 26 working days

    // Machine Fleet Availability Index
    const overallFleetHealthPct = Math.round(
      recipeData.machinesInWorkflow.reduce((acc, curr) => acc + (machineAvailability[curr]?.avgUptimePct || 90), 0) /
        Math.max(1, recipeData.machinesInWorkflow.length)
    );

    return {
      totalWorkingHours,
      effectiveWorkingMinutes,
      idealBatchesDaily: Math.round(idealBatchesDaily * 10) / 10,
      actualBatchesDaily: Math.round(actualBatchesDaily * 10) / 10,
      theoreticalMaxUnits,
      realisticDailyUnits,
      hourlyThroughputUnits,
      sheetsConsumedDaily,
      materialEfficiencyPct,
      scrapWasteLossUnits,
      estimatedDailyGrossYield,
      monthlyProjectedUnits,
      overallFleetHealthPct,
    };
  }, [shiftHours, shiftCount, oeeEfficiencyPct, recipeData, machineAvailability]);

  const getMachineIcon = (type: MachineType) => {
    switch (type) {
      case 'Laser':
        return Flame;
      case 'CNC':
        return Cpu;
      case 'Vinyl':
        return Scissors;
      case 'UV_DTF':
        return Printer;
      default:
        return Zap;
    }
  };

  return (
    <div
      id="daily-output-potential-card"
      className="bg-gradient-to-br from-neutral-950 via-slate-950 to-neutral-900 border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden transition-all duration-300"
    >
      {/* Ambient background glow accents */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10 relative z-10">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {language === 'hi'
                  ? 'दैनिक उत्पादन क्षमता'
                  : language === 'hinglish'
                  ? 'Daily Output Potential Engine'
                  : 'Daily Output Potential'}
              </span>
            </div>

            {/* Machine Availability Badge */}
            <div
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                outputMetrics.overallFleetHealthPct >= 80
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              <Activity className="w-3 h-3" />
              <span>
                {outputMetrics.overallFleetHealthPct}% {language === 'hi' ? 'मशीन उपलब्धता' : 'Fleet Availability'}
              </span>
            </div>

            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold">
              {shiftHours * shiftCount}h Shift ({oeeEfficiencyPct}% OEE)
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span>
              {language === 'hi'
                ? 'लाइव फ़ैक्ट्री उत्पादन और थ्रूपुट पूर्वानुमान'
                : 'Production Recipe & Machine Availability Output'}
            </span>
          </h3>

          <p className="text-xs text-slate-400 max-w-2xl">
            {language === 'hi'
              ? `वर्तमान रेसिपी (${currentWorkflow.jobTitle.slice(0, 45)}...) और मशीन फ्लीट हेल्थ के आधार पर गणना किया गया वास्तविक दैनिक उत्पादन।`
              : `Real-time calculation combining active CAM batch recipe, sheet nesting yield, and operational machine uptime.`}
          </p>
        </div>

        {/* Action / Config Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowConfigDrawer(!showConfigDrawer)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
              showConfigDrawer
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-neutral-900 hover:bg-neutral-800 border-white/10 text-slate-200 hover:text-white'
            }`}
            title="Configure shift hours, machine shifts, and OEE buffer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showConfigDrawer ? 'Close Config' : 'Adjust Shift'}</span>
          </button>

          {onNavigateToTab && (
            <button
              type="button"
              onClick={() => onNavigateToTab('analytics')}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition-all flex items-center gap-1 cursor-pointer shadow-md shadow-emerald-500/20"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'प्रॉफिट देखें' : 'View ROI & Costs'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* CONFIG DRAWER (Collapsible shift & OEE parameters) */}
      {showConfigDrawer && (
        <div className="mt-4 p-4 rounded-2xl bg-black/60 border border-amber-500/30 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span>Workshop Capacity Calibration</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Dynamic Multipliers</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {/* Shift Duration */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span className="font-semibold">Shift Hours per Day:</span>
                <span className="font-mono font-bold text-amber-400">{shiftHours} Hours</span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {[6, 8, 10, 12].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setShiftHours(h)}
                    className={`py-1 rounded-lg font-bold text-xs transition-all ${
                      shiftHours === h
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-neutral-900 border border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>

            {/* Shift Count */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span className="font-semibold">Number of Shifts:</span>
                <span className="font-mono font-bold text-cyan-400">{shiftCount} Shift{shiftCount > 1 ? 's' : ''} ({shiftHours * shiftCount}h Total)</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {[1, 2, 3].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setShiftCount(s)}
                    className={`py-1 rounded-lg font-bold text-xs transition-all ${
                      shiftCount === s
                        ? 'bg-cyan-500 text-slate-950 shadow-sm'
                        : 'bg-neutral-900 border border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {s} {s === 1 ? 'Single' : s === 2 ? 'Double' : '24h Triple'}
                  </button>
                ))}
              </div>
            </div>

            {/* OEE Buffer */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span className="font-semibold">OEE / Operational Uptime:</span>
                <span className="font-mono font-bold text-emerald-400">{oeeEfficiencyPct}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={98}
                step={2}
                value={oeeEfficiencyPct}
                onChange={(e) => setOeeEfficiencyPct(parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>50% (Heavy Setup)</span>
                <span>85% (FabFlow Avg)</span>
                <span>98% (Continuous)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CORE 4-METRIC OUTPUT DASHBOARD GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-5 relative z-10">
        {/* Metric 1: Realistic Daily Output */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/50 via-neutral-900 to-black/60 border border-amber-500/40 relative overflow-hidden group hover:border-amber-500/70 transition-all">
          <div className="flex items-center justify-between text-amber-300">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {language === 'hi' ? 'दैनिक फिनिश्ड आउटपुट' : 'Daily Output Potential'}
            </span>
            <span className="p-1 rounded-lg bg-amber-500/20 text-amber-300">
              <Zap className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono tracking-tight">
              {outputMetrics.realisticDailyUnits.toLocaleString()}
            </span>
            <span className="text-xs text-slate-300 font-semibold">pcs / day</span>
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Throughput:</span>
            <span className="font-bold text-white font-mono">{outputMetrics.hourlyThroughputUnits} pcs / hr</span>
          </div>
        </div>

        {/* Metric 2: Batches & Sheet Capacity */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-950/40 via-neutral-900 to-black/60 border border-blue-500/30 group hover:border-blue-500/60 transition-all">
          <div className="flex items-center justify-between text-blue-300">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {language === 'hi' ? 'बैच और शीट खपत' : 'Daily Batches & Sheets'}
            </span>
            <span className="p-1 rounded-lg bg-blue-500/20 text-blue-300">
              <Layers className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-blue-400 font-mono tracking-tight">
              {outputMetrics.actualBatchesDaily}
            </span>
            <span className="text-xs text-slate-300 font-semibold">cycles / day</span>
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Sheet Stock:</span>
            <span className="font-bold text-cyan-300 font-mono">{outputMetrics.sheetsConsumedDaily} Full Sheets</span>
          </div>
        </div>

        {/* Metric 3: Monthly Projected Production */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-950/40 via-neutral-900 to-black/60 border border-purple-500/30 group hover:border-purple-500/60 transition-all">
          <div className="flex items-center justify-between text-purple-300">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {language === 'hi' ? 'मासिक क्षमता (26 दिन)' : 'Monthly Output Run'}
            </span>
            <span className="p-1 rounded-lg bg-purple-500/20 text-purple-300">
              <Calendar className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-purple-400 font-mono tracking-tight">
              {outputMetrics.monthlyProjectedUnits.toLocaleString()}
            </span>
            <span className="text-xs text-slate-300 font-semibold">pcs / mo</span>
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Yield Est:</span>
            <span className="font-bold text-purple-200 font-mono">₹{outputMetrics.estimatedDailyGrossYield.toLocaleString()}/day</span>
          </div>
        </div>

        {/* Metric 4: Material Yield & Scrap Defense */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-neutral-900 to-black/60 border border-emerald-500/30 group hover:border-emerald-500/60 transition-all">
          <div className="flex items-center justify-between text-emerald-300">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {language === 'hi' ? 'नेस्टिंग उपयोग व बचत' : 'Material Utilization'}
            </span>
            <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono tracking-tight">
              {outputMetrics.materialEfficiencyPct}%
            </span>
            <span className="text-xs text-slate-300 font-semibold">Yield Rate</span>
          </div>

          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Cycle Time:</span>
            <span className="font-bold text-emerald-300 font-mono">{recipeData.cycleTimeMinutes}m / batch</span>
          </div>
        </div>
      </div>

      {/* MACHINE FLEET AVAILABILITY & BOTTLENECK ANALYSIS ROW */}
      <div className="mt-4 p-4 rounded-2xl bg-black/40 border border-white/5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-slate-200">
              {language === 'hi'
                ? 'रेसिपी मशीन निर्भरता और फ्लीट स्वास्थ्य स्थिति:'
                : 'Active Recipe Machine Dependencies & Live Fleet Availability:'}
            </span>
          </div>

          {recipeData.bottleneckFactor < 0.9 && (
            <div className="flex items-center gap-1.5 text-[11px] text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                {language === 'hi'
                  ? `${recipeData.bottleneckMachine} पर मेंटेनेंस बाकी होने से थ्रूपुट ${(100 - recipeData.lowestUptime)}% कम है`
                  : `Bottleneck: ${recipeData.bottleneckMachine} maintenance pending (${recipeData.lowestUptime}% uptime)`}
              </span>
            </div>
          )}
        </div>

        {/* Machine Status Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(['Laser', 'CNC', 'UV_DTF', 'Vinyl'] as MachineType[]).map((type) => {
            const avail = machineAvailability[type];
            const isUsedInCurrentRecipe = recipeData.machinesInWorkflow.includes(type);
            const Icon = getMachineIcon(type);

            return (
              <div
                key={type}
                className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                  isUsedInCurrentRecipe
                    ? 'bg-neutral-900/90 border-white/20 shadow-md ring-1 ring-amber-500/30'
                    : 'bg-black/40 border-white/5 opacity-70'
                }`}
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <div
                    className={`p-1.5 rounded-lg shrink-0 ${
                      avail.status === 'operational'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : avail.status === 'degraded'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold text-white flex items-center gap-1">
                      <span>{type}</span>
                      {isUsedInCurrentRecipe && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Active in recipe" />
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {avail.available}/{avail.total} Ready
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-xs font-mono font-bold ${
                      avail.avgUptimePct >= 80
                        ? 'text-emerald-400'
                        : avail.avgUptimePct >= 50
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {avail.avgUptimePct}%
                  </span>
                  <span className="block text-[9px] text-slate-500 uppercase">
                    {avail.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
