import React, { useState, useMemo } from 'react';
import {
  Weight,
  Scale,
  Truck,
  AlertTriangle,
  Layers,
  Box,
  Sliders,
  DollarSign,
  Info,
  CheckCircle2,
  Copy,
  Check,
  RotateCcw,
  Zap,
  PackageCheck,
  ShieldAlert,
  ArrowRight,
  TrendingDown,
} from 'lucide-react';
import { MaterialPreset, LanguageMode } from '../types';

export interface MachineBedSpec {
  id: string;
  name: string;
  type: string;
  maxBedLoadKg: number;
  bedWidthMm: number;
  bedHeightMm: number;
  description: string;
}

export const POPULAR_MACHINE_BEDS: MachineBedSpec[] = [
  {
    id: 'laser_co2_standard',
    name: 'Standard CO2 Laser 1390 (1300x900mm)',
    type: 'Laser Blade Bed',
    maxBedLoadKg: 25,
    bedWidthMm: 1300,
    bedHeightMm: 900,
    description: 'Typical lightweight knife blades / honeycomb table',
  },
  {
    id: 'laser_heavy_duty',
    name: 'Industrial Heavy CO2 / Fiber Laser (1500x3000mm)',
    type: 'Industrial Laser Slats',
    maxBedLoadKg: 300,
    bedWidthMm: 3000,
    bedHeightMm: 1500,
    description: 'Heavy duty steel slat bed for sheet metal & thick acrylic',
  },
  {
    id: 'cnc_router_desktop',
    name: 'Desktop / Mid CNC Router (600x900mm / 4x4 ft)',
    type: 'T-Slot Aluminum Table',
    maxBedLoadKg: 40,
    bedWidthMm: 1200,
    bedHeightMm: 1200,
    description: 'Medium aluminum extrusion frame with spoilboard',
  },
  {
    id: 'cnc_router_heavy',
    name: 'Industrial 4x8 / 5x10 CNC Router (1300x2500mm)',
    type: 'Heavy Cast Steel Vacuum Bed',
    maxBedLoadKg: 350,
    bedWidthMm: 2500,
    bedHeightMm: 1300,
    description: 'High rigidity vacuum table for heavy plate & full wood stacks',
  },
  {
    id: 'uv_flatbed_small',
    name: 'A3+ Desktop UV Flatbed Printer (330x600mm)',
    type: 'Precision Stepper Glass Table',
    maxBedLoadKg: 10,
    bedWidthMm: 600,
    bedHeightMm: 330,
    description: 'Motorized Z-axis elevator mechanism (delicate)',
  },
  {
    id: 'uv_flatbed_grand',
    name: 'Grand Format UV Flatbed (2500x1300mm)',
    type: 'Heavy Duty Vacuum Table',
    maxBedLoadKg: 200,
    bedWidthMm: 2500,
    bedHeightMm: 1300,
    description: 'Full format acrylic, wood, glass and stone direct printer',
  },
  {
    id: 'custom_bed',
    name: 'Custom Machine Bed Profile',
    type: 'User Defined Capacity',
    maxBedLoadKg: 50,
    bedWidthMm: 1200,
    bedHeightMm: 900,
    description: 'Custom workshop equipment capacity',
  },
];

export const STANDARD_SHEET_PRESETS = [
  { label: 'Full 8ft x 4ft (2440 x 1220 mm)', widthMm: 2440, heightMm: 1220 },
  { label: 'Half Sheet 4ft x 4ft (1220 x 1220 mm)', widthMm: 1220, heightMm: 1220 },
  { label: 'Standard Laser Sheet (1200 x 600 mm)', widthMm: 1200, heightMm: 600 },
  { label: 'Quarter Sheet 2ft x 4ft (1220 x 610 mm)', widthMm: 1220, heightMm: 610 },
  { label: 'Medium Workpiece (600 x 400 mm)', widthMm: 600, heightMm: 400 },
  { label: 'Small Tile / Block (300 x 300 mm)', widthMm: 300, heightMm: 300 },
];

