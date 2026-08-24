import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Cpu,
  Flame,
  Scissors,
  Printer,
  Calculator,
  Coins,
  Copy,
  Check,
  RotateCcw,
  Percent,
  Layers,
  Box,
  TrendingUp,
  Tag,
  Sliders,
  Sparkles,
  ArrowRight,
  Info,
  Weight,
  Scale,
  Truck,
  ShieldAlert,
} from 'lucide-react';
import { MaterialPreset, LanguageMode } from '../types';
import { MATERIAL_PRESETS } from '../data/materialsDatabase';
import { MaterialWeightCalculator } from './MaterialWeightCalculator';

interface MaterialsVaultProps {
  language: LanguageMode;
  onSelectMaterial?: (material: MaterialPreset) => void;
}

export const MaterialsVault: React.FC<MaterialsVaultProps> = ({
  language,
  onSelectMaterial,
}) => {
  const [activeEngineTab, setActiveEngineTab] = useState<'cost_yield' | 'weight_shipping'>('cost_yield');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [currency, setCurrency] = useState<'INR' | 'USD' | 'EUR'>('INR');

  // Custom user unit prices state per material ID (overriding defaults if edited)
  const [customPrices, setCustomPrices] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    MATERIAL_PRESETS.forEach((m) => {
      if (m.pricing) {
        initial[m.id] = m.pricing.defaultUnitPrice;
      }
    });
    return initial;
  });

  // Active material for the dedicated Job Material Cost Calculator & Weight Engine
  const [activeMaterialId, setActiveMaterialId] = useState<string>(MATERIAL_PRESETS[0].id);

  // Job Cost Parameters State
  const [partWidthMm, setPartWidthMm] = useState<number>(150);
  const [partHeightMm, setPartHeightMm] = useState<number>(100);
  const [jobQuantity, setJobQuantity] = useState<number>(50);
  const [kerfSpacingMm, setKerfSpacingMm] = useState<number>(3);
  const [scrapBufferPct, setScrapBufferPct] = useState<number>(5);
  const [consumablesPerUnit, setConsumablesPerUnit] = useState<number>(8);
  const [markupMarginPct, setMarkupMarginPct] = useState<number>(50);
  const [customStockWidthMm, setCustomStockWidthMm] = useState<number>(1200);
  const [customStockHeightMm, setCustomStockHeightMm] = useState<number>(600);
  const [copiedQuote, setCopiedQuote] = useState(false);

  const categories = [
    'ALL',
    'Acrylic & Plastics',
    'Wood & MDF',
    'Metals & Alloys',
    'Vinyl & Decals',
    'Print & DTF',
    'Leather & Fabrics',
    'Stone & Ceramics',
  ];

  const currencySymbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : '€';

  // Currency multiplier relative to INR base
  const currencyRate = currency === 'INR' ? 1 : currency === 'USD' ? 0.012 : 0.011;

  // Selected Material Object
  const selectedMaterial = useMemo(() => {
    return MATERIAL_PRESETS.find((m) => m.id === activeMaterialId) || MATERIAL_PRESETS[0];
  }, [activeMaterialId]);

  // Current Unit Price for active material
  const currentUnitPrice = customPrices[selectedMaterial.id] ?? selectedMaterial.pricing?.defaultUnitPrice ?? 1000;

  // Handle selecting material into the calculator
  const handleLoadMaterialIntoCalculator = (material: MaterialPreset) => {
    setActiveMaterialId(material.id);
    if (material.pricing?.standardStockDims) {
      setCustomStockWidthMm(material.pricing.standardStockDims.widthMm);
      setCustomStockHeightMm(material.pricing.standardStockDims.heightMm);
    }
    if (material.pricing?.consumablesCostPerUnit !== undefined) {
      setConsumablesPerUnit(material.pricing.consumablesCostPerUnit);
    }
    // Smooth scroll to calculator section
    const calcEl = document.getElementById('job-material-cost-calculator');
    if (calcEl) {
      calcEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Handle selecting material into the Weight & Bed Load calculator
  const handleLoadMaterialIntoWeightCalculator = (material: MaterialPreset) => {
    setActiveMaterialId(material.id);
    setActiveEngineTab('weight_shipping');
    const weightEl = document.getElementById('sheet-weight-calculator-tool');
    if (weightEl) {
      weightEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      const parentEl = document.getElementById('materials-vault-section');
      if (parentEl) parentEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Update a material's unit price
  const handleUpdateUnitPrice = (matId: string, val: number) => {
    setCustomPrices((prev) => ({
      ...prev,
      [matId]: Math.max(0, val),
    }));
  };

  // Reset a material's price to factory default
  const handleResetUnitPrice = (matId: string) => {
    const defaultPrice = MATERIAL_PRESETS.find((m) => m.id === matId)?.pricing?.defaultUnitPrice || 0;
    setCustomPrices((prev) => ({
      ...prev,
      [matId]: defaultPrice,
    }));
  };

  // Calculate comprehensive job cost
  const costCalculations = useMemo(() => {
    const pricingModel = selectedMaterial.pricing?.defaultPricingModel || 'per_sheet';
    const effectivePartW = Math.max(1, partWidthMm + kerfSpacingMm);
    const effectivePartH = Math.max(1, partHeightMm + kerfSpacingMm);
    const singlePartAreaMm2 = partWidthMm * partHeightMm;
    const singlePartAreaSqFt = (singlePartAreaMm2 / 92903.04);
    const singlePartAreaSqM = singlePartAreaMm2 / 1000000;

    let partsPerStockUnit = 1;
    let stockUnitsNeeded = 0;
    let rawSubstrateCost = 0;
    let stockUnitLabel = 'units';
    let totalStockAreaSqM = 0;
    let totalPartsAreaSqM = (singlePartAreaSqM * jobQuantity);

    if (pricingModel === 'per_sheet') {
      const stockW = Math.max(10, customStockWidthMm);
      const stockH = Math.max(10, customStockHeightMm);
      const stockAreaSqM = (stockW * stockH) / 1000000;

      // Calculate yield normal orientation
      const colsNormal = Math.floor(stockW / effectivePartW);
      const rowsNormal = Math.floor(stockH / effectivePartH);
      const yieldNormal = Math.max(1, colsNormal * rowsNormal);

      // Calculate yield rotated orientation
      const colsRotated = Math.floor(stockW / effectivePartH);
      const rowsRotated = Math.floor(stockH / effectivePartW);
      const yieldRotated = Math.max(1, colsRotated * rowsRotated);

      partsPerStockUnit = Math.max(yieldNormal, yieldRotated);
      const rawSheets = Math.ceil(jobQuantity / partsPerStockUnit);
      const bufferMultiplier = 1 + (scrapBufferPct / 100);
      stockUnitsNeeded = Math.ceil(rawSheets * bufferMultiplier);
      rawSubstrateCost = stockUnitsNeeded * currentUnitPrice;
      stockUnitLabel = 'Sheets';
      totalStockAreaSqM = stockUnitsNeeded * stockAreaSqM;
    } else if (pricingModel === 'per_sqft') {
      const totalJobSqFt = singlePartAreaSqFt * jobQuantity * (1 + scrapBufferPct / 100);
      stockUnitsNeeded = Math.ceil(totalJobSqFt * 10) / 10;
      rawSubstrateCost = stockUnitsNeeded * currentUnitPrice;
      partsPerStockUnit = Math.max(1, Math.round(1 / singlePartAreaSqFt));
      stockUnitLabel = 'Sq. Ft.';
      totalStockAreaSqM = stockUnitsNeeded * 0.092903;
    } else if (pricingModel === 'per_linear_meter') {
      const rollWidth = Math.max(100, customStockWidthMm || 600);
      const itemsPerRow = Math.max(1, Math.floor(rollWidth / effectivePartW));
      const totalRowsNeeded = Math.ceil(jobQuantity / itemsPerRow);
      const linearMmNeeded = totalRowsNeeded * effectivePartH;
      const linearMetersNeeded = (linearMmNeeded / 1000) * (1 + scrapBufferPct / 100);
      stockUnitsNeeded = Math.ceil(linearMetersNeeded * 10) / 10;
      rawSubstrateCost = stockUnitsNeeded * currentUnitPrice;
      partsPerStockUnit = Math.round(itemsPerRow * (1000 / effectivePartH));
      stockUnitLabel = 'Linear Meters';
      totalStockAreaSqM = (stockUnitsNeeded * rollWidth) / 1000;
    } else {
      // per_piece (Blanks)
      const bufferMultiplier = 1 + (scrapBufferPct / 100);
      stockUnitsNeeded = Math.ceil(jobQuantity * bufferMultiplier);
      rawSubstrateCost = stockUnitsNeeded * currentUnitPrice;
      partsPerStockUnit = 1;
      stockUnitLabel = 'Blank Pieces';
      totalStockAreaSqM = stockUnitsNeeded * singlePartAreaSqM;
    }

    const totalConsumablesCost = jobQuantity * consumablesPerUnit;
    const totalJobMaterialCost = rawSubstrateCost + totalConsumablesCost;
    const materialCostPerPiece = jobQuantity > 0 ? totalJobMaterialCost / jobQuantity : 0;

    const materialEfficiencyPct = totalStockAreaSqM > 0
      ? Math.min(100, Math.round((totalPartsAreaSqM / totalStockAreaSqM) * 100))
      : 85;

    const scrapMaterialCost = rawSubstrateCost * (1 - materialEfficiencyPct / 100);

    // Suggested Selling Price based on user markup
    const suggestedSellingPrice = totalJobMaterialCost * (1 + markupMarginPct / 100);
    const suggestedPricePerUnit = jobQuantity > 0 ? suggestedSellingPrice / jobQuantity : 0;
    const estimatedGrossProfit = suggestedSellingPrice - totalJobMaterialCost;

    return {
      pricingModel,
      partsPerStockUnit,
      stockUnitsNeeded,
      stockUnitLabel,
      rawSubstrateCost,
      totalConsumablesCost,
      totalJobMaterialCost,
      materialCostPerPiece,
      materialEfficiencyPct,
      scrapMaterialCost,
      suggestedSellingPrice,
      suggestedPricePerUnit,
      estimatedGrossProfit,
    };
  }, [
    selectedMaterial,
    partWidthMm,
    partHeightMm,
    jobQuantity,
    kerfSpacingMm,
    scrapBufferPct,
    consumablesPerUnit,
    markupMarginPct,
    customStockWidthMm,
    customStockHeightMm,
    currentUnitPrice,
  ]);

  const handleCopyQuote = () => {
    const text = `--- FABFLOW STUDIO JOB MATERIAL ESTIMATE ---
Substrate: ${selectedMaterial.name} (${selectedMaterial.category})
Part Dimensions: ${partWidthMm} x ${partHeightMm} mm
Batch Quantity: ${jobQuantity} pcs
Unit Price: ${currencySymbol}${currentUnitPrice.toLocaleString()} (${selectedMaterial.pricing?.unitLabel || 'unit'})
Stock Required: ${costCalculations.stockUnitsNeeded} ${costCalculations.stockUnitLabel}
Raw Substrate Cost: ${currencySymbol}${Math.round(costCalculations.rawSubstrateCost).toLocaleString()}
Consumables / Tooling: ${currencySymbol}${Math.round(costCalculations.totalConsumablesCost).toLocaleString()}
-------------------------------------------
TOTAL JOB MATERIAL COST: ${currencySymbol}${Math.round(costCalculations.totalJobMaterialCost).toLocaleString()}
MATERIAL COST PER PIECE: ${currencySymbol}${costCalculations.materialCostPerPiece.toFixed(2)}
Material Efficiency: ${costCalculations.materialEfficiencyPct}%
Suggested Selling Price (${markupMarginPct}% Margin): ${currencySymbol}${Math.round(costCalculations.suggestedSellingPrice).toLocaleString()} (${currencySymbol}${costCalculations.suggestedPricePerUnit.toFixed(2)} / pc)
-------------------------------------------`;

    navigator.clipboard.writeText(text);
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 2500);
  };

  const filtered = MATERIAL_PRESETS.filter((m) => {
    const matchCat = selectedCategory === 'ALL' || m.category === selectedCategory;
    const matchSearch =
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div id="materials-vault-section" className="space-y-6">
      {/* SECTION 1: ENGINEERING & FINANCIAL ENGINES SWITCHER */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-2 sm:p-2.5">
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800/80">
          <button
            onClick={() => setActiveEngineTab('cost_yield')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeEngineTab === 'cost_yield'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Job Cost & Yield Engine</span>
          </button>
          <button
            onClick={() => setActiveEngineTab('weight_shipping')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeEngineTab === 'weight_shipping'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Weight className="w-3.5 h-3.5" />
            <span>Sheet Weight & Bed Load Safety</span>
            <span className="hidden sm:inline-block px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
              New
            </span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 px-3">
          <Info className="w-3.5 h-3.5 text-slate-400" />
          <span>
            {activeEngineTab === 'cost_yield'
              ? 'Calculate nesting, kerf offset, scrap value & batch markup'
              : 'Audit bed load limits, physics mass & courier dimensional rates'}
          </span>
        </div>
      </div>

      {/* RENDER ACTIVE ENGINE TAB */}
      {activeEngineTab === 'weight_shipping' ? (
        <MaterialWeightCalculator
          materialPresets={MATERIAL_PRESETS}
          activeMaterialId={activeMaterialId}
          language={language}
        />
      ) : (
        <div
          id="job-material-cost-calculator"
          className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 sm:p-6 lg:p-7 shadow-2xl relative overflow-hidden"
        >
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Bar of Calculator */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Calculator className="w-3.5 h-3.5" />
              <span>
                {language === 'hi'
                  ? 'मटीरियल लागत व यूनिट प्राइसिंग कैलकुलेटर'
                  : language === 'hinglish'
                  ? 'Substrate Unit Pricing & Job Material Cost Engine'
                  : 'Substrate Unit Pricing & Job Material Cost Calculator'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <span>{language === 'hi' ? 'जॉब मटीरियल कॉस्ट एस्टिमेटर' : 'Job Material Cost & Yield Estimator'}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Live Dynamic
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {language === 'hi'
                ? 'विभिन्न सबस्ट्रेट्स के लिए अपनी यूनिट कीमत डालें और पूरे बैच के लिए कुल कच्चा माल व प्रति-पीस लागत तुरंत जानें।'
                : language === 'hinglish'
                ? 'Custom substrate unit rate daalein aur complete job batch ki total raw material cost aur per-unit price instant calculate karein.'
                : 'Calculate total job material cost, yield efficiency, scrap value, and per-piece material expenditure based on custom unit pricing.'}
            </p>
          </div>

          {/* Quick Actions & Currency Selector */}
          <div className="flex items-center gap-2 self-start lg:self-center">
            {/* Currency Selector */}
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
              {(['INR', 'USD', 'EUR'] as const).map((curr) => (
                <button
                  key={curr}
                  onClick={() => setCurrency(curr)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    currency === curr
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {curr === 'INR' ? '₹ INR' : curr === 'USD' ? '$ USD' : '€ EUR'}
                </button>
              ))}
            </div>

            {/* Copy Quote Button */}
            <button
              onClick={handleCopyQuote}
              id="copy-cost-quote-btn"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer shadow-sm"
              title="Copy formatted quotation breakdown"
            >
              {copiedQuote ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy Quote</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Calculator Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 relative z-10">
          {/* LEFT 7 COLS: Inputs & Configuration */}
          <div className="lg:col-span-7 space-y-5">
            {/* 1. Substrate Selector */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-amber-400" />
                  <span>Select Active Substrate</span>
                </label>
                <span className="text-[11px] text-purple-400 font-semibold">
                  {selectedMaterial.category}
                </span>
              </div>
              <select
                id="calculator-substrate-select"
                value={activeMaterialId}
                onChange={(e) => {
                  const found = MATERIAL_PRESETS.find((m) => m.id === e.target.value);
                  if (found) handleLoadMaterialIntoCalculator(found);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {MATERIAL_PRESETS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} {m.thicknessMm ? `(${m.thicknessMm}mm)` : ''} — [
                    {m.pricing?.defaultPricingModel === 'per_sheet'
                      ? 'Sheet Good'
                      : m.pricing?.defaultPricingModel === 'per_linear_meter'
                      ? 'Roll Good'
                      : m.pricing?.defaultPricingModel === 'per_sqft'
                      ? 'Per Sq. Ft.'
                      : 'Per Blank'}
                    ]
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Unit Pricing & Stock Sizing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Unit Price Input */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Unit Price ({currencySymbol})</span>
                  </label>
                  <button
                    onClick={() => handleResetUnitPrice(selectedMaterial.id)}
                    className="text-[10px] text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors"
                    title="Reset to database default price"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Default</span>
                  </button>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-sm font-bold text-emerald-400">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    id="material-unit-price-input"
                    value={currentUnitPrice}
                    onChange={(e) => handleUpdateUnitPrice(selectedMaterial.id, parseFloat(e.target.value) || 0)}
                    min={0}
                    step={10}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-sm text-emerald-300 font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-1">
                  Pricing unit: <span className="text-slate-300 font-semibold">{selectedMaterial.pricing?.unitLabel}</span>
                </p>
              </div>

              {/* Stock Dimensions (if applicable) */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Box className="w-3.5 h-3.5 text-cyan-400" />
                    <span>
                      {selectedMaterial.pricing?.defaultPricingModel === 'per_linear_meter'
                        ? 'Roll Width (mm)'
                        : 'Stock Sheet Size (mm)'}
                    </span>
                  </label>
                  <span className="text-[10px] text-cyan-400 font-semibold">Raw Stock</span>
                </div>

                {selectedMaterial.pricing?.defaultPricingModel === 'per_linear_meter' ? (
                  <div>
                    <input
                      type="number"
                      value={customStockWidthMm}
                      onChange={(e) => setCustomStockWidthMm(Math.max(50, parseFloat(e.target.value) || 0))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 font-semibold focus:outline-none focus:border-cyan-500"
                      placeholder="Roll Width mm"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Standard Roll Width (e.g. 600mm / 24")</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <input
                        type="number"
                        value={customStockWidthMm}
                        onChange={(e) => setCustomStockWidthMm(Math.max(10, parseFloat(e.target.value) || 0))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-slate-200 font-semibold focus:outline-none focus:border-cyan-500"
                        placeholder="Width mm"
                      />
                      <span className="text-[9px] text-slate-400 block mt-0.5">Width mm</span>
                    </div>
                    <div>
                      <input
                        type="number"
                        value={customStockHeightMm}
                        onChange={(e) => setCustomStockHeightMm(Math.max(10, parseFloat(e.target.value) || 0))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-slate-200 font-semibold focus:outline-none focus:border-cyan-500"
                        placeholder="Height mm"
                      />
                      <span className="text-[9px] text-slate-400 block mt-0.5">Height mm</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Job Specifications Grid */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-4">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-blue-400" />
                <span>Job Batch & Part Geometry</span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Part Width */}
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Part Width (mm)</span>
                  <input
                    type="number"
                    value={partWidthMm}
                    onChange={(e) => setPartWidthMm(Math.max(1, parseFloat(e.target.value) || 0))}
                    min={1}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Part Height */}
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Part Height (mm)</span>
                  <input
                    type="number"
                    value={partHeightMm}
                    onChange={(e) => setPartHeightMm(Math.max(1, parseFloat(e.target.value) || 0))}
                    min={1}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Job Quantity */}
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Target Qty (pcs)</span>
                  <input
                    type="number"
                    value={jobQuantity}
                    onChange={(e) => setJobQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                    min={1}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Kerf Spacing */}
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Kerf/Gap (mm)</span>
                  <input
                    type="number"
                    value={kerfSpacingMm}
                    onChange={(e) => setKerfSpacingMm(Math.max(0, parseFloat(e.target.value) || 0))}
                    step={0.5}
                    min={0}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Advanced Cost Modifiers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800/80">
                {/* Scrap Buffer % */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span>Scrap Buffer %</span>
                    <span className="font-semibold text-amber-400">+{scrapBufferPct}%</span>
                  </div>
                  <input
                    type="range"
                    value={scrapBufferPct}
                    onChange={(e) => setScrapBufferPct(parseInt(e.target.value) || 0)}
                    min={0}
                    max={25}
                    step={1}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Consumables / Tooling per piece */}
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">
                    Consumables ({currencySymbol}/unit)
                  </span>
                  <input
                    type="number"
                    value={consumablesPerUnit}
                    onChange={(e) => setConsumablesPerUnit(Math.max(0, parseFloat(e.target.value) || 0))}
                    min={0}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-semibold focus:outline-none focus:border-purple-500"
                    placeholder="Tape, Ink, Bits"
                  />
                </div>

                {/* Markup Margin % */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span>Markup Profit %</span>
                    <span className="font-semibold text-emerald-400">+{markupMarginPct}%</span>
                  </div>
                  <input
                    type="range"
                    value={markupMarginPct}
                    onChange={(e) => setMarkupMarginPct(parseInt(e.target.value) || 0)}
                    min={10}
                    max={150}
                    step={5}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS: Real-time Live Cost Output Card */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            {/* Primary Total Cost Banner */}
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-amber-500/40 rounded-xl p-5 shadow-xl relative overflow-hidden space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Total Job Material Cost</span>
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                  {jobQuantity} Units
                </span>
              </div>

              {/* Big Total Cost Number */}
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-baseline gap-1">
                  <span className="text-amber-400">{currencySymbol}</span>
                  <span>{Math.round(costCalculations.totalJobMaterialCost).toLocaleString()}</span>
                </div>
                <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                  <span>Unit Material Cost:</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    {currencySymbol}{costCalculations.materialCostPerPiece.toFixed(2)} / piece
                  </span>
                </div>
              </div>

              {/* Breakdown Matrix */}
              <div className="space-y-2 pt-3 border-t border-slate-800 text-xs">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Raw Substrate Cost:</span>
                  <span className="font-semibold text-white">
                    {currencySymbol}{Math.round(costCalculations.rawSubstrateCost).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Stock Units Required:</span>
                  <span className="font-semibold text-amber-300">
                    {costCalculations.stockUnitsNeeded} {costCalculations.stockUnitLabel}
                    <span className="text-[10px] text-slate-400 font-normal ml-1">
                      (~{costCalculations.partsPerStockUnit} pcs/unit)
                    </span>
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Consumables & Ancillary:</span>
                  <span className="font-semibold text-purple-300">
                    {currencySymbol}{Math.round(costCalculations.totalConsumablesCost).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Yield Efficiency & Scrap:</span>
                  <span className="font-semibold text-cyan-300">
                    {costCalculations.materialEfficiencyPct}% (~{currencySymbol}{Math.round(costCalculations.scrapMaterialCost)} scrap)
                  </span>
                </div>
              </div>

              {/* Suggested Selling Price & Margin Card */}
              <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-lg p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-emerald-400 font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Target Quote ({markupMarginPct}% Margin)</span>
                  </span>
                  <span>+{currencySymbol}{Math.round(costCalculations.estimatedGrossProfit).toLocaleString()} Profit</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <div className="text-lg font-bold text-white">
                    {currencySymbol}{Math.round(costCalculations.suggestedSellingPrice).toLocaleString()}
                  </div>
                  <div className="text-xs text-emerald-300 font-semibold">
                    {currencySymbol}{costCalculations.suggestedPricePerUnit.toFixed(2)} / unit
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Helper Note */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-400 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-200 block mb-0.5">
                  {language === 'hi' ? 'स्मार्ट वेस्टेज कैलकुलेशन' : 'Substrate Nesting & Yield Logic'}
                </span>
                <span>
                  {language === 'hi'
                    ? 'कैलकुलेटर नॉर्मल और रोटेटेड दोनों ओरिएंटेशन चेक करके बेस्ट शीट यील्ड निकालता है ताकि आपका मटीरियल वेस्ट कम से कम हो।'
                    : 'The calculation engine checks both orthogonal and rotated 90° bounding layouts to calculate maximum parts per sheet/meter with kerf offsets.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}


      {/* SECTION 2: MATERIALS PRESETS VAULT BROWSER & PRICE DIRECTORY */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Fabrication Material Science & Speeds Database</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {language === 'hi'
                ? 'मटीरियल प्रेसेट्स व इंजीनियरिंग लाइब्रेरी'
                : language === 'hinglish'
                ? 'Materials Presets & Engineering Reference Vault'
                : 'Materials Parameters & Substrate Library'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {language === 'hi'
                ? 'ऐक्रेलिक, प्लाईवुड, ब्रास, एल्युमिनियम, विनाइल और DTF फिल्म के लिए सत्यापित सेटिंग्स व यूनिट प्राइसिंग।'
                : language === 'hinglish'
                ? 'Acrylic, Plywood, MDF, Leather, Metals aur Vinyl ke verified feeds, speeds aur customizable unit pricing.'
                : 'Verified physical machine parameter benchmarks and substrate unit rates across common workshop materials.'}
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              id="material-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search material..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Material Preset Cards Grid with Unit Price Badges & Calculator Quick Launch */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((mat) => {
            const matPrice = customPrices[mat.id] ?? mat.pricing?.defaultUnitPrice ?? 0;
            const isCurrentlyActive = activeMaterialId === mat.id;

            return (
              <div
                key={mat.id}
                id={`preset-card-${mat.id}`}
                className={`bg-slate-950 border rounded-xl p-4 sm:p-5 flex flex-col justify-between transition-all shadow-md group ${
                  isCurrentlyActive
                    ? 'border-amber-500/60 ring-1 ring-amber-500/20'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
                      {mat.category}
                    </span>
                    <div className="flex items-center gap-1">
                      {mat.compatibleMachines.map((m) => (
                        <span
                          key={m}
                          className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-800 text-slate-300 border border-slate-700"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  <h4 className="font-bold text-sm sm:text-base text-white group-hover:text-amber-400 transition-colors">
                    {mat.name}
                  </h4>
                  {mat.thicknessMm && (
                    <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-3">
                      <span>Standard Thickness: <strong className="text-slate-200">{mat.thicknessMm} mm</strong></span>
                      {mat.densityGPerCm3 && (
                        <span className="text-[11px] text-cyan-400 font-mono">ρ = {mat.densityGPerCm3} g/cm³</span>
                      )}
                    </div>
                  )}

                  {/* Substrate Unit Price Badge & Inline Editor */}
                  {mat.pricing && (
                    <div className="mt-3 p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                          <Coins className="w-3 h-3" />
                          <span>Unit Pricing</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {mat.pricing.unitLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-2.5 top-1.5 text-xs font-bold text-emerald-400">
                            {currencySymbol}
                          </span>
                          <input
                            type="number"
                            value={matPrice}
                            onChange={(e) => handleUpdateUnitPrice(mat.id, parseFloat(e.target.value) || 0)}
                            min={0}
                            step={10}
                            className="w-full bg-slate-900 border border-emerald-500/40 rounded-lg pl-6 pr-2 py-1 text-xs text-emerald-300 font-bold focus:outline-none focus:border-emerald-400"
                          />
                        </div>
                        <button
                          onClick={() => handleResetUnitPrice(mat.id)}
                          className="p-1 rounded bg-slate-900 border border-slate-700 text-slate-400 hover:text-amber-400"
                          title="Reset price"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Laser Preset Summary */}
                  {mat.laserSettings && (
                    <div className="mt-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center gap-1 text-rose-400 font-bold text-[11px]">
                        <Flame className="w-3 h-3" />
                        <span>Laser Settings</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-300">
                        <div>Cut: {mat.laserSettings.cutSpeedMmS} mm/s @ {mat.laserSettings.cutPowerPct}%</div>
                        <div>Engrave: {mat.laserSettings.engraveSpeedMmS} mm/s</div>
                        <div>Air Assist: {mat.laserSettings.airAssist}</div>
                        <div>Kerf: +{mat.laserSettings.kerfOffsetMm} mm</div>
                      </div>
                    </div>
                  )}

                  {/* CNC Preset Summary */}
                  {mat.cncSettings && (
                    <div className="mt-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center gap-1 text-blue-400 font-bold text-[11px]">
                        <Cpu className="w-3 h-3" />
                        <span>CNC Feeds & Speeds</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-300">
                        <div>Feed: {mat.cncSettings.feedrateMmMin} mm/min</div>
                        <div>RPM: {mat.cncSettings.spindleRpm}</div>
                        <div>Depth/Pass: {mat.cncSettings.stepdownMm} mm</div>
                        <div>Cooling: {mat.cncSettings.cooling}</div>
                      </div>
                      <div className="text-[10px] text-slate-400 pt-1 line-clamp-1">
                        Bit: {mat.cncSettings.recommendedBit}
                      </div>
                    </div>
                  )}

                  {/* Vinyl Preset Summary */}
                  {mat.vinylSettings && (
                    <div className="mt-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center gap-1 text-amber-400 font-bold text-[11px]">
                        <Scissors className="w-3 h-3" />
                        <span>Vinyl Cutter & Press</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-300">
                        <div>Blade: {mat.vinylSettings.bladeAngle}</div>
                        <div>Force: {mat.vinylSettings.downforceGrams} g</div>
                        <div>Speed: {mat.vinylSettings.speedCmS} cm/s</div>
                        <div>Offset: {mat.vinylSettings.bladeOffsetMm} mm</div>
                      </div>
                    </div>
                  )}

                  {/* UV / DTF Summary */}
                  {mat.uvDtfSettings && (
                    <div className="mt-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center gap-1 text-purple-400 font-bold text-[11px]">
                        <Printer className="w-3 h-3" />
                        <span>UV / DTF Profile</span>
                      </div>
                      <div className="text-[11px] text-slate-300">
                        <div>DPI: {mat.uvDtfSettings.resolutionDpi}</div>
                        <div>White Choke: {mat.uvDtfSettings.whiteUnderbaseChokePx} px</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Bottom Actions */}
                <div className="pt-4 mt-3 border-t border-slate-800/80 flex items-center gap-2">
                  <button
                    onClick={() => handleLoadMaterialIntoCalculator(mat)}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-slate-950 border border-amber-500/30 text-[11px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer"
                    title="Calculate job nesting cost and yield"
                  >
                    <Calculator className="w-3 h-3" />
                    <span>Cost & Yield</span>
                  </button>

                  <button
                    onClick={() => handleLoadMaterialIntoWeightCalculator(mat)}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-slate-950 border border-cyan-500/30 text-[11px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer"
                    title="Calculate sheet mass, bed load rating, and shipping freight"
                  >
                    <Weight className="w-3 h-3" />
                    <span>Weight & Bed</span>
                  </button>

                  {onSelectMaterial && (
                    <button
                      onClick={() => onSelectMaterial(mat)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs transition-colors cursor-pointer shrink-0"
                      title="Load into active machine calculator"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

