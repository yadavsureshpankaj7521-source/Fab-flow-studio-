import React, { useState } from 'react';
import {
  Grid3X3,
  Layers,
  Coins,
  Clock,
  Sparkles,
  Zap,
  Sliders,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';
import { LanguageMode } from '../types';

interface BatchNestingOptimizerProps {
  language: LanguageMode;
}

export const BatchNestingOptimizer: React.FC<BatchNestingOptimizerProps> = ({
  language,
}) => {
  // Sheet Stock Specs (mm)
  const [sheetWidth, setSheetWidth] = useState(1200);
  const [sheetHeight, setSheetHeight] = useState(600);
  const [sheetCost, setSheetCost] = useState(850); // Currency unit (INR / USD)

  // Part Specs (mm)
  const [partWidth, setPartWidth] = useState(90);
  const [partHeight, setPartHeight] = useState(60);
  const [partSpacing, setPartSpacing] = useState(3.0); // Kerf spacing
  const [margin, setMargin] = useState(10); // Perimeter clamp margin

  // Batch Request
  const [targetBatchQty, setTargetBatchQty] = useState(150);
  const [cutTimePerPieceSec, setCutTimePerPieceSec] = useState(18); // seconds

  // Calculations
  const usableWidth = Math.max(10, sheetWidth - margin * 2);
  const usableHeight = Math.max(10, sheetHeight - margin * 2);

  // Orientation 1: Standard
  const colsNormal = Math.floor((usableWidth + partSpacing) / (partWidth + partSpacing));
  const rowsNormal = Math.floor((usableHeight + partSpacing) / (partHeight + partSpacing));
  const yieldNormal = Math.max(0, colsNormal * rowsNormal);

  // Orientation 2: Rotated 90 deg
  const colsRotated = Math.floor((usableWidth + partSpacing) / (partHeight + partSpacing));
  const rowsRotated = Math.floor((usableHeight + partSpacing) / (partWidth + partSpacing));
  const yieldRotated = Math.max(0, colsRotated * rowsRotated);

  const bestYieldPerSheet = Math.max(yieldNormal, yieldRotated, 1);
  const isRotatedBest = yieldRotated > yieldNormal;
  const cols = isRotatedBest ? colsRotated : colsNormal;
  const rows = isRotatedBest ? rowsRotated : rowsNormal;
  const effectivePartW = isRotatedBest ? partHeight : partWidth;
  const effectivePartH = isRotatedBest ? partWidth : partHeight;

  const totalSheetsNeeded = Math.ceil(targetBatchQty / bestYieldPerSheet);
  const totalRawArea = sheetWidth * sheetHeight;
  const singlePartArea = partWidth * partHeight;
  const utilizedAreaPerSheet = bestYieldPerSheet * singlePartArea;
  const utilizationPct = Math.min(99.5, +((utilizedAreaPerSheet / totalRawArea) * 100).toFixed(1));
  const wastePct = +(100 - utilizationPct).toFixed(1);

  const materialCostPerPiece = +(sheetCost / bestYieldPerSheet).toFixed(2);
  const totalBatchMaterialCost = totalSheetsNeeded * sheetCost;
  const totalProductionTimeMins = Math.round((targetBatchQty * cutTimePerPieceSec) / 60);

  const standardSheetPresets = [
    { label: 'Half Sheet (1200 x 600 mm)', w: 1200, h: 600, cost: 850 },
    { label: 'Full 8x4 Plywood (2440 x 1220 mm)', w: 2440, h: 1220, cost: 2200 },
    { label: 'Laser Bed (600 x 400 mm)', w: 600, h: 400, cost: 400 },
    { label: 'DTF Roll Gang (330 x 1000 mm)', w: 330, h: 1000, cost: 650 },
    { label: 'Sign Vinyl Roll (600 x 1000 mm)', w: 600, h: 1000, cost: 350 },
  ];

  return (
    <div id="batch-nesting-section" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>Yield & Material Costing Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {language === 'hi'
              ? 'बैच नेस्टिंग व मटीरियल वेस्ट ऑप्टिमाइज़र'
              : language === 'hinglish'
              ? 'Batch 2D Nesting, Sheet Yield & Costing Optimizer'
              : 'Batch Nesting & Yield Optimizer'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {language === 'hi'
              ? 'शीट का आकार और पार्ट का साइज डालें — अधिकतम पीस, कम से कम वेस्ट और प्रति पीस लागत तुरंत निकालें।'
              : language === 'hinglish'
              ? 'Sheet size aur part dimensions daalein. Maximum yield, waste percentage aur per-piece production cost instantly calculate karein.'
              : 'Maximize sheet packing density, compute scrap waste percentages, and project true unit costs across bulk fabrication batches.'}
          </p>
        </div>

        {/* Quick Sheet Presets */}
        <div className="flex flex-wrap gap-1.5 max-w-md">
          {standardSheetPresets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSheetWidth(p.w);
                setSheetHeight(p.h);
                setSheetCost(p.cost);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls & Dimensions Input */}
        <div className="space-y-4 bg-slate-950/80 p-4 sm:p-5 rounded-xl border border-slate-800">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            <span>Stock & Part Dimensions</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Sheet Width (X mm)</label>
              <input
                type="number"
                value={sheetWidth}
                onChange={(e) => setSheetWidth(Math.max(10, parseInt(e.target.value) || 10))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Sheet Height (Y mm)</label>
              <input
                type="number"
                value={sheetHeight}
                onChange={(e) => setSheetHeight(Math.max(10, parseInt(e.target.value) || 10))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Single Part W (mm)</label>
              <input
                type="number"
                value={partWidth}
                onChange={(e) => setPartWidth(Math.max(5, parseInt(e.target.value) || 5))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Single Part H (mm)</label>
              <input
                type="number"
                value={partHeight}
                onChange={(e) => setPartHeight(Math.max(5, parseInt(e.target.value) || 5))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Part Gap / Kerf (mm)</label>
              <input
                type="number"
                step="0.5"
                value={partSpacing}
                onChange={(e) => setPartSpacing(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Border Clamp Margin</label>
              <input
                type="number"
                value={margin}
                onChange={(e) => setMargin(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 font-mono"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Target Batch Qty</label>
              <input
                type="number"
                value={targetBatchQty}
                onChange={(e) => setTargetBatchQty(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-amber-400 font-bold font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Sheet Raw Cost (₹/$)</label>
              <input
                type="number"
                value={sheetCost}
                onChange={(e) => setSheetCost(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Results & Visual Nesting Preview */}
        <div className="lg:col-span-2 space-y-4">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-medium">Yield Per Sheet</span>
              <div className="text-2xl font-black text-amber-400 mt-0.5">
                {bestYieldPerSheet} <span className="text-xs text-slate-400 font-normal">pcs</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">{cols} cols × {rows} rows</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-medium">Sheets Needed</span>
              <div className="text-2xl font-black text-emerald-400 mt-0.5">
                {totalSheetsNeeded} <span className="text-xs text-slate-400 font-normal">sheets</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">For {targetBatchQty} units</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-medium">Material Efficiency</span>
              <div className="text-2xl font-black text-blue-400 mt-0.5">
                {utilizationPct}%
              </div>
              <p className="text-[10px] text-slate-400 mt-1">{wastePct}% scrap waste</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-medium">Raw Cost / Piece</span>
              <div className="text-2xl font-black text-purple-400 mt-0.5">
                ₹{materialCostPerPiece}
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Total: ₹{totalBatchMaterialCost}</p>
            </div>
          </div>

          {/* Visual 2D Nesting Sheet Representation */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>2D Packed Sheet Simulation ({cols} × {rows} Grid)</span>
              </span>
              <span className="text-[11px] text-slate-400">
                {isRotatedBest ? 'Auto-rotated 90° for +yield' : 'Standard Orientation'}
              </span>
            </div>

            {/* SVG Visual Layout */}
            <div className="w-full h-48 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-center p-3 overflow-hidden">
              <svg
                viewBox={`0 0 ${sheetWidth} ${sheetHeight}`}
                className="max-w-full max-h-full border border-dashed border-slate-700 bg-slate-950 rounded shadow-inner"
              >
                {/* Clamp Margin Box */}
                <rect
                  x={margin}
                  y={margin}
                  width={usableWidth}
                  height={usableHeight}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="2"
                  strokeDasharray="6,4"
                />

                {/* Nested Rectangles */}
                {Array.from({ length: rows }).map((_, r) =>
                  Array.from({ length: cols }).map((_, c) => {
                    const x = margin + c * (effectivePartW + partSpacing);
                    const y = margin + r * (effectivePartH + partSpacing);
                    return (
                      <g key={`${r}-${c}`}>
                        <rect
                          x={x}
                          y={y}
                          width={effectivePartW}
                          height={effectivePartH}
                          rx="4"
                          ry="4"
                          fill="#f59e0b"
                          fillOpacity="0.25"
                          stroke="#f59e0b"
                          strokeWidth="1.5"
                        />
                        <circle cx={x + 10} cy={y + 10} r="2" fill="#ef4444" />
                      </g>
                    );
                  })
                )}
              </svg>
            </div>

            <div className="flex justify-between items-center mt-3 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Est. Total Cutting Time: ~{totalProductionTimeMins} minutes</span>
              </span>
              <span className="text-emerald-400 font-semibold">
                ✓ Optimized Kerf Spacing Applied
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