export const COMMON_MATERIAL_DENSITIES: { name: string; category: string; densityGPerCm3: number; note: string }[] = [
  { name: 'Cast Acrylic (PMMA)', category: 'Plastics', densityGPerCm3: 1.19, note: 'Optical clear / colors' },
  { name: 'Extruded Acrylic', category: 'Plastics', densityGPerCm3: 1.18, note: 'Standard commercial sheet' },
  { name: 'Polycarbonate (Lexan)', category: 'Plastics', densityGPerCm3: 1.20, note: 'Impact resistant' },
  { name: 'Baltic Birch Plywood', category: 'Wood', densityGPerCm3: 0.68, note: 'Multi-ply hardwood' },
  { name: 'MDF / HDF (Standard)', category: 'Wood', densityGPerCm3: 0.75, note: 'Dense fiberboard' },
  { name: 'Hardwood (Oak / Walnut)', category: 'Wood', densityGPerCm3: 0.72, note: 'Solid natural timber' },
  { name: 'Aluminum (6061-T6)', category: 'Metals', densityGPerCm3: 2.70, note: 'Aircraft grade alloy' },
  { name: 'Brass (C360 / Yellow)', category: 'Metals', densityGPerCm3: 8.53, note: 'Heavy yellow brass' },
  { name: 'Mild Steel / Sheet Metal', category: 'Metals', densityGPerCm3: 7.85, note: 'Standard carbon steel' },
  { name: 'Stainless Steel (304)', category: 'Metals', densityGPerCm3: 8.00, note: 'Corrosion resistant alloy' },
  { name: 'Granite / Marble Slate', category: 'Stone', densityGPerCm3: 2.75, note: 'Natural dense stone' },
  { name: 'Leather (Veg-Tanned)', category: 'Leather', densityGPerCm3: 0.90, note: 'Full grain tooling leather' },
  { name: 'PVC Foam Board (Sunboard)', category: 'Plastics', densityGPerCm3: 0.55, note: 'Signage lightweight board' },
  { name: 'Corrugated Cardboard', category: 'Paper', densityGPerCm3: 0.15, note: 'Fluted packaging board' },
];

interface MaterialWeightCalculatorProps {
  materialPresets: MaterialPreset[];
  activeMaterialId?: string;
  language: LanguageMode;
  onApplyMaterialDimensions?: (widthMm: number, heightMm: number, thicknessMm: number) => void;
}

