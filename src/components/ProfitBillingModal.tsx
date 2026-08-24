import React from 'react';
import {
  Printer,
  FileText,
  Download,
  X,
  Building2,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  Receipt,
  Coins,
  Cpu,
  Clock,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { WorkflowPackage, LanguageMode } from '../types';

interface ProfitBillingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentWorkflow: WorkflowPackage;
  financialMetrics: {
    dailyTotalUnits: number;
    dailyMachineRunningCost: number;
    dailyLaborCost: number;
    dailyPowerCost: number;
    totalDailyOverhead: number;
    baseMaterialCostDaily: number;
    dailyWasteCost: number;
    totalDailyMaterialCost: number;
    totalDailyCost: number;
    dailyGrossRevenue: number;
    dailyNetProfit: number;
    profitMarginPct: number;
    monthlyGrossRevenue: number;
    monthlyTotalCost: number;
    monthlyNetProfit: number;
    monthlyWasteLoss: number;
    costPerUnit: number;
    profitPerUnit: number;
    automatedWasteSavingsDaily: number;
    monthlyAutomatedSavings: number;
  };
  scenarioMatrixData: Array<{
    scenario: string;
    hrs: number;
    units: number;
    revenue: number;
    cost: number;
    profit: number;
    monthlyProfit: number;
    margin: number;
  }>;
  parameters: {
    machineHourlyRate: number;
    materialWastePct: number;
    operatingHoursPerDay: number;
    laborHourlyCost: number;
    electricityCostPerHour: number;
    sellingPricePerUnit: number;
    rawMaterialUnitCost: number;
    workingDaysPerMonth: number;
    currencySymbol: string;
    unitsProducedPerHour: number;
  };
  clientDetails: {
    clientName: string;
    projectName: string;
    invoiceNumber: string;
    notes: string;
  };
  onUpdateClientDetails: (details: {
    clientName: string;
    projectName: string;
    invoiceNumber: string;
    notes: string;
  }) => void;
  language: LanguageMode;
}

