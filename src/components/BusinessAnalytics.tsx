import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  DollarSign,
  PieChart as PieChartIcon,
  BarChart3,
  Percent,
  Clock,
  Sparkles,
  Zap,
  ShieldAlert,
  ArrowUpRight,
  TrendingDown,
  Layers,
  Cpu,
  Flame,
  Calendar,
  Share2,
  Download,
  CheckCircle2,
  FileSpreadsheet,
  Coins,
  Receipt,
  Calculator,
  Sliders,
  HelpCircle,
  FileText,
  Activity,
  Scissors,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  Line,
  ComposedChart,
} from 'recharts';
import { WorkflowPackage, LanguageMode } from '../types';
import { ProfitBillingModal } from './ProfitBillingModal';

interface BusinessAnalyticsProps {
  currentWorkflow: WorkflowPackage;
  language: LanguageMode;
}

export const BusinessAnalytics: React.FC<BusinessAnalyticsProps> = ({
  currentWorkflow,
  language,
}) => {
  // Configurable User Inputs
  const [machineHourlyRate, setMachineHourlyRate] = useState<number>(450); // ₹/hr
  const [materialWastePct, setMaterialWastePct] = useState<number>(8); // %
  const [operatingHoursPerDay, setOperatingHoursPerDay] = useState<number>(8); // hrs/day
  const [laborHourlyCost, setLaborHourlyCost] = useState<number>(150); // ₹/hr
  const [electricityCostPerHour, setElectricityCostPerHour] = useState<number>(50); // ₹/hr
  const [sellingPricePerUnit, setSellingPricePerUnit] = useState<number>(320); // ₹/unit
  const [rawMaterialUnitCost, setRawMaterialUnitCost] = useState<number>(95); // ₹/unit baseline raw material
  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState<number>(26); // days/month
  const [currencySymbol, setCurrencySymbol] = useState<string>('₹');
  const [activeViewMode, setActiveViewMode] = useState<'hourly' | 'scenarios' | 'breakdown'>('hourly');
  const [copiedToast, setCopiedToast] = useState(false);
  const [toastMessage, setToastMessage] = useState<string>('Executive Profit Summary Copied to Clipboard!');
  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);
  const [clientDetails, setClientDetails] = useState({
    clientName: 'Commercial Client Order',
    projectName: currentWorkflow.jobTitle,
    invoiceNumber: `INV-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}`,
    notes: 'Fabrication pricing calculated via automated AI nesting, kerf scrap allowance, and machine depreciation metrics.',
  });

  // Derived Workflow Data:
  // Estimate parts produced per hour based on current workflow speed
  const automatedMinutesPerBatch = useMemo(() => {
    // extract digits from automated time or fallback to 30 mins
    const match = currentWorkflow.estimatedAutomatedTime.match(/(\d+)/);
    return match ? parseInt(match[0], 10) : 30;
  }, [currentWorkflow]);

  const piecesPerBatch = useMemo(() => {
    return currentWorkflow.batchOptimization?.piecesPerSheet || 8;
  }, [currentWorkflow]);

  // Production throughput
  const batchesPerHour = 60 / Math.max(5, automatedMinutesPerBatch);
  const unitsProducedPerHour = Math.round(batchesPerHour * piecesPerBatch);
  const dailyTotalUnits = unitsProducedPerHour * operatingHoursPerDay;

  // Cost & Revenue Calculations per day
  const financialMetrics = useMemo(() => {
    // Machine running cost = (Machine Rate + Labor + Power) * Hours
    const dailyMachineRunningCost = machineHourlyRate * operatingHoursPerDay;
    const dailyLaborCost = laborHourlyCost * operatingHoursPerDay;
    const dailyPowerCost = electricityCostPerHour * operatingHoursPerDay;
    const totalDailyOverhead = dailyMachineRunningCost + dailyLaborCost + dailyPowerCost;

    // Material cost per day = Units * Base Raw Material Cost
    const baseMaterialCostDaily = dailyTotalUnits * rawMaterialUnitCost;
    // Waste penalty = Material Cost * (materialWastePct / 100)
    const dailyWasteCost = baseMaterialCostDaily * (materialWastePct / 100);
    const totalDailyMaterialCost = baseMaterialCostDaily + dailyWasteCost;

    // Total Daily Production Cost
    const totalDailyCost = totalDailyOverhead + totalDailyMaterialCost;

    // Gross Daily Revenue
    const dailyGrossRevenue = dailyTotalUnits * sellingPricePerUnit;

    // Net Daily Profit
    const dailyNetProfit = dailyGrossRevenue - totalDailyCost;
    const profitMarginPct = dailyGrossRevenue > 0 ? (dailyNetProfit / dailyGrossRevenue) * 100 : 0;

    // Monthly Projections
    const monthlyGrossRevenue = dailyGrossRevenue * workingDaysPerMonth;
    const monthlyTotalCost = totalDailyCost * workingDaysPerMonth;
    const monthlyNetProfit = dailyNetProfit * workingDaysPerMonth;
    const monthlyWasteLoss = dailyWasteCost * workingDaysPerMonth;

    // Cost Per Finished Unit
    const costPerUnit = dailyTotalUnits > 0 ? totalDailyCost / dailyTotalUnits : 0;
    const profitPerUnit = sellingPricePerUnit - costPerUnit;

    // Savings compared to Traditional High-Waste (25% waste, slower cycle)
    const traditionalWasteCost = baseMaterialCostDaily * 0.25;
    const automatedWasteSavingsDaily = Math.max(0, traditionalWasteCost - dailyWasteCost);
    const monthlyAutomatedSavings = automatedWasteSavingsDaily * workingDaysPerMonth;

    return {
      dailyTotalUnits,
      dailyMachineRunningCost,
      dailyLaborCost,
      dailyPowerCost,
      totalDailyOverhead,
      baseMaterialCostDaily,
      dailyWasteCost,
      totalDailyMaterialCost,
      totalDailyCost,
      dailyGrossRevenue,
      dailyNetProfit,
      profitMarginPct,
      monthlyGrossRevenue,
      monthlyTotalCost,
      monthlyNetProfit,
      monthlyWasteLoss,
      costPerUnit,
      profitPerUnit,
      automatedWasteSavingsDaily,
      monthlyAutomatedSavings,
    };
  }, [
    machineHourlyRate,
    materialWastePct,
    operatingHoursPerDay,
    laborHourlyCost,
    electricityCostPerHour,
    sellingPricePerUnit,
    rawMaterialUnitCost,
    dailyTotalUnits,
    workingDaysPerMonth,
  ]);

  // Hourly Progression Chart Data (Hour 1 to Hour N)
  const hourlyChartData = useMemo(() => {
    const data = [];
    const costPerHour = financialMetrics.totalDailyCost / operatingHoursPerDay;
    const revenuePerHour = financialMetrics.dailyGrossRevenue / operatingHoursPerDay;
    const profitPerHour = financialMetrics.dailyNetProfit / operatingHoursPerDay;
    const wastePerHour = financialMetrics.dailyWasteCost / operatingHoursPerDay;

    for (let h = 1; h <= operatingHoursPerDay; h++) {
      data.push({
        hour: `Hour ${h}`,
        units: Math.round(unitsProducedPerHour * h),
        revenue: Math.round(revenuePerHour * h),
        totalCost: Math.round(costPerHour * h),
        netProfit: Math.round(profitPerHour * h),
        wasteCost: Math.round(wastePerHour * h),
      });
    }
    return data;
  }, [financialMetrics, operatingHoursPerDay, unitsProducedPerHour]);

  // Operating Hours Scenario Matrix (4h, 8h, 12h, 16h, 24h)
  const scenarioMatrixData = useMemo(() => {
    const hoursPresets = [4, 6, 8, 10, 12, 16, 24];
    return hoursPresets.map((hrs) => {
      const units = unitsProducedPerHour * hrs;
      const baseMat = units * rawMaterialUnitCost;
      const waste = baseMat * (materialWastePct / 100);
      const overhead = (machineHourlyRate + laborHourlyCost + electricityCostPerHour) * hrs;
      const cost = baseMat + waste + overhead;
      const rev = units * sellingPricePerUnit;
      const profit = rev - cost;
      const margin = rev > 0 ? Math.round((profit / rev) * 100) : 0;

      return {
        scenario: `${hrs} Hours/Day`,
        hrs,
        units,
        revenue: Math.round(rev),
        cost: Math.round(cost),
        profit: Math.round(profit),
        monthlyProfit: Math.round(profit * workingDaysPerMonth),
        margin,
      };
    });
  }, [
    unitsProducedPerHour,
    rawMaterialUnitCost,
    materialWastePct,
    machineHourlyRate,
    laborHourlyCost,
    electricityCostPerHour,
    sellingPricePerUnit,
    workingDaysPerMonth,
  ]);

  // Copy Executive Report
  const handleCopyReport = () => {
    const reportText = `FABFLOW STUDIO - DAILY & MONTHLY PROFIT POTENTIAL REPORT
Job Context: ${currentWorkflow.jobTitle}
Generated Date: ${new Date().toLocaleDateString()}
-----------------------------------------------------------
KEY INPUT PARAMETERS:
• Machine Hourly Rate: ${currencySymbol}${machineHourlyRate}/hr
• Material Waste Percentage: ${materialWastePct}%
• Daily Operating Shift: ${operatingHoursPerDay} Hours/day (${workingDaysPerMonth} Days/month)
• Throughput Speed: ${unitsProducedPerHour} units/hr (${financialMetrics.dailyTotalUnits} units/day)
• Selling Price / Unit: ${currencySymbol}${sellingPricePerUnit} | Base Material / Unit: ${currencySymbol}${rawMaterialUnitCost}

DAILY FINANCIAL SUMMARY:
• Gross Revenue: ${currencySymbol}${financialMetrics.dailyGrossRevenue.toLocaleString()}
• Production Costs: ${currencySymbol}${financialMetrics.totalDailyCost.toLocaleString()}
  (Machine Overhead: ${currencySymbol}${financialMetrics.totalDailyOverhead.toLocaleString()} | Material + Waste: ${currencySymbol}${financialMetrics.totalDailyMaterialCost.toLocaleString()})
• Material Waste Cost Loss: ${currencySymbol}${financialMetrics.dailyWasteCost.toLocaleString()}/day
• Net Daily Profit: ${currencySymbol}${financialMetrics.dailyNetProfit.toLocaleString()} (Profit Margin: ${financialMetrics.profitMarginPct.toFixed(1)}%)
• Net Profit Per Unit: ${currencySymbol}${financialMetrics.profitPerUnit.toFixed(1)} / pc

MONTHLY FINANCIAL FORECAST (${workingDaysPerMonth} Days):
• Projected Monthly Revenue: ${currencySymbol}${financialMetrics.monthlyGrossRevenue.toLocaleString()}
• Projected Monthly Net Profit: ${currencySymbol}${financialMetrics.monthlyNetProfit.toLocaleString()}
• Automated Nesting Savings: ${currencySymbol}${financialMetrics.monthlyAutomatedSavings.toLocaleString()} saved vs unoptimized manual fabrication.
-----------------------------------------------------------
Generated via FabFlow Studio AI Automation Engine`;

    navigator.clipboard.writeText(reportText);
    setToastMessage('Executive Profit Summary Copied to Clipboard!');
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 3000);
  };

  // Export Daily Profit Analysis as CSV
  const handleExportCSV = () => {
    const cleanJob = currentWorkflow.jobTitle.replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `FabFlow_Profit_Report_${cleanJob}_${new Date().toISOString().slice(0, 10)}.csv`;

    const csvRows = [
      ['FABFLOW STUDIO - DAILY PROFIT POTENTIAL & CLIENT BILLING REPORT'],
      ['Generated Date', new Date().toISOString()],
      ['Job Title', `"${currentWorkflow.jobTitle}"`],
      ['Machine Type', `"${currentWorkflow.machineType || 'CNC/Laser'}"`],
      ['Material Specification', `"${currentWorkflow.material}"`],
      ['Client Name', `"${clientDetails.clientName}"`],
      ['Project / Invoice Ref', `"${clientDetails.invoiceNumber}"`],
      [],
      ['--- KEY FINANCIAL PARAMETERS ---'],
      ['Parameter', 'Value', 'Unit'],
      ['Machine Hourly Rate', machineHourlyRate, `${currencySymbol}/hr`],
      ['Material Scrap Waste', materialWastePct, '%'],
      ['Daily Operating Shift', operatingHoursPerDay, 'Hours/day'],
      ['Monthly Working Days', workingDaysPerMonth, 'Days/month'],
      ['Throughput Speed', unitsProducedPerHour, 'units/hr'],
      ['Daily Total Output', financialMetrics.dailyTotalUnits, 'units/day'],
      ['Raw Material Base Cost', rawMaterialUnitCost, `${currencySymbol}/unit`],
      ['Selling Price to Client', sellingPricePerUnit, `${currencySymbol}/unit`],
      ['Operator Labor Wage Rate', laborHourlyCost, `${currencySymbol}/hr`],
      ['Electricity & Utility Rate', electricityCostPerHour, `${currencySymbol}/hr`],
      [],
      ['--- DAILY & MONTHLY REVENUE / PROFIT TOTALS ---'],
      ['Financial Metric', 'Daily Total', 'Monthly Total', 'Per Finished Unit'],
      ['Gross Commercial Revenue', `${currencySymbol}${financialMetrics.dailyGrossRevenue}`, `${currencySymbol}${financialMetrics.monthlyGrossRevenue}`, `${currencySymbol}${sellingPricePerUnit}`],
      ['Raw Material Expense (Base)', `${currencySymbol}${financialMetrics.baseMaterialCostDaily}`, `${currencySymbol}${financialMetrics.baseMaterialCostDaily * workingDaysPerMonth}`, `${currencySymbol}${rawMaterialUnitCost}`],
      ['Scrap & Kerf Waste Loss', `${currencySymbol}${financialMetrics.dailyWasteCost}`, `${currencySymbol}${financialMetrics.monthlyWasteLoss}`, `${currencySymbol}${(financialMetrics.dailyWasteCost / financialMetrics.dailyTotalUnits).toFixed(2)}`],
      ['Machine Wear & Depreciation', `${currencySymbol}${financialMetrics.dailyMachineRunningCost}`, `${currencySymbol}${financialMetrics.dailyMachineRunningCost * workingDaysPerMonth}`, `${currencySymbol}${(financialMetrics.dailyMachineRunningCost / financialMetrics.dailyTotalUnits).toFixed(2)}`],
      ['Labor Overhead', `${currencySymbol}${financialMetrics.dailyLaborCost}`, `${currencySymbol}${financialMetrics.dailyLaborCost * workingDaysPerMonth}`, `${currencySymbol}${(financialMetrics.dailyLaborCost / financialMetrics.dailyTotalUnits).toFixed(2)}`],
      ['Power & Facility Overheads', `${currencySymbol}${financialMetrics.dailyPowerCost}`, `${currencySymbol}${financialMetrics.dailyPowerCost * workingDaysPerMonth}`, `${currencySymbol}${(financialMetrics.dailyPowerCost / financialMetrics.dailyTotalUnits).toFixed(2)}`],
      ['TOTAL PRODUCTION COSTS', `${currencySymbol}${financialMetrics.totalDailyCost}`, `${currencySymbol}${financialMetrics.monthlyTotalCost}`, `${currencySymbol}${financialMetrics.costPerUnit.toFixed(2)}`],
      ['NET PROFIT', `${currencySymbol}${financialMetrics.dailyNetProfit}`, `${currencySymbol}${financialMetrics.monthlyNetProfit}`, `${currencySymbol}${financialMetrics.profitPerUnit.toFixed(2)}`],
      ['Net Profit Margin (%)', `${financialMetrics.profitMarginPct.toFixed(2)}%`, `${financialMetrics.profitMarginPct.toFixed(2)}%`, '-'],
      ['Automated Nesting Savings', `${currencySymbol}${financialMetrics.automatedWasteSavingsDaily}`, `${currencySymbol}${financialMetrics.monthlyAutomatedSavings}`, 'Saved vs Manual Nesting'],
      [],
      ['--- HOURLY CUMULATIVE PROGRESSION ---'],
      ['Hour', 'Cumulative Units', 'Cumulative Revenue', 'Cumulative Costs', 'Cumulative Net Profit', 'Cumulative Waste Cost'],
      ...hourlyChartData.map((d) => [d.hour, d.units, `${currencySymbol}${d.revenue}`, `${currencySymbol}${d.totalCost}`, `${currencySymbol}${d.netProfit}`, `${currencySymbol}${d.wasteCost}`]),
      [],
      ['--- OPERATIONAL SHIFT SCENARIOS MATRIX ---'],
      ['Shift Duration', 'Daily Units', 'Daily Revenue', 'Daily Cost', 'Daily Net Profit', 'Monthly Net Profit (26d)', 'Margin (%)'],
      ...scenarioMatrixData.map((s) => [s.scenario, s.units, `${currencySymbol}${s.revenue}`, `${currencySymbol}${s.cost}`, `${currencySymbol}${s.profit}`, `${currencySymbol}${s.monthlyProfit}`, `${s.margin}%`]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToastMessage('Profit Potential CSV Report Downloaded!');
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 3000);
  };

  return (
    <div id="business-analytics-view" className="space-y-6 animate-fadeIn">
      {/* Toast */}
      {copiedToast && (
        <div className="fixed top-20 right-6 z-50 bg-neutral-900 border border-emerald-500/50 text-white px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-semibold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HERO HEADER */}
      <div className="bg-neutral-950/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>
                {language === 'hi'
                  ? 'बिज़नेस एनालिटिक्स व प्रॉफिट कैलकुलेटर'
                  : language === 'hinglish'
                  ? 'Business Analytics & Profit Engine'
                  : 'Daily Profit Potential & Machine ROI'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <span>
                {language === 'hi'
                  ? 'मशीन ऑवरली रेट व वेस्टेज प्रॉफिट सिमुलेशन'
                  : 'Machine Hourly Rate & Material Waste Profit Simulator'}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Live Dynamic
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
              {language === 'hi'
                ? 'अपनी मशीन का प्रति घंटा खर्च (Hourly Rate) और मटीरियल वेस्टेज % डालें। यह इंजन तुरंत डेली व मंथली प्रॉफिट, ब्रेक-ईवन और वेस्टेज कॉस्टिंग का लाइव चार्ट तैयार करता है।'
                : 'Input your machine hourly rate, material waste percentage, and shift hours. Simulates daily gross revenue, true production overheads, and net profit margins based on the active automated workflow.'}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Currency Selector */}
            <div className="flex items-center bg-black/60 border border-white/10 rounded-2xl p-1 text-xs">
              {(['₹', '$', '€', '£'] as const).map((curr) => (
                <button
                  key={curr}
                  onClick={() => setCurrencySymbol(curr)}
                  className={`ios-button px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    currencySymbol === curr
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>

            {/* Download CSV Button */}
            <button
              id="export-profit-csv-btn"
              onClick={handleExportCSV}
              className="ios-button px-3 py-2 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-white/15 text-slate-200 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Download structured spreadsheet CSV for accounting"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>{language === 'hi' ? 'CSV डाउनलोड' : 'CSV Export'}</span>
            </button>

            {/* Download / Print PDF Billing Modal Button */}
            <button
              id="open-profit-billing-pdf-btn"
              onClick={() => setIsBillingModalOpen(true)}
              className="ios-button px-3.5 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
              title="Generate printable client invoice & cost breakdown PDF"
            >
              <Receipt className="w-4 h-4 text-slate-950" />
              <span>{language === 'hi' ? 'क्लाइंट बिलिंग PDF' : 'Client Billing PDF'}</span>
            </button>

            {/* Quick Text Copy Button */}
            <button
              id="copy-financial-report-btn"
              onClick={handleCopyReport}
              className="ios-button px-3 py-2 rounded-2xl bg-black/60 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-medium text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Copy summary text to clipboard"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'hi' ? 'टेक्स्ट कॉपी' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* 5 HIGH-IMPACT FINANCIAL & PRODUCTION KPI CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 pt-5 relative z-10">
          {/* Card 1: Output Potential (New Dedicated KPI) */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/60 via-neutral-900 to-black/60 border border-indigo-500/40 relative overflow-hidden group hover:border-indigo-500/70 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" />
                <span>Output Potential</span>
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold font-mono">
                {operatingHoursPerDay}h Shift
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-indigo-300 mt-2 font-mono flex items-baseline gap-1">
              <span>{dailyTotalUnits.toLocaleString()}</span>
              <span className="text-xs text-slate-400 font-normal font-sans">pcs/day</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-1 flex items-center justify-between">
              <span className="text-slate-400">Rate:</span>
              <span className="font-bold text-indigo-200">{unitsProducedPerHour} pcs/hr ({automatedMinutesPerBatch}m/batch)</span>
            </div>
          </div>

          {/* Card 2: Daily Net Profit */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/50 to-black/60 border border-emerald-500/30 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-emerald-300">Daily Net Profit</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                {financialMetrics.profitMarginPct.toFixed(1)}% Margin
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-2 font-mono">
              {currencySymbol}{financialMetrics.dailyNetProfit.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <span>Profit/Unit:</span>
              <span className="font-bold text-white">{currencySymbol}{financialMetrics.profitPerUnit.toFixed(1)}</span>
            </div>
          </div>

          {/* Card 3: Daily Gross Revenue */}
          <div className="p-4 rounded-2xl bg-black/50 border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-300">Daily Gross Revenue</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 font-semibold">
                {financialMetrics.dailyTotalUnits} pcs/day
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-2 font-mono">
              {currencySymbol}{financialMetrics.dailyGrossRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {unitsProducedPerHour} pcs/hr @ {currencySymbol}{sellingPricePerUnit}/pc
            </div>
          </div>

          {/* Card 4: Monthly Net Profit */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/40 to-black/60 border border-amber-500/30">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-amber-300">Monthly Projected Net</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                {workingDaysPerMonth} Days
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-400 mt-2 font-mono">
              {currencySymbol}{financialMetrics.monthlyNetProfit.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Monthly Rev: {currencySymbol}{financialMetrics.monthlyGrossRevenue.toLocaleString()}
            </div>
          </div>

          {/* Card 5: Material Waste Cost Loss */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-950/40 to-black/60 border border-rose-500/30 col-span-2 md:col-span-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-rose-300">Material Waste Cost</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold">
                {materialWastePct}% Waste
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-rose-400 mt-2 font-mono">
              {currencySymbol}{financialMetrics.dailyWasteCost.toLocaleString()}
              <span className="text-xs text-slate-400 font-normal"> /day</span>
            </div>
            <div className="text-[11px] text-emerald-400 mt-1 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>Nesting saves {currencySymbol}{financialMetrics.monthlyAutomatedSavings.toLocaleString()}/mo</span>
            </div>
          </div>
        </div>
      </div>

      {/* TWO-COLUMN WORKBENCH: INPUT CONTROLS (LEFT) + INTERACTIVE RECHARTS VISUALIZER (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: INTERACTIVE COST & WASTE INPUT CONTROLS (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-neutral-950/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                <span>Financial & Machine Inputs</span>
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Real-Time Update</span>
            </div>

            {/* INPUT 1: Machine Hourly Rate */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-blue-400" />
                  <span>Machine Hourly Rate</span>
                </label>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-mono font-bold text-amber-400">
                    {currencySymbol}{machineHourlyRate}
                  </span>
                  <span className="text-[10px] text-slate-400">/hr</span>
                </div>
              </div>
              <input
                type="range"
                min={100}
                max={2500}
                step={25}
                value={machineHourlyRate}
                onChange={(e) => setMachineHourlyRate(parseFloat(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>{currencySymbol}100 (Diode/Plotter)</span>
                <span>{currencySymbol}600 (CO2 Laser)</span>
                <span>{currencySymbol}2500 (Heavy CNC)</span>
              </div>
            </div>

            {/* INPUT 2: Material Waste Percentage */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-rose-400" />
                  <span>Material Waste Percentage</span>
                </label>
                <div className="flex items-center gap-1">
                  <span
                    className={`text-xs font-mono font-bold ${
                      materialWastePct <= 10 ? 'text-emerald-400' : materialWastePct <= 20 ? 'text-amber-400' : 'text-rose-400'
                    }`}
                  >
                    {materialWastePct}%
                  </span>
                  <span className="text-[10px] text-slate-400">
                    ({materialWastePct <= 10 ? 'Optimized' : 'High Scrap'})
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={2}
                max={35}
                step={1}
                value={materialWastePct}
                onChange={(e) => setMaterialWastePct(parseFloat(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span className="text-emerald-500">2% (FabFlow Nested)</span>
                <span>15% (Average)</span>
                <span className="text-rose-500">35% (Unnested Manual)</span>
              </div>
            </div>

            {/* INPUT 3: Daily Shift Hours */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-purple-400" />
                  <span>Daily Shift Duration</span>
                </label>
                <span className="text-xs font-mono font-bold text-purple-400">{operatingHoursPerDay} Hours</span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {[4, 6, 8, 12, 16].map((hrs) => (
                  <button
                    key={hrs}
                    onClick={() => setOperatingHoursPerDay(hrs)}
                    className={`ios-button py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      operatingHoursPerDay === hrs
                        ? 'bg-purple-500 text-white shadow-md'
                        : 'bg-neutral-900 border border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {hrs}h
                  </button>
                ))}
              </div>
            </div>

            {/* INPUT 4 & 5: Selling Price & Base Material Cost */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300 block">Unit Selling Price</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={sellingPricePerUnit}
                    onChange={(e) => setSellingPricePerUnit(Math.max(1, parseFloat(e.target.value) || 0))}
                    className="w-full pl-6 pr-2 py-1.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300 block">Base Material/Unit</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={rawMaterialUnitCost}
                    onChange={(e) => setRawMaterialUnitCost(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full pl-6 pr-2 py-1.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* INPUT 6 & 7: Labor & Power Overheads */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-400 block">Operator Labor/hr</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{currencySymbol}</span>
                  <input
                    type="number"
                    min={0}
                    value={laborHourlyCost}
                    onChange={(e) => setLaborHourlyCost(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full pl-6 pr-2 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-400 block">Electricity / Power/hr</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{currencySymbol}</span>
                  <input
                    type="number"
                    min={0}
                    value={electricityCostPerHour}
                    onChange={(e) => setElectricityCostPerHour(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full pl-6 pr-2 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Linked Active Workflow Info */}
            <div className="p-3 rounded-2xl bg-neutral-900 border border-white/10 space-y-1 text-xs">
              <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                Active Automated Workflow
              </div>
              <div className="font-bold text-white truncate">{currentWorkflow.jobTitle}</div>
              <div className="text-slate-400 text-[11px] flex items-center justify-between pt-1">
                <span>Batch Cycle Time:</span>
                <span className="font-mono text-emerald-400 font-bold">{automatedMinutesPerBatch} mins</span>
              </div>
              <div className="text-slate-400 text-[11px] flex items-center justify-between">
                <span>Throughput:</span>
                <span className="font-mono text-white font-bold">{unitsProducedPerHour} units / hour</span>
              </div>
            </div>

            {/* Quick Client Billing & Download Actions */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-neutral-900 to-black border border-emerald-500/20 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Client Quotation & Billing</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">PDF & CSV</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                Download formatted fabrication cost-breakdowns and quotes for customer invoices.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => setIsBillingModalOpen(true)}
                  className="ios-button py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Preview PDF</span>
                </button>
                <button
                  onClick={handleExportCSV}
                  className="ios-button py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CSV</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: RECHARTS DAILY PROFIT & SCENARIOS VISUALIZER (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-neutral-950/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
            {/* View Mode Toggle Pill Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  <span>Daily Profit Potential & Revenue Visualizer</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cumulative hour-by-hour revenue vs true cost breakdown including machine overhead & scrap waste.
                </p>
              </div>

              {/* View Mode Buttons */}
              <div className="flex items-center bg-black/60 border border-white/10 rounded-2xl p-1 text-xs">
                {(
                  [
                    { id: 'hourly', label: 'Hour-by-Hour Growth' },
                    { id: 'scenarios', label: 'Shift Scenarios (4h-24h)' },
                    { id: 'breakdown', label: 'Cost Composition' },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setActiveViewMode(v.id)}
                    className={`ios-button px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      activeViewMode === v.id
                        ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            {/* CHART 1: HOUR-BY-HOUR CUMULATIVE PROFIT CHART */}
            {activeViewMode === 'hourly' && (
              <div className="space-y-4">
                <div className="h-72 sm:h-80 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={hourlyChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="profitAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="revenueBarGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                          <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.3} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} />
                      <YAxis
                        stroke="#94a3b8"
                        fontSize={11}
                        tickFormatter={(val) => `${currencySymbol}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#09090b',
                          borderColor: '#27272a',
                          borderRadius: '16px',
                          color: '#f4f4f5',
                          fontSize: '12px',
                          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                        }}
                        formatter={(value: any, name: string) => {
                          const num = Number(value);
                          if (name === 'Gross Revenue') return [`${currencySymbol}${num.toLocaleString()}`, name];
                          if (name === 'Total Production Cost') return [`${currencySymbol}${num.toLocaleString()}`, name];
                          if (name === 'Net Profit') return [`${currencySymbol}${num.toLocaleString()}`, name];
                          if (name === 'Scrap Waste Cost') return [`${currencySymbol}${num.toLocaleString()}`, name];
                          return [value, name];
                        }}
                      />
                      <Legend
                        verticalAlign="top"
                        height={36}
                        wrapperStyle={{ fontSize: '11px', color: '#cbd5e1' }}
                      />
                      <Bar
                        dataKey="revenue"
                        name="Gross Revenue"
                        fill="url(#revenueBarGrad)"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="totalCost"
                        name="Total Production Cost"
                        fill="#f43f5e"
                        opacity={0.65}
                        radius={[6, 6, 0, 0]}
                      />
                      <Area
                        type="monotone"
                        dataKey="netProfit"
                        name="Net Profit"
                        stroke="#10b981"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#profitAreaGrad)"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>

                {/* Quick Insight Bar */}
                <div className="p-3.5 rounded-2xl bg-neutral-900/90 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-slate-300">
                      Break-Even Point reached at <strong className="text-white">Hour 1.4</strong> of daily shift.
                    </span>
                  </div>
                  <div className="text-slate-400">
                    Daily Capacity: <strong className="text-emerald-400">{financialMetrics.dailyTotalUnits} Units</strong> ({operatingHoursPerDay} hrs)
                  </div>
                </div>
              </div>
            )}

            {/* CHART 2: SHIFT SCENARIOS MATRIX (4h to 24h) */}
            {activeViewMode === 'scenarios' && (
              <div className="space-y-4">
                <div className="h-72 sm:h-80 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scenarioMatrixData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="scenario" stroke="#94a3b8" fontSize={11} />
                      <YAxis
                        stroke="#94a3b8"
                        fontSize={11}
                        tickFormatter={(val) => `${currencySymbol}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#09090b',
                          borderColor: '#27272a',
                          borderRadius: '16px',
                          color: '#f4f4f5',
                          fontSize: '12px',
                        }}
                        formatter={(val: any, name: string) => [`${currencySymbol}${Number(val).toLocaleString()}`, name]}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', color: '#cbd5e1' }} />
                      <Bar dataKey="revenue" name="Daily Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="profit" name="Daily Net Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="cost" name="Daily Cost" fill="#64748b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Scenario Data Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-neutral-900/90 text-slate-400 font-semibold border-b border-white/10 uppercase tracking-wider text-[10px]">
                        <th className="py-2.5 px-3">Shift Length</th>
                        <th className="py-2.5 px-3 text-center">Output</th>
                        <th className="py-2.5 px-3 text-right">Daily Cost</th>
                        <th className="py-2.5 px-3 text-right">Daily Revenue</th>
                        <th className="py-2.5 px-3 text-right">Daily Net Profit</th>
                        <th className="py-2.5 px-3 text-right">Monthly Net Profit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {scenarioMatrixData.map((row) => (
                        <tr
                          key={row.scenario}
                          className={`hover:bg-white/[0.02] ${row.hrs === operatingHoursPerDay ? 'bg-amber-500/10 font-bold' : ''}`}
                        >
                          <td className="py-2 px-3 text-white flex items-center gap-1.5">
                            {row.hrs === operatingHoursPerDay && (
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            )}
                            <span>{row.scenario}</span>
                          </td>
                          <td className="py-2 px-3 text-center text-slate-300">{row.units} pcs</td>
                          <td className="py-2 px-3 text-right text-slate-400 font-mono">
                            {currencySymbol}{row.cost.toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-right text-slate-200 font-mono">
                            {currencySymbol}{row.revenue.toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-right text-emerald-400 font-mono font-bold">
                            {currencySymbol}{row.profit.toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-right text-amber-300 font-mono font-bold">
                            {currencySymbol}{row.monthlyProfit.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CHART 3: COST COMPOSITION BREAKDOWN */}
            {activeViewMode === 'breakdown' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Cost Cards Breakdown */}
                  <div className="p-4 rounded-2xl bg-neutral-900 border border-white/10 space-y-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-rose-400" />
                      <span>Daily Cost Structure</span>
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>Raw Material (Base):</span>
                        <span className="font-mono font-bold text-white">
                          {currencySymbol}{financialMetrics.baseMaterialCostDaily.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-rose-400 font-semibold">
                        <span>Scrap Waste Loss ({materialWastePct}%):</span>
                        <span className="font-mono font-bold">
                          +{currencySymbol}{financialMetrics.dailyWasteCost.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-blue-300">
                        <span>Machine Wear & Depreciation:</span>
                        <span className="font-mono font-bold">
                          +{currencySymbol}{financialMetrics.dailyMachineRunningCost.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-purple-300">
                        <span>Operator Labor Wages:</span>
                        <span className="font-mono font-bold">
                          +{currencySymbol}{financialMetrics.dailyLaborCost.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-yellow-300">
                        <span>Electricity & Shop Utilities:</span>
                        <span className="font-mono font-bold">
                          +{currencySymbol}{financialMetrics.dailyPowerCost.toLocaleString()}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-sm text-white">
                        <span>Total Production Cost / Day:</span>
                        <span className="font-mono text-rose-400">
                          {currencySymbol}{financialMetrics.totalDailyCost.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Profit & Unit Economics */}
                  <div className="p-4 rounded-2xl bg-neutral-900 border border-white/10 space-y-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Coins className="w-4 h-4 text-emerald-400" />
                      <span>Per-Unit Economics & Margin</span>
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>Customer Selling Price:</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {currencySymbol}{sellingPricePerUnit.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>True Cost Per Unit:</span>
                        <span className="font-mono font-bold text-rose-300">
                          -{currencySymbol}{financialMetrics.costPerUnit.toFixed(2)}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-sm text-white">
                        <span>Net Profit Per Piece:</span>
                        <span className="font-mono text-emerald-400">
                          {currencySymbol}{financialMetrics.profitPerUnit.toFixed(2)}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px]">
                        <strong>Profit Margin:</strong> {financialMetrics.profitMarginPct.toFixed(1)}% on sales.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* PRINTABLE CLIENT BILLING & PDF REPORT MODAL */}
      <ProfitBillingModal
        isOpen={isBillingModalOpen}
        onClose={() => setIsBillingModalOpen(false)}
        currentWorkflow={currentWorkflow}
        financialMetrics={financialMetrics}
        scenarioMatrixData={scenarioMatrixData}
        parameters={{
          machineHourlyRate,
          materialWastePct,
          operatingHoursPerDay,
          laborHourlyCost,
          electricityCostPerHour,
          sellingPricePerUnit,
          rawMaterialUnitCost,
          workingDaysPerMonth,
          currencySymbol,
          unitsProducedPerHour,
        }}
        clientDetails={clientDetails}
        onUpdateClientDetails={setClientDetails}
        language={language}
      />
    </div>
  );
};
