import React, { useState } from 'react';
import {
  Flame,
  Thermometer,
  ThermometerSnowflake,
  AlertTriangle,
  Clock,
  Activity,
  CheckCircle2,
  RotateCcw,
  Plus,
  Minus,
  ShieldAlert,
  Info,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { MachineFleetItem, MachineType, LanguageMode } from '../types';

export interface ShiftIntensityStats {
  shiftHours24h: number;
  dutyCyclePercent: number;
  isExceeding80: boolean;
  isElevated: boolean;
  isOptimal: boolean;
  thermalRiskLevel: 'CRITICAL_OVERHEAT' | 'ELEVATED' | 'OPTIMAL';
  overheatThresholdHours: number; // 19.2 hours (80% of 24h)
  excessHours: number;
  recommendedCooldownMins: number;
  overheatRiskDetails: string;
  overheatRiskDetailsHi: string;
  recommendedAction: string;
  recommendedActionHi: string;
}

export function calculateShiftIntensity(machine: MachineFleetItem): ShiftIntensityStats {
  const shiftHours24h = Math.max(0, machine.recent24hHours ?? 0);
  const dutyCyclePercent = Number(Math.min(100, (shiftHours24h / 24) * 100).toFixed(1));
  const overheatThresholdHours = 19.2; // 80% of 24 hours
  const isExceeding80 = dutyCyclePercent >= 80.0;
  const isElevated = dutyCyclePercent >= 60.0 && dutyCyclePercent < 80.0;
  const isOptimal = dutyCyclePercent < 60.0;
  const excessHours = isExceeding80 ? Number((shiftHours24h - overheatThresholdHours).toFixed(1)) : 0;

  // Cool down estimation
  const recommendedCooldownMins = isExceeding80
    ? Math.max(30, Math.round((dutyCyclePercent - 75) * 4))
    : isElevated
    ? 15
    : 0;

  // Machine-specific thermal details
  let details = 'Continuous multi-shift duty cycle exceeds safe 80% threshold, risking thermal runaway.';
  let detailsHi = '24 घंटे में 80% से अधिक लगातार चलने के कारण मशीन के पार्ट्स ओवरहीट होने का खतरा है।';
  let action = 'Initiate mandatory 30-minute idle thermal dissipation cycle immediately.';
  let actionHi = 'मशीन को कम से कम 30 मिनट के लिए कूल-डाउन रेस्ट दें।';

  if (machine.machineType === 'Laser') {
    details = 'CO2 Reci glass tube water jacket thermal saturation (>24°C) & ZnSe focus lens heat retention causing power drop and optical fracture risk.';
    detailsHi = 'CO2 लेजर ट्यूब चिलर का पानी 24°C से ऊपर जा सकता है और फोकस लेंस ज्यादा गर्म होकर क्रैक हो सकता है।';
    action = 'Pause cutting, keep CW-5200 chiller circulating for 20 mins to stabilize coolant at 20°C.';
    actionHi = 'कटिंग रोकें और चिलर को 20 मिनट चालू रखकर पानी का तापमान 20°C तक ठंडा होने दें।';
  } else if (machine.machineType === 'CNC') {
    details = '3.5kW Spindle ceramic nose bearings thermal expansion (>48°C) and VFD inverter IGBT heatsink thermal stress.';
    detailsHi = 'CNC स्पिंडल की बेयरिंग 48°C से ज्यादा गर्म हो सकती है जिससे स्पिंडल जाम या बिट टूटने का खतरा है।';
    action = 'Stop heavy roughing passes; run spindle at low idle (5,000 RPM) for 15 mins to vent bearing heat.';
    actionHi = 'भारी कटिंग रोकें और स्पिंडल को 15 मिनट कम RPM पर चलाकर ठंडा करें।';
  } else if (machine.machineType === 'UV_DTF' && machine.name.toLowerCase().includes('dtf')) {
    details = '2.5kW Infrared curing oven quartz tubes continuously radiating; TPU plasticizer smoke accumulation & heater housing heat trap.';
    detailsHi = 'DTF पाउडर शेकर का 2.5kW इन्फ्रारेड ओवन ज्यादा देर जलने से हीट ट्रैप और स्मोक चेंबर ओवरहीट हो रहा है।';
    action = 'Turn down IR heater temp to standby (60°C) and keep exhaust fan running for 25 mins.';
    actionHi = 'ओवन हीटर का तापमान कम करें और एग्जॉस्ट ब्लोअर को 25 मिनट चलाकर धुआं व गर्मी बाहर निकालें।';
  } else if (machine.machineType === 'UV_DTF') {
    details = 'Dual 500W UV LED quartz curing lamps heat buildup & i3200 micro-piezo nozzle meniscus temperature distortion.';
    detailsHi = 'UV LED लैंप्स का तापमान बढ़ने से प्रिंटहेड की स्याही गाढ़ी होकर नोजल ब्लॉक हो सकती है।';
    action = 'Park carriage in capping station, allow UV LED water loop to cool below 25°C.';
    actionHi = 'कैरिज को कैपिंग स्टेशन पर पार्क करें और UV लैंप वाटर कूलिंग को सामान्य होने दें।';
  } else if (machine.machineType === 'Vinyl') {
    details = 'Digital DC servo motor coil continuous holding torque thermal saturation and pinch roller rubber softening.';
    detailsHi = 'विनाइल प्लॉटर की सर्वो मोटर और रबर पिंच रोलर्स ज्यादा गर्मी से ढीले हो सकते हैं।';
    action = 'Release pinch roller lever and let servo drivers cool down for 20 mins.';
    actionHi = 'पिंच रोलर लीवर को ऊपर उठाएं और मोटर को 20 मिनट ठंडा होने दें।';
  }

  return {
    shiftHours24h,
    dutyCyclePercent,
    isExceeding80,
    isElevated,
    isOptimal,
    thermalRiskLevel: isExceeding80 ? 'CRITICAL_OVERHEAT' : isElevated ? 'ELEVATED' : 'OPTIMAL',
    overheatThresholdHours,
    excessHours,
    recommendedCooldownMins,
    overheatRiskDetails: details,
    overheatRiskDetailsHi: detailsHi,
    recommendedAction: action,
    recommendedActionHi: actionHi,
  };
}

interface ShiftIntensityBadgeProps {
  stats: ShiftIntensityStats;
  compact?: boolean;
  language?: LanguageMode;
}

export function ShiftIntensityBadge({ stats, compact = false, language = 'en' }: ShiftIntensityBadgeProps) {
  if (stats.isExceeding80) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-bold rounded-full border shadow-sm ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        } bg-rose-500/20 border-rose-500/70 text-rose-300 ring-1 ring-rose-500/40 animate-pulse`}
      >
        <Flame className="w-3.5 h-3.5 text-rose-400 fill-rose-500/30" />
        <span>{stats.dutyCyclePercent}% Duty</span>
        <span className="font-extrabold text-[10px] bg-rose-500 text-slate-950 px-1.5 py-0.2 rounded-full uppercase tracking-wider">
          {language === 'hi' ? 'ओवरहीटिंग अलर्ट' : 'Overheating Risk'}
        </span>
      </span>
    );
  }

  if (stats.isElevated) {
    return (
      <span
        className={`inline-flex items-center gap-1 font-semibold rounded-full border ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        } bg-amber-500/15 border-amber-500/40 text-amber-300`}
      >
        <Thermometer className="w-3 h-3 text-amber-400" />
        <span>{stats.dutyCyclePercent}% Duty</span>
        <span className="text-[10px] text-amber-400/80 font-medium">
          ({language === 'hi' ? 'उच्च भार' : 'Elevated'})
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold rounded-full border ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      } bg-emerald-500/10 border-emerald-500/30 text-emerald-400`}
    >
      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
      <span>{stats.dutyCyclePercent}% Duty</span>
      <span className="text-[10px] text-emerald-400/80">
        ({language === 'hi' ? 'सुरक्षित' : 'Cool'})
      </span>
    </span>
  );
}