export const ProfitBillingModal: React.FC<ProfitBillingModalProps> = ({
  isOpen,
  onClose,
  currentWorkflow,
  financialMetrics,
  scenarioMatrixData,
  parameters,
  clientDetails,
  onUpdateClientDetails,
  language,
}) => {
  if (!isOpen) return null;

  const {
    currencySymbol,
    machineHourlyRate,
    materialWastePct,
    operatingHoursPerDay,
    laborHourlyCost,
    electricityCostPerHour,
    sellingPricePerUnit,
    rawMaterialUnitCost,
    workingDaysPerMonth,
    unitsProducedPerHour,
  } = parameters;

  // Trigger print dialog (standard browser print to PDF)
  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      id="profit-billing-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        id="profit-billing-modal-content"
        className="relative w-full max-w-4xl bg-neutral-950 border border-white/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* MODAL CONTROL HEADER (Hidden on Print) */}
        <div className="flex items-center justify-between px-6 py-4 bg-neutral-900/90 border-b border-white/10 print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {language === 'hi'
                  ? 'क्लाइंट बिलिंग व प्रॉफिट पोटेंशियल रिपोर्ट (PDF/Print)'
                  : 'Client Billing & Fabrication Cost Breakdown'}
              </h3>
              <p className="text-xs text-slate-400">
                Customizable quote & fabrication cost sheet formatted for PDF download or print.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              id="print-billing-pdf-btn"
              className="ios-button px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer transition-all"
            >
              <Printer className="w-4 h-4 text-slate-950" />
              <span>{language === 'hi' ? 'PDF डाउनलोड / प्रिंट करें' : 'Print / Save as PDF'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* EDITABLE CLIENT & INVOICE FIELDS (Hidden on Print) */}
        <div className="px-6 py-3 bg-black/40 border-b border-white/10 print:hidden shrink-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                Client / Company Name
              </label>
              <input
                type="text"
                value={clientDetails.clientName}
                onChange={(e) =>
                  onUpdateClientDetails({ ...clientDetails, clientName: e.target.value })
                }
                placeholder="e.g. Apex Signboards Ltd."
                className="w-full px-3 py-1.5 rounded-lg bg-neutral-900 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                Project / Order Ref
              </label>
              <input
                type="text"
                value={clientDetails.projectName}
                onChange={(e) =>
                  onUpdateClientDetails({ ...clientDetails, projectName: e.target.value })
                }
                placeholder="e.g. Custom Acrylic Batch"
                className="w-full px-3 py-1.5 rounded-lg bg-neutral-900 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                Quote / Invoice ID
              </label>
              <input
                type="text"
                value={clientDetails.invoiceNumber}
                onChange={(e) =>
                  onUpdateClientDetails({ ...clientDetails, invoiceNumber: e.target.value })
                }
                placeholder="INV-2026-0801"
                className="w-full px-3 py-1.5 rounded-lg bg-neutral-900 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* PRINTABLE DOCUMENT BODY (Standard Clean White/Light High Contrast Printable Sheet) */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-white text-slate-900 font-sans print:p-0 print:m-0 print:text-black">
          {/* Document Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start border-b-2 border-slate-900 pb-5 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-slate-900 uppercase">
                  FabFlow Studio
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-white uppercase tracking-wider">
                  Automated Fabrication Costing
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 font-medium">
                Digital Production Cost Analysis & Client Quotation
              </p>
              <div className="mt-3 text-xs text-slate-700 space-y-0.5">
                <p>
                  <strong>Job Title:</strong> {currentWorkflow.jobTitle}
                </p>
                <p>
                  <strong>Machine Type:</strong> {currentWorkflow.machineType?.toUpperCase() || 'CNC/LASER'}
                </p>
                <p>
                  <strong>Material Spec:</strong> {currentWorkflow.material}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right text-xs text-slate-700 space-y-1">
              <div className="inline-block px-3 py-1 rounded bg-slate-100 border border-slate-300 font-mono font-bold text-slate-900 text-sm">
                {clientDetails.invoiceNumber || 'QUOTE-EST-001'}
              </div>
              <p className="text-slate-600">
                <strong>Date:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
              </p>
              <div className="mt-2 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">
                  Client: {clientDetails.clientName || 'Valued Commercial Client'}
                </p>
                <p className="text-slate-600">
                  Ref: {clientDetails.projectName || currentWorkflow.jobTitle}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Executive High-Contrast Summary Badges */}
          <div className="grid grid-cols-3 gap-3 my-5">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Target Daily Output
              </span>
              <span className="text-lg font-black text-slate-900 font-mono">
                {financialMetrics.dailyTotalUnits} pcs/day
              </span>
              <span className="text-[10px] text-slate-600 block mt-0.5">
                {unitsProducedPerHour} pcs/hr @ {operatingHoursPerDay}h shift
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                True Cost Per Unit
              </span>
              <span className="text-lg font-black text-slate-900 font-mono">
                {currencySymbol}{financialMetrics.costPerUnit.toFixed(2)}
              </span>
              <span className="text-[10px] text-slate-600 block mt-0.5">
                Includes material, scrap & overhead
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300">
              <span className="text-[10px] font-bold uppercase text-emerald-800 block">
                Selling Price / Unit
              </span>
              <span className="text-lg font-black text-emerald-900 font-mono">
                {currencySymbol}{sellingPricePerUnit.toFixed(2)}
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">
                Net Margin: {financialMetrics.profitMarginPct.toFixed(1)}% ({currencySymbol}{financialMetrics.profitPerUnit.toFixed(2)}/pc)
              </span>
            </div>
          </div>

          {/* ITEMIZATION TABLE */}
          <div className="mt-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-2">
              1. Production & Overheads Cost Breakdown (Daily Shift: {operatingHoursPerDay} Hours)
            </h4>
            <table className="w-full text-left text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                  <th className="py-2 px-3">Cost Component</th>
                  <th className="py-2 px-3">Rate / Basis</th>
                  <th className="py-2 px-3 text-center">Qty / Duration</th>
                  <th className="py-2 px-3 text-right">Daily Cost</th>
                  <th className="py-2 px-3 text-right">Cost / Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="py-2 px-3 font-semibold text-slate-900">
                    Raw Substrate Material ({currentWorkflow.material})
                  </td>
                  <td className="py-2 px-3">{currencySymbol}{rawMaterialUnitCost.toFixed(2)} / pc</td>
                  <td className="py-2 px-3 text-center">{financialMetrics.dailyTotalUnits} pcs</td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                    {currencySymbol}{financialMetrics.baseMaterialCostDaily.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right font-mono">
                    {currencySymbol}{rawMaterialUnitCost.toFixed(2)}
                  </td>
                </tr>

                <tr className="bg-rose-50/50">
                  <td className="py-2 px-3 font-semibold text-rose-900">
                    Material Scrap & Kerf Loss
                  </td>
                  <td className="py-2 px-3 text-rose-700">{materialWastePct}% Allowance</td>
                  <td className="py-2 px-3 text-center text-rose-700">Scrap Factor</td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-rose-800">
                    {currencySymbol}{financialMetrics.dailyWasteCost.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-rose-800">
                    {currencySymbol}{(financialMetrics.dailyWasteCost / financialMetrics.dailyTotalUnits).toFixed(2)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2 px-3 font-semibold text-slate-900">
                    Machine Depreciation & Tool Wear ({currentWorkflow.machineType})
                  </td>
                  <td className="py-2 px-3">{currencySymbol}{machineHourlyRate.toFixed(2)} / hr</td>
                  <td className="py-2 px-3 text-center">{operatingHoursPerDay} hrs</td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                    {currencySymbol}{financialMetrics.dailyMachineRunningCost.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right font-mono">
                    {currencySymbol}{(financialMetrics.dailyMachineRunningCost / financialMetrics.dailyTotalUnits).toFixed(2)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2 px-3 font-semibold text-slate-900">
                    Fabrication Operator Labor
                  </td>
                  <td className="py-2 px-3">{currencySymbol}{laborHourlyCost.toFixed(2)} / hr</td>
                  <td className="py-2 px-3 text-center">{operatingHoursPerDay} hrs</td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                    {currencySymbol}{financialMetrics.dailyLaborCost.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right font-mono">
                    {currencySymbol}{(financialMetrics.dailyLaborCost / financialMetrics.dailyTotalUnits).toFixed(2)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2 px-3 font-semibold text-slate-900">
                    Power & Facility Electricity
                  </td>
                  <td className="py-2 px-3">{currencySymbol}{electricityCostPerHour.toFixed(2)} / hr</td>
                  <td className="py-2 px-3 text-center">{operatingHoursPerDay} hrs</td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                    {currencySymbol}{financialMetrics.dailyPowerCost.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right font-mono">
                    {currencySymbol}{(financialMetrics.dailyPowerCost / financialMetrics.dailyTotalUnits).toFixed(2)}
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 border-t-2 border-slate-300 font-bold text-slate-900">
                  <td colSpan={3} className="py-2.5 px-3 uppercase">
                    Total Daily Production Expenses
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-sm">
                    {currencySymbol}{financialMetrics.totalDailyCost.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-sm">
                    {currencySymbol}{financialMetrics.costPerUnit.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* REVENUE & PROFIT SUMMARY */}
          <div className="mt-6 p-4 rounded-xl bg-slate-100 border border-slate-300">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-3">
              2. Commercial Billing & Profit Summary
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-600 block">Gross Daily Billing:</span>
                <span className="text-base font-black text-slate-900 font-mono">
                  {currencySymbol}{financialMetrics.dailyGrossRevenue.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-600 block">Total Daily Costs:</span>
                <span className="text-base font-bold text-rose-700 font-mono">
                  {currencySymbol}{financialMetrics.totalDailyCost.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-emerald-800 font-semibold block">Net Daily Profit:</span>
                <span className="text-base font-black text-emerald-800 font-mono">
                  {currencySymbol}{financialMetrics.dailyNetProfit.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-600 block">Monthly Net Forecast ({workingDaysPerMonth}d):</span>
                <span className="text-base font-black text-slate-900 font-mono">
                  {currencySymbol}{financialMetrics.monthlyNetProfit.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* SHIFT SCENARIO COMPARISON TABLE */}
          <div className="mt-6">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-2">
              3. Operational Shift Scenarios Matrix
            </h4>
            <table className="w-full text-left text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                  <th className="py-1.5 px-3">Operating Shift</th>
                  <th className="py-1.5 px-3 text-center">Output Capacity</th>
                  <th className="py-1.5 px-3 text-right">Daily Cost</th>
                  <th className="py-1.5 px-3 text-right">Daily Revenue</th>
                  <th className="py-1.5 px-3 text-right">Daily Net Profit</th>
                  <th className="py-1.5 px-3 text-right">Monthly Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {scenarioMatrixData.map((row) => (
                  <tr
                    key={row.scenario}
                    className={row.hrs === operatingHoursPerDay ? 'bg-amber-50 font-bold' : ''}
                  >
                    <td className="py-1.5 px-3 text-slate-900">
                      {row.scenario} {row.hrs === operatingHoursPerDay && '(Active Shift)'}
                    </td>
                    <td className="py-1.5 px-3 text-center text-slate-700">{row.units} pcs</td>
                    <td className="py-1.5 px-3 text-right font-mono text-slate-700">
                      {currencySymbol}{row.cost.toLocaleString()}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono text-slate-900">
                      {currencySymbol}{row.revenue.toLocaleString()}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono text-emerald-800 font-bold">
                      {currencySymbol}{row.profit.toLocaleString()}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono text-slate-900 font-bold">
                      {currencySymbol}{row.monthlyProfit.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* SIGNATURE & NOTES SECTION */}
          <div className="mt-8 pt-6 border-t-2 border-slate-300 grid grid-cols-2 gap-8 text-xs text-slate-700">
            <div>
              <p className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">
                Terms & Quality Assurance:
              </p>
              <p className="mt-1 text-slate-600 leading-relaxed text-[11px]">
                {clientDetails.notes ||
                  'Quote generated based on FabFlow AI automated nesting and toolpath optimization. Rates are subject to raw substrate market fluctuations and tolerance inspections.'}
              </p>
            </div>
            <div className="text-right flex flex-col justify-end items-end">
              <div className="w-48 border-b border-slate-400 pb-1 mb-1"></div>
              <p className="font-bold text-slate-900 text-[11px]">Authorized Signatory / Shop Manager</p>
              <p className="text-[10px] text-slate-500">FabFlow Studio Automated Engine</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