export const MaterialWeightCalculator: React.FC<MaterialWeightCalculatorProps> = ({
  materialPresets,
  activeMaterialId,
  language,
}) => {
  // 1. Primary Sheet Geometric & Physical Parameters
  const [selectedMatId, setSelectedMatId] = useState<string>(activeMaterialId || materialPresets[0]?.id || 'laser_acrylic_3mm');
  const [widthMm, setWidthMm] = useState<number>(1200);
  const [heightMm, setHeightMm] = useState<number>(600);
  const [thicknessMm, setThicknessMm] = useState<number>(3.0);
  const [densityGPerCm3, setDensityGPerCm3] = useState<number>(1.19);
  const [sheetQuantity, setSheetQuantity] = useState<number>(1);

  // 2. Machine Bed Load Warning State
  const [selectedMachineBedId, setSelectedMachineBedId] = useState<string>('laser_co2_standard');
  const [customMaxBedLoadKg, setCustomMaxBedLoadKg] = useState<number>(25);

  // 3. Shipping Tier & Cost Estimates
  const [shippingRatePerKg, setShippingRatePerKg] = useState<number>(65); // INR / USD per kg baseline
  const [packagingTareWeightKg, setPackagingTareWeightKg] = useState<number>(0.75); // Cardboard / corner protectors
  const [dimensionalDivisor, setDimensionalDivisor] = useState<number>(5000); // Standard air/courier volumetric factor (cm³/5000 or 4000)
  const [currencySymbol, setCurrencySymbol] = useState<'₹' | '$' | '€'>('₹');

  // Copy report state
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

  // Auto-sync density and thickness when selecting material preset
  const handleSelectMaterial = (matId: string) => {
    setSelectedMatId(matId);
    const preset = materialPresets.find((m) => m.id === matId);
    if (preset) {
      if (preset.densityGPerCm3) {
        setDensityGPerCm3(preset.densityGPerCm3);
      }
      if (preset.thicknessMm) {
        setThicknessMm(preset.thicknessMm);
      }
      if (preset.pricing?.standardStockDims) {
        setWidthMm(preset.pricing.standardStockDims.widthMm);
        setHeightMm(preset.pricing.standardStockDims.heightMm);
      }
    }
  };

  const handleApplyCommonDensity = (density: number, name: string) => {
    setDensityGPerCm3(density);
  };

  const handleApplyPresetSheet = (w: number, h: number) => {
    setWidthMm(w);
    setHeightMm(h);
  };

  // Active Machine Bed Spec
  const activeBed = useMemo(() => {
    return POPULAR_MACHINE_BEDS.find((b) => b.id === selectedMachineBedId) || POPULAR_MACHINE_BEDS[0];
  }, [selectedMachineBedId]);

  const maxBedCapacityKg = selectedMachineBedId === 'custom_bed' ? customMaxBedLoadKg : activeBed.maxBedLoadKg;

  // PHYSICS & WEIGHT CALCULATIONS
  const calculations = useMemo(() => {
    const w = Math.max(0.1, widthMm);
    const h = Math.max(0.1, heightMm);
    const t = Math.max(0.01, thicknessMm);
    const density = Math.max(0.01, densityGPerCm3);
    const qty = Math.max(1, sheetQuantity);

    // 1. Single Sheet Volume
    const singleVolumeMm3 = w * h * t;
    const singleVolumeCm3 = singleVolumeMm3 / 1000;
    const singleVolumeM3 = singleVolumeMm3 / 1000000000;

    // 2. Single Sheet Area
    const singleAreaMm2 = w * h;
    const singleAreaM2 = singleAreaMm2 / 1000000;
    const singleAreaSqFt = singleAreaMm2 / 92903.04;

    // 3. Weight Calculations
    // Weight (g) = Volume (cm³) * Density (g/cm³)
    const singleWeightGrams = singleVolumeCm3 * density;
    const singleWeightKg = singleWeightGrams / 1000;
    const singleWeightLbs = singleWeightKg * 2.20462;

    // Total Stack Weight
    const totalWeightKg = singleWeightKg * qty;
    const totalWeightLbs = totalWeightKg * 2.20462;
    const totalWeightGrams = singleWeightGrams * qty;

    // Weight per Unit Area
    const kgPerSquareMeter = singleAreaM2 > 0 ? singleWeightKg / singleAreaM2 : 0;
    const lbsPerSquareFoot = singleAreaSqFt > 0 ? singleWeightLbs / singleAreaSqFt : 0;

    // Machine Bed Load Assessment
    const bedLoadPct = maxBedCapacityKg > 0 ? (totalWeightKg / maxBedCapacityKg) * 100 : 0;
    const isBedOverloaded = totalWeightKg > maxBedCapacityKg;
    const isBedWarning = bedLoadPct >= 75 && !isBedOverloaded;
    const bedRemainingCapacityKg = Math.max(0, maxBedCapacityKg - totalWeightKg);

    // Dimensional vs Actual Shipping Weight
    // Box dimensions with packaging buffer (+20mm sides, +15mm stack thickness)
    const packageLengthCm = (w + 20) / 10;
    const packageWidthCm = (h + 20) / 10;
    const packageHeightCm = Math.max(2.5, (t * qty + 20) / 10);
    const volumetricWeightKg = (packageLengthCm * packageWidthCm * packageHeightCm) / dimensionalDivisor;
    const grossActualWeightKg = totalWeightKg + packagingTareWeightKg;
    const billableWeightKg = Math.max(grossActualWeightKg, volumetricWeightKg);
    const isVolumetricBilled = volumetricWeightKg > grossActualWeightKg;

    // Estimated Shipping Cost
    const estimatedShippingCost = billableWeightKg * shippingRatePerKg;

    return {
      singleVolumeCm3,
      singleVolumeM3,
      singleAreaM2,
      singleAreaSqFt,
      singleWeightGrams,
      singleWeightKg,
      singleWeightLbs,
      totalWeightKg,
      totalWeightLbs,
      totalWeightGrams,
      kgPerSquareMeter,
      lbsPerSquareFoot,
      bedLoadPct,
      isBedOverloaded,
      isBedWarning,
      bedRemainingCapacityKg,
      packageLengthCm,
      packageWidthCm,
      packageHeightCm,
      volumetricWeightKg,
      grossActualWeightKg,
      billableWeightKg,
      isVolumetricBilled,
      estimatedShippingCost,
    };
  }, [
    widthMm,
    heightMm,
    thicknessMm,
    densityGPerCm3,
    sheetQuantity,
    maxBedCapacityKg,
    packagingTareWeightKg,
    dimensionalDivisor,
    shippingRatePerKg,
  ]);

  const handleCopyReport = () => {
    const activeMatName = materialPresets.find((m) => m.id === selectedMatId)?.name || 'Custom Material';
    const text = `--- FABFLOW SHEET WEIGHT & BED LOAD ESTIMATE ---
Material: ${activeMatName}
Dimensions: ${widthMm} x ${heightMm} x ${thicknessMm} mm
Density: ${densityGPerCm3.toFixed(3)} g/cm³ (${(densityGPerCm3 * 1000).toFixed(0)} kg/m³)
Quantity: ${sheetQuantity} sheet(s)
-----------------------------------------------
PHYSICAL WEIGHT BREAKDOWN:
- Single Sheet Weight: ${calculations.singleWeightKg.toFixed(3)} kg (${calculations.singleWeightLbs.toFixed(2)} lbs)
- Total Batch Weight: ${calculations.totalWeightKg.toFixed(2)} kg (${calculations.totalWeightLbs.toFixed(2)} lbs)
- Sheet Area: ${calculations.singleAreaM2.toFixed(3)} m² (${calculations.singleAreaSqFt.toFixed(2)} sq.ft)
- Area Density: ${calculations.kgPerSquareMeter.toFixed(2)} kg/m² (${calculations.lbsPerSquareFoot.toFixed(2)} lbs/sq.ft)

MACHINE BED LOAD AUDIT:
- Target Machine: ${activeBed.name}
- Bed Rated Capacity: ${maxBedCapacityKg} kg
- Bed Load Utilization: ${calculations.bedLoadPct.toFixed(1)}%
- Status: ${calculations.isBedOverloaded ? 'CRITICAL OVERLOAD' : calculations.isBedWarning ? 'HIGH LOAD WARNING' : 'SAFE OPERATIONAL LOAD'}

SHIPPING & LOGISTICS SPECS:
- Actual Gross Weight (inc. Tare): ${calculations.grossActualWeightKg.toFixed(2)} kg
- Volumetric Weight (Divisor ${dimensionalDivisor}): ${calculations.volumetricWeightKg.toFixed(2)} kg
- Billable Courier Weight: ${calculations.billableWeightKg.toFixed(2)} kg (${calculations.isVolumetricBilled ? 'Volumetric Billed' : 'Actual Weight Billed'})
- Est. Shipping Cost (@ ${currencySymbol}${shippingRatePerKg}/kg): ${currencySymbol}${Math.round(calculations.estimatedShippingCost).toLocaleString()}
-----------------------------------------------`;

    navigator.clipboard.writeText(text);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  return (
    <div
      id="sheet-weight-calculator-tool"
      className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-4 sm:p-6 lg:p-7 shadow-2xl relative overflow-hidden space-y-6"
    >
      {/* Background Ambient Glow */}
      <div className="absolute -top-20 -left-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Weight className="w-3.5 h-3.5" />
            <span>
              {language === 'hi'
                ? 'शीट मटीरियल वजन, शिपिंग व बेड लोड कैलकुलेटर'
                : language === 'hinglish'
                ? 'Sheet Material Weight, Shipping & Machine Bed Load Estimator'
                : 'Sheet Material Weight & Machine Bed Load Estimator'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>{language === 'hi' ? 'शीट वजन व लॉजिस्टिक्स इंजन' : 'Sheet Material Weight & Machine Load Auditor'}</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              Physics Engine
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
            {language === 'hi'
              ? 'आयाम, मोटाई और मटीरियल घनत्व (Density) के आधार पर सटीक वजन निकालें। मशीन टेबल ओवरलोड की चेतावनी और वॉल्यूमेट्रिक शिपिंग पार्सल लागत तुरंत देखें।'
              : language === 'hinglish'
              ? 'Dimensions, thickness aur material density se exact sheet weight calculate karein. Laser/CNC bed load safety alerts aur courier volumetric shipping cost instant estimate karein.'
              : 'Calculate exact workpiece weight from dimensions, thickness & density. Audit CNC/laser table weight limits and estimate dimensional freight shipping rates.'}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-start lg:self-center">
          {/* Currency Toggle */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
            {(['₹', '$', '€'] as const).map((sym) => (
              <button
                key={sym}
                onClick={() => setCurrencySymbol(sym)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  currencySymbol === sym
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {sym}
              </button>
            ))}
          </div>

          {/* Copy Report Button */}
          <button
            onClick={handleCopyReport}
            id="copy-weight-report-btn"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer shadow-sm"
            title="Copy formatted weight & bed load report"
          >
            {copiedReport ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-cyan-400" />
                <span>Copy Specs</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* LEFT COLUMN: Input Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Material Preset & Density Selector */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>1. Select Substrate & Density (g/cm³)</span>
              </label>
              <span className="text-[11px] text-cyan-400 font-semibold">
                ρ = {densityGPerCm3.toFixed(2)} g/cm³ ({(densityGPerCm3 * 1000).toFixed(0)} kg/m³)
              </span>
            </div>

            {/* Material Preset Dropdown */}
            <select
              id="weight-material-select"
              value={selectedMatId}
              onChange={(e) => handleSelectMaterial(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white font-medium focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {materialPresets.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — Density: {m.densityGPerCm3 || 1.19} g/cm³
                </option>
              ))}
            </select>

            {/* Quick Material Density Chips */}
            <div>
              <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">
                Quick Apply Common Material Densities:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_MATERIAL_DENSITIES.slice(0, 8).map((d) => (
                  <button
                    key={d.name}
                    type="button"
                    onClick={() => handleApplyCommonDensity(d.densityGPerCm3, d.name)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                      Math.abs(densityGPerCm3 - d.densityGPerCm3) < 0.02
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
                    }`}
                    title={`${d.note} — ${d.densityGPerCm3} g/cm³`}
                  >
                    {d.name.split(' ')[0]} ({d.densityGPerCm3})
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Density Manual Input */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">Custom Specific Gravity / Density:</span>
              <div className="flex items-center gap-2 w-44">
                <input
                  type="number"
                  value={densityGPerCm3}
                  onChange={(e) => setDensityGPerCm3(Math.max(0.01, parseFloat(e.target.value) || 0))}
                  step={0.01}
                  min={0.01}
                  max={25}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-cyan-300 font-bold focus:outline-none focus:border-cyan-400 text-right"
                />
                <span className="text-[11px] text-slate-400 shrink-0">g/cm³</span>
              </div>
            </div>
          </div>

          {/* 2. Sheet Dimensions & Thickness */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Box className="w-3.5 h-3.5 text-blue-400" />
                <span>2. Sheet Geometry & Batch Quantity</span>
              </label>

              {/* Standard Sheet Presets Quick Selector */}
              <div className="relative">
                <select
                  onChange={(e) => {
                    const found = STANDARD_SHEET_PRESETS.find((p) => p.label === e.target.value);
                    if (found) handleApplyPresetSheet(found.widthMm, found.heightMm);
                  }}
                  className="bg-slate-900 border border-slate-700 text-slate-300 text-[11px] rounded-lg px-2 py-1 focus:outline-none focus:border-blue-500 cursor-pointer"
                  defaultValue=""
                >
                  <option value="" disabled>
                    📐 Standard Sheet Sizes...
                  </option>
                  {STANDARD_SHEET_PRESETS.map((p) => (
                    <option key={p.label} value={p.label}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Geometric Dimension Inputs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Width (mm) */}
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Length / Width (mm)</span>
                <input
                  type="number"
                  value={widthMm}
                  onChange={(e) => setWidthMm(Math.max(1, parseFloat(e.target.value) || 0))}
                  min={1}
                  step={10}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-blue-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">{(widthMm / 1000).toFixed(2)} m ({(widthMm / 25.4).toFixed(1)}")</span>
              </div>

              {/* Height (mm) */}
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Height / Breadth (mm)</span>
                <input
                  type="number"
                  value={heightMm}
                  onChange={(e) => setHeightMm(Math.max(1, parseFloat(e.target.value) || 0))}
                  min={1}
                  step={10}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-blue-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">{(heightMm / 1000).toFixed(2)} m ({(heightMm / 25.4).toFixed(1)}")</span>
              </div>

              {/* Thickness (mm) */}
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Thickness (mm)</span>
                <input
                  type="number"
                  value={thicknessMm}
                  onChange={(e) => setThicknessMm(Math.max(0.01, parseFloat(e.target.value) || 0))}
                  min={0.01}
                  step={0.5}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-cyan-300 font-bold focus:outline-none focus:border-cyan-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">{(thicknessMm / 25.4).toFixed(3)} inch</span>
              </div>

              {/* Sheet Quantity */}
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Sheet Count (Qty)</span>
                <input
                  type="number"
                  value={sheetQuantity}
                  onChange={(e) => setSheetQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                  min={1}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">Batch Stack</span>
              </div>
            </div>

            {/* Quick Thickness Pills */}
            <div className="flex items-center gap-1.5 pt-1 overflow-x-auto text-[10px]">
              <span className="text-slate-500 shrink-0 font-medium">Common Gauges:</span>
              {[1.5, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 18.0].map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => setThicknessMm(th)}
                  className={`px-2 py-0.5 rounded border transition-colors cursor-pointer shrink-0 ${
                    thicknessMm === th
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/50 font-bold'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {th} mm
                </button>
              ))}
            </div>
          </div>

          {/* 3. Machine Bed Safety Load Auditor */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-amber-400" />
                <span>3. Machine Bed Load Safety Audit</span>
              </label>
              <span className="text-[11px] text-slate-400">
                Limit: <span className="text-amber-400 font-bold">{maxBedCapacityKg} kg</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Target CNC / Laser Table</span>
                <select
                  value={selectedMachineBedId}
                  onChange={(e) => setSelectedMachineBedId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  {POPULAR_MACHINE_BEDS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} (Max {b.maxBedLoadKg} kg)
                    </option>
                  ))}
                </select>
              </div>

              {selectedMachineBedId === 'custom_bed' ? (
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Custom Bed Capacity (kg)</span>
                  <input
                    type="number"
                    value={customMaxBedLoadKg}
                    onChange={(e) => setCustomMaxBedLoadKg(Math.max(1, parseFloat(e.target.value) || 0))}
                    min={1}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>
              ) : (
                <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-2 text-[11px] flex flex-col justify-center">
                  <span className="text-slate-400">{activeBed.type}</span>
                  <span className="text-slate-300 text-[10px] truncate">{activeBed.description}</span>
                </div>
              )}
            </div>

            {/* Bed Load Visual Progress Gauge */}
            <div className="pt-1 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 flex items-center gap-1">
                  <span>Bed Load Stress:</span>
                  <span
                    className={`font-bold ${
                      calculations.isBedOverloaded
                        ? 'text-rose-400'
                        : calculations.isBedWarning
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {calculations.bedLoadPct.toFixed(1)}% of rating
                  </span>
                </span>
                <span className="text-slate-400">
                  {calculations.totalWeightKg.toFixed(2)} kg / {maxBedCapacityKg} kg
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    calculations.isBedOverloaded
                      ? 'bg-rose-500 shadow-rose-500/50 shadow-sm'
                      : calculations.isBedWarning
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, calculations.bedLoadPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* 4. Courier & Shipping Logistics Factors */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-purple-400" />
                <span>4. Shipping & Volumetric Freight Parameters</span>
              </label>
              <span className="text-[11px] text-purple-400 font-semibold">
                Billable: {calculations.billableWeightKg.toFixed(2)} kg
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Freight Rate per kg */}
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Courier Rate ({currencySymbol}/kg)</span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-purple-400 font-bold">{currencySymbol}</span>
                  <input
                    type="number"
                    value={shippingRatePerKg}
                    onChange={(e) => setShippingRatePerKg(Math.max(0, parseFloat(e.target.value) || 0))}
                    min={0}
                    step={5}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-6 pr-2 py-1.5 text-xs text-slate-200 font-semibold focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Packaging Tare Weight */}
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Packaging Tare (kg)</span>
                <input
                  type="number"
                  value={packagingTareWeightKg}
                  onChange={(e) => setPackagingTareWeightKg(Math.max(0, parseFloat(e.target.value) || 0))}
                  min={0}
                  step={0.25}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-semibold focus:outline-none focus:border-purple-500"
                  placeholder="Cardboard / Wood"
                />
              </div>

              {/* Volumetric Divisor */}
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Volumetric Divisor</span>
                <select
                  value={dimensionalDivisor}
                  onChange={(e) => setDimensionalDivisor(parseInt(e.target.value) || 5000)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option value={5000}>Air Cargo / Courier (5000)</option>
                  <option value={4000}>Express Air (4000)</option>
                  <option value={6000}>Surface / Road (6000)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Physics & Logistics Outputs (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          {/* Main Weight Hero Card */}
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-cyan-500/40 rounded-xl p-5 shadow-xl relative overflow-hidden space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Weight className="w-3.5 h-3.5" />
                <span>Calculated Material Mass</span>
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-semibold">
                {sheetQuantity} {sheetQuantity === 1 ? 'Sheet' : 'Sheets in Batch'}
              </span>
            </div>

            {/* Big Total Weight Metric */}
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
                  {calculations.totalWeightKg < 1
                    ? `${calculations.totalWeightGrams.toFixed(0)}`
                    : calculations.totalWeightKg.toFixed(2)}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-cyan-400">
                  {calculations.totalWeightKg < 1 ? 'grams' : 'kg'}
                </span>
                <span className="text-sm font-semibold text-slate-400 ml-1">
                  ({calculations.totalWeightLbs.toFixed(2)} lbs)
                </span>
              </div>

              {/* Single Unit Sub-stat */}
              {sheetQuantity > 1 && (
                <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                  <span>Single Sheet:</span>
                  <span className="text-cyan-300 font-bold">
                    {calculations.singleWeightKg.toFixed(3)} kg ({calculations.singleWeightLbs.toFixed(2)} lbs)
                  </span>
                </div>
              )}
            </div>

            {/* Dimensional & Physical Density Specs */}
            <div className="space-y-2 pt-3 border-t border-slate-800 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Total Sheet Area:</span>
                <span className="font-semibold text-white">
                  {(calculations.singleAreaM2 * sheetQuantity).toFixed(3)} m² ({((calculations.singleAreaSqFt * sheetQuantity)).toFixed(2)} sq.ft)
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Area Mass Density:</span>
                <span className="font-semibold text-cyan-300">
                  {calculations.kgPerSquareMeter.toFixed(2)} kg/m² ({calculations.lbsPerSquareFoot.toFixed(2)} lbs/sq.ft)
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Total Material Volume:</span>
                <span className="font-semibold text-slate-200">
                  {(calculations.singleVolumeCm3 * sheetQuantity).toLocaleString(undefined, { maximumFractionDigits: 1 })} cm³
                </span>
              </div>
            </div>

            {/* Bed Load Safety Alert Banner */}
            {calculations.isBedOverloaded ? (
              <div className="bg-rose-950/70 border border-rose-500/60 rounded-xl p-3.5 space-y-1.5 text-rose-200">
                <div className="flex items-center gap-2 font-extrabold text-xs text-rose-400 uppercase tracking-wide">
                  <ShieldAlert className="w-4 h-4 text-rose-400 animate-pulse shrink-0" />
                  <span>CRITICAL MACHINE BED OVERLOAD!</span>
                </div>
                <p className="text-xs text-rose-200/90 leading-relaxed">
                  Total load (<strong>{calculations.totalWeightKg.toFixed(1)} kg</strong>) exceeds machine rated bed limit (
                  <strong>{maxBedCapacityKg} kg</strong>) by{' '}
                  <strong className="text-white">
                    +{(calculations.totalWeightKg - maxBedCapacityKg).toFixed(1)} kg ({calculations.bedLoadPct.toFixed(0)}%)
                  </strong>
                  . Risk of Z-axis motor stall, lead-screw damage, or optical misalignment!
                </p>
                <div className="text-[11px] text-rose-300 pt-1 font-semibold">
                  ⚠️ Recommendation: Split batch into smaller stacks or cut directly on industrial CNC floor bed.
                </div>
              </div>
            ) : calculations.isBedWarning ? (
              <div className="bg-amber-950/60 border border-amber-500/50 rounded-xl p-3 space-y-1 text-amber-200">
                <div className="flex items-center gap-2 font-bold text-xs text-amber-400 uppercase tracking-wide">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>High Machine Bed Load ({calculations.bedLoadPct.toFixed(0)}%)</span>
                </div>
                <p className="text-[11px] text-amber-200/90">
                  Operating near capacity limit. Verify levelness across table slats. Remaining margin: <strong>{calculations.bedRemainingCapacityKg.toFixed(1)} kg</strong>.
                </p>
              </div>
            ) : (
              <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Bed Load Safe ({calculations.bedLoadPct.toFixed(1)}%)</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  Capacity Margin: <strong className="text-emerald-300">+{calculations.bedRemainingCapacityKg.toFixed(1)} kg</strong>
                </span>
              </div>
            )}
          </div>

          {/* Shipping & Freight Estimation Card */}
          <div className="bg-slate-950 border border-purple-500/30 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" />
                <span>Shipping & Courier Cost Estimate</span>
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-semibold">
                Freight Matrix
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Actual Gross Weight</span>
                <span className="text-sm font-bold text-white">
                  {calculations.grossActualWeightKg.toFixed(2)} kg
                </span>
                <span className="text-[10px] text-slate-500 block">inc. {packagingTareWeightKg}kg tare</span>
              </div>

              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Volumetric Weight</span>
                <span className="text-sm font-bold text-cyan-300">
                  {calculations.volumetricWeightKg.toFixed(2)} kg
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {calculations.packageLengthCm.toFixed(0)}x{calculations.packageWidthCm.toFixed(0)}x{calculations.packageHeightCm.toFixed(1)}cm
                </span>
              </div>
            </div>

            {/* Billable Weight & Cost Output */}
            <div className="bg-purple-950/40 border border-purple-500/40 rounded-lg p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-purple-300 font-semibold">
                  Billable Courier Basis: <strong className="text-white">{calculations.isVolumetricBilled ? 'Volumetric Dimension' : 'Actual Scale Mass'}</strong>
                </span>
                <span className="text-purple-400 font-bold">{calculations.billableWeightKg.toFixed(2)} kg</span>
              </div>

              <div className="flex items-baseline justify-between pt-1 border-t border-purple-500/20">
                <div>
                  <span className="text-[10px] text-slate-400 block">Estimated Courier Freight</span>
                  <div className="text-xl font-extrabold text-white tracking-tight flex items-baseline gap-0.5">
                    <span className="text-purple-400">{currencySymbol}</span>
                    <span>{Math.round(calculations.estimatedShippingCost).toLocaleString()}</span>
                  </div>
                </div>
                <div className="text-right text-[10px] text-slate-400">
                  <span>@{currencySymbol}{shippingRatePerKg}/kg</span>
                  <span className="text-slate-500 block">Standard Tier</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Engineering Fact / Pro-tip */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-400 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <span className="font-semibold text-slate-200 block mb-0.5">
                {language === 'hi' ? 'वर्कशॉप इंजीनियरिंग टिप:' : 'Workshop Material Weight Tip:'}
              </span>
              <span>
                {language === 'hi'
                  ? 'ऐक्रेलिक का घनत्व ~1.19 g/cm³ होता है (पानी से भारी), जबकि एल्युमिनियम ~2.70 g/cm³ और पीतल ~8.53 g/cm³ होता है। लेज़र कटर के पतले ब्लेड पर भारी मेटल या मोटा स्टोन लोड करने से पहले हमेशा बेड लोड चेक करें।'
                  : 'Cast Acrylic (1.19 g/cm³) is ~1.75x heavier than birch plywood (0.68 g/cm³), while Brass (8.53 g/cm³) is over 7x heavier. Always check honeycomb table load ratings before stacking heavy plates.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