interface ShiftIntensityVisualCardProps {
  machine: MachineFleetItem;
  language: LanguageMode;
  onUpdateShiftHours: (machineId: string, newHours: number) => void;
  compact?: boolean;
}

export function ShiftIntensityVisualCard({
  machine,
  language,
  onUpdateShiftHours,
  compact = false,
}: ShiftIntensityVisualCardProps) {
  const stats = calculateShiftIntensity(machine);
  const [isQuickAdjustOpen, setIsQuickAdjustOpen] = useState(false);
  const [customInput, setCustomInput] = useState<string>(String(stats.shiftHours24h));

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(customInput);
    if (!isNaN(val) && val >= 0 && val <= 24) {
      onUpdateShiftHours(machine.id, Math.round(val * 10) / 10);
      setIsQuickAdjustOpen(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border transition-all ${
        stats.isExceeding80
          ? 'bg-gradient-to-br from-rose-950/40 via-neutral-900 to-slate-950 border-rose-500/60 ring-1 ring-rose-500/30 shadow-lg shadow-rose-950/20'
          : stats.isElevated
          ? 'bg-slate-900/90 border-amber-500/40'
          : 'bg-slate-950/70 border-slate-800'
      } ${compact ? 'p-3' : 'p-4'} space-y-3`}
    >
      {/* Top Title & Indicator */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div
            className={`p-1.5 rounded-lg border ${
              stats.isExceeding80
                ? 'bg-rose-500/20 border-rose-500/60 text-rose-400'
                : stats.isElevated
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            {stats.isExceeding80 ? (
              <Flame className="w-4 h-4 animate-bounce text-rose-400" />
            ) : (
              <Activity className="w-4 h-4 text-emerald-400" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-200">
                {language === 'hi' ? '24-घंटे शिफ्ट इंटेंसिटी' : '24-Hour Shift Intensity'}
              </span>
              {machine.ambientTempC && (
                <span className="text-[10px] font-mono text-slate-400 px-1.5 py-0.2 rounded bg-slate-800">
                  {machine.ambientTempC}°C
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 block">
              {language === 'hi'
                ? 'अधिकतम सुरक्षित ड्यूटी साइकिल: 80% (19.2 घंटे/दिन)'
                : 'Thermal Threshold: 80.0% (19.2h/24h limit)'}
            </span>
          </div>
        </div>

        <ShiftIntensityBadge stats={stats} compact={compact} language={language} />
      </div>

      {/* Visual Meter Bar with 80% Threshold Mark */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <div className="flex items-baseline gap-1 text-slate-300">
            <span className="font-mono text-sm font-black text-white">
              {stats.shiftHours24h.toFixed(1)}h
            </span>
            <span className="text-[11px] text-slate-400">/ 24.0h recorded</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`font-mono text-sm font-black ${
                stats.isExceeding80
                  ? 'text-rose-400'
                  : stats.isElevated
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {stats.dutyCyclePercent}%
            </span>
          </div>
        </div>

        {/* Multi-segmented Gauge */}
        <div className="relative w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
          {/* 80% Dotted Threshold Line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-rose-400 z-10 shadow-[0_0_8px_#f43f5e]"
            style={{ left: '80%' }}
            title="80% Overheating Safety Threshold"
          />

          {/* Active Fill Bar */}
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              stats.isExceeding80
                ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-red-600 shadow-[0_0_12px_rgba(244,63,94,0.6)]'
                : stats.isElevated
                ? 'bg-gradient-to-r from-emerald-500 to-amber-500'
                : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.min(100, stats.dutyCyclePercent)}%` }}
          />
        </div>

        {/* Gauge Scale Labels */}
        <div className="flex justify-between text-[9px] text-slate-400 font-mono pt-0.5 px-0.5">
          <span>0h (0%)</span>
          <span>12h (50%)</span>
          <span className="text-rose-400 font-bold">19.2h (80% MAX)</span>
          <span>24h (100%)</span>
        </div>
      </div>

      {/* OVERHEATING WARNING BANNER & COOL-DOWN PROTOCOL */}
      {stats.isExceeding80 && (
        <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-xs space-y-2 animate-fadeIn">
          <div className="flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-extrabold text-rose-200 block text-xs tracking-tight">
                {language === 'hi'
                  ? `⚠️ ओवरहीटिंग चेतावनी: 80% सीमा से ${stats.excessHours} घंटे अधिक लोड!`
                  : `⚠️ OVERHEATING RISK: Exceeding 80% limit by +${stats.excessHours} hours!`}
              </span>
              <p className="text-[11px] text-rose-300 leading-relaxed">
                {language === 'hi' ? stats.overheatRiskDetailsHi : stats.overheatRiskDetails}
              </p>
            </div>
          </div>

          <div className="bg-slate-950/80 p-2 rounded-lg border border-rose-500/30 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-[11px] text-rose-200 font-medium">
              <ThermometerSnowflake className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                {language === 'hi'
                  ? `सुझाव: ${stats.recommendedCooldownMins} मिनट कूल-डाउन रेस्ट`
                  : `Required: ${stats.recommendedCooldownMins}-Min Cooling Rest`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onUpdateShiftHours(machine.id, Math.max(0, stats.shiftHours24h - 4))}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500 hover:text-slate-950 border border-cyan-500/50 text-cyan-300 font-bold text-[10px] transition-colors cursor-pointer flex items-center gap-1"
              title="Apply cooling rest and reduce active 24h load"
            >
              <ThermometerSnowflake className="w-3 h-3" />
              <span>{language === 'hi' ? 'कूल-डाउन लागू करें (-4h)' : 'Log Cool-down (-4h)'}</span>
            </button>
          </div>
        </div>
      )}

      {/* QUICK SHIFT HOURS LOGGING CONTROLS */}
      <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-800/80 flex-wrap">
        <span className="text-[10px] text-slate-400 font-semibold">
          {language === 'hi' ? '24h शिफ्ट रन टाइम जोड़ें:' : 'Adjust 24h Shift Runtime:'}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onUpdateShiftHours(machine.id, Math.min(24, stats.shiftHours24h + 1))}
            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-[10px] font-bold transition-colors cursor-pointer"
            title="Log +1 active shift hour"
          >
            +1h
          </button>
          <button
            type="button"
            onClick={() => onUpdateShiftHours(machine.id, Math.min(24, stats.shiftHours24h + 2))}
            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-[10px] font-bold transition-colors cursor-pointer"
            title="Log +2 active shift hours"
          >
            +2h
          </button>
          <button
            type="button"
            onClick={() => onUpdateShiftHours(machine.id, Math.min(24, stats.shiftHours24h + 4))}
            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-rose-500 hover:text-slate-950 text-slate-200 text-[10px] font-bold transition-colors cursor-pointer"
            title="Log +4 intensive batch shift hours"
          >
            +4h
          </button>
          <button
            type="button"
            onClick={() => onUpdateShiftHours(machine.id, 0)}
            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-medium transition-colors cursor-pointer flex items-center gap-0.5"
            title="Reset 24-hour shift cycle to 0h"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomInput(String(stats.shiftHours24h));
              setIsQuickAdjustOpen(!isQuickAdjustOpen);
            }}
            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-[10px] font-bold transition-colors cursor-pointer"
            title="Set exact hours"
          >
            Edit
          </button>
        </div>
      </div>

      {/* Inline Custom Hours Input */}
      {isQuickAdjustOpen && (
        <form onSubmit={handleApplyCustom} className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-700 animate-fadeIn">
          <span className="text-[11px] text-slate-300 font-semibold whitespace-nowrap">
            {language === 'hi' ? '24-घंटे कुल समय:' : '24h Hours (0-24):'}
          </span>
          <input
            type="number"
            step="0.1"
            min="0"
            max="24"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="w-20 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 cursor-pointer"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsQuickAdjustOpen(false)}
            className="px-2 py-1 text-slate-400 text-xs hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}

interface ShiftIntensityFleetOverviewBannerProps {
  machines: MachineFleetItem[];
  language: LanguageMode;
  onFilterOverheating: () => void;
  onUpdateShiftHours: (machineId: string, newHours: number) => void;
}

export function ShiftIntensityFleetOverviewBanner({
  machines,
  language,
  onFilterOverheating,
  onUpdateShiftHours,
}: ShiftIntensityFleetOverviewBannerProps) {
  // Find all machines exceeding 80% duty cycle
  const overheatingMachines = machines
    .map((m) => ({ machine: m, stats: calculateShiftIntensity(m) }))
    .filter((item) => item.stats.isExceeding80);

  if (overheatingMachines.length === 0) {
    return null;
  }

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-rose-950/90 via-neutral-900 to-rose-950/80 border border-rose-500/60 shadow-xl shadow-rose-950/30 space-y-3 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-rose-500/30 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-rose-500 text-slate-950 font-black shrink-0 shadow-lg shadow-rose-500/40">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-base sm:text-lg text-white tracking-tight">
                {language === 'hi'
                  ? `🚨 थर्मल अलर्ट: ${overheatingMachines.length} मशीनें 24-घंटे में 80% ड्यूटी साइकिल पार कर चुकी हैं!`
                  : `🚨 THERMAL GUARD ALERT: ${overheatingMachines.length} Machine${
                      overheatingMachines.length > 1 ? 's' : ''
                    } Exceeding 80% 24-Hour Duty Cycle!`}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-rose-500 text-slate-950 font-black text-[10px] uppercase tracking-wider">
                Overheating Risk
              </span>
            </div>
            <p className="text-xs text-rose-200 mt-0.5">
              {language === 'hi'
                ? 'लेंस टूटने, स्पिंडल बेयरिंग सीज होने या लेजर ट्यूब डैमेज से बचने के लिए तत्काल कूल-डाउन अनिवार्य है।'
                : 'Continuous operation beyond 19.2h/24h induces thermal saturation, spindle bearing wear, and laser tube failure.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onFilterOverheating}
          className="px-3.5 py-1.5 rounded-xl bg-rose-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 hover:bg-rose-400 transition-all cursor-pointer shadow-md shrink-0 self-start sm:self-auto"
        >
          <span>{language === 'hi' ? 'ओवरहीट मशीनें देखें' : 'View Overheating Machines'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Flagged Machines Chips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
        {overheatingMachines.map(({ machine, stats }) => (
          <div
            key={machine.id}
            className="p-3 rounded-2xl bg-slate-950/80 border border-rose-500/40 flex items-center justify-between gap-3 text-xs"
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-white">{machine.name}</span>
                <span className="font-mono text-rose-400 font-black bg-rose-950/60 px-1.5 py-0.2 rounded border border-rose-500/30 text-[11px]">
                  {stats.dutyCyclePercent}% ({stats.shiftHours24h}h / 24h)
                </span>
              </div>
              <p className="text-[11px] text-slate-300 line-clamp-1">
                {language === 'hi' ? stats.recommendedActionHi : stats.recommendedAction}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onUpdateShiftHours(machine.id, Math.max(0, stats.shiftHours24h - 4))}
              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 hover:text-slate-950 border border-cyan-500/40 text-cyan-300 font-bold text-[10px] transition-colors cursor-pointer shrink-0 flex items-center gap-1"
              title="Apply thermal relief rest"
            >
              <ThermometerSnowflake className="w-3 h-3" />
              <span>Cool Down</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
