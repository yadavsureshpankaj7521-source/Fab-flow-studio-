import React, { useState } from 'react';
import {
  Cpu,
  Flame,
  Scissors,
  Printer,
  Gauge,
  Info,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Zap,
  Sliders,
} from 'lucide-react';
import { LanguageMode } from '../types';

interface MachineLabCalculatorProps {
  language: LanguageMode;
}

export const MachineLabCalculator: React.FC<MachineLabCalculatorProps> = ({
  language,
}) => {
  const [activeMachine, setActiveMachine] = useState<'cnc' | 'laser' | 'vinyl' | 'uv_dtf'>('laser');

  // --- CNC State ---
  const [cncMaterial, setCncMaterial] = useState('Plywood / MDF');
  const [cncBitDiameter, setCncBitDiameter] = useState(3.175); // 1/8"
  const [cncFlutes, setCncFlutes] = useState(2);
  const [cncRpm, setCncRpm] = useState(16000);
  const [cncChipLoad, setCncChipLoad] = useState(0.045); // mm per tooth

  // CNC calculations
  const cncFeedrate = Math.round(cncRpm * cncFlutes * cncChipLoad);
  const cncPlungeRate = Math.round(cncFeedrate * 0.3);
  const cncMaxStepdown = +(cncBitDiameter * 0.5).toFixed(2);
  const cncStepover = +(cncBitDiameter * 0.4).toFixed(2);

  // --- Laser State ---
  const [laserWattage, setLaserWattage] = useState(80);
  const [laserMaterial, setLaserMaterial] = useState('Acrylic (Cast) 3mm');
  const [laserThickness, setLaserThickness] = useState(3.0);

  // Laser calculations
  const calculateLaserSpecs = () => {
    let baseSpeed = 20;
    let basePower = 70;
    let airAssist = 'High (35-40 PSI)';
    let kerf = 0.16;

    if (laserMaterial.includes('Acrylic')) {
      baseSpeed = Math.round((laserWattage / 80) * (24 / (laserThickness / 3)));
      basePower = 65;
      airAssist = 'Low (Clean edge melt)';
      kerf = 0.15;
    } else if (laserMaterial.includes('Plywood') || laserMaterial.includes('MDF')) {
      baseSpeed = Math.round((laserWattage / 80) * (18 / (laserThickness / 3)));
      basePower = 75;
      airAssist = 'High (40 PSI prevent flame)';
      kerf = 0.18;
    } else if (laserMaterial.includes('Leather')) {
      baseSpeed = 30;
      basePower = 40;
      airAssist = 'High';
      kerf = 0.12;
    }

    return {
      cutSpeed: Math.max(2, baseSpeed),
      cutPower: Math.min(90, Math.max(30, basePower)),
      engraveSpeed: 400,
      engravePower: 18,
      airAssist,
      kerfOffset: kerf,
    };
  };

  const laserSpecs = calculateLaserSpecs();

  // --- Vinyl State ---
  const [vinylType, setVinylType] = useState('HTV_Flex');

  const vinylSpecs = (() => {
    switch (vinylType) {
      case 'Oracal_651':
        return {
          name: 'Permanent Sign Vinyl (Oracal 651)',
          bladeAngle: '45° Standard',
          downforceGrams: 90,
          speedCmS: 25,
          bladeOffset: 0.25,
          heatPress: 'N/A (Cold adhesive application tape)',
          peel: 'N/A',
        };
      case 'HTV_Flex':
        return {
          name: 'Heat Transfer Polyurethane (HTV Flex)',
          bladeAngle: '45° Standard',
          downforceGrams: 110,
          speedCmS: 20,
          bladeOffset: 0.25,
          heatPress: '150°C (300°F) for 15s (Medium Firm Pressure)',
          peel: 'Warm Peel (Wait 5s then peel)',
        };
      case 'Holographic':
        return {
          name: 'Heavy Holographic / Metallic Film',
          bladeAngle: '60° Deep Cut',
          downforceGrams: 160,
          speedCmS: 12,
          bladeOffset: 0.3,
          heatPress: '155°C (310°F) for 15s',
          peel: 'Cold Peel (Cool completely)',
        };
      case 'Flock_Brick':
        return {
          name: '3D Brick / Velvet Flock Vinyl',
          bladeAngle: '60° Deep Cut',
          downforceGrams: 185,
          speedCmS: 10,
          bladeOffset: 0.3,
          heatPress: '160°C (320°F) for 20s (Very Firm Pressure)',
          peel: 'Cold Peel',
        };
      default:
        return {
          name: 'Standard Vinyl',
          bladeAngle: '45°',
          downforceGrams: 100,
          speedCmS: 20,
          bladeOffset: 0.25,
          heatPress: '150°C 15s',
          peel: 'Warm',
        };
    }
  })();

  // --- UV / DTF State ---
  const [uvMode, setUvMode] = useState<'DTF_Garment' | 'UV_Acrylic' | 'UV_Wood' | 'UV_Metal'>('DTF_Garment');

  const uvSpecs = (() => {
    switch (uvMode) {
      case 'DTF_Garment':
        return {
          title: 'Direct-to-Film (DTF) T-Shirt Roll',
          dpi: '1440 x 1440 DPI (16-Pass)',
          whiteChoke: '2 Pixels (Shrink underbase)',
          varnish: 'Disabled',
          shakerOven: '128°C - 132°C for 90-100s (Glassy orange peel finish)',
          heatPress: '155°C for 15s (Medium pressure 6 bar)',
          peel: 'Cold peel film + 5s seal press with Teflon',
        };
      case 'UV_Acrylic':
        return {
          title: 'Direct UV Flatbed on Cast Acrylic Plaque',
          dpi: '1440 x 1440 DPI (8-Pass)',
          whiteChoke: '2 Pixels',
          varnish: 'Gloss Clear Pass (UV LED 100% cure)',
          shakerOven: 'N/A (Instant UV LED Curing)',
          heatPress: 'N/A',
          peel: 'N/A (Direct onto substrate)',
        };
      case 'UV_Wood':
        return {
          title: 'Direct UV Flatbed on Hardwood / Plywood',
          dpi: '1440 x 720 DPI (6-Pass)',
          whiteChoke: '1 Pixel',
          varnish: 'Matte Finish Pass',
          shakerOven: 'N/A',
          heatPress: 'N/A',
          peel: 'N/A',
        };
      case 'UV_Metal':
        return {
          title: 'Direct UV Flatbed on Coated Aluminum / Steel',
          dpi: '1440 x 1440 DPI (12-Pass High Density)',
          whiteChoke: '2 Pixels',
          varnish: 'Varnish Seal Pass',
          shakerOven: 'Pre-wipe with UV Metal Adhesion Primer',
          heatPress: 'N/A',
          peel: 'N/A',
        };
    }
  })();

  return (
    <div id="machine-lab-calculator" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Gauge className="w-3.5 h-3.5" />
            <span>Interactive Engineering Calculators</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {language === 'hi'
              ? 'मशीन सेटिंग्स व स्पीड/फीड्स लैब'
              : language === 'hinglish'
              ? 'Machine Settings, Speeds & Feeds Precision Lab'
              : 'Machine Parameter Precision Lab'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {language === 'hi'
              ? 'टूल डायमीटर, मटीरियल मोटाई, या लेजर वॉटेज बदलकर सटीक कटिंग स्पीड और सेटिंग्स तुरंत देखें।'
              : language === 'hinglish'
              ? 'Material, tool diameter, ya laser power change karke exact feedrate, RPM aur safe cutting limits calculate karein.'
              : 'Calculate deterministic feeds, speeds, power percentages, blade downforce, and RIP white underbase chokes.'}
          </p>
        </div>

        {/* Machine Mode Switcher Pills */}
        <div className="flex items-center bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-semibold gap-1">
          <button
            id="lab-tab-laser"
            onClick={() => setActiveMachine('laser')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              activeMachine === 'laser'
                ? 'bg-rose-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Laser</span>
          </button>
          <button
            id="lab-tab-cnc"
            onClick={() => setActiveMachine('cnc')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              activeMachine === 'cnc'
                ? 'bg-blue-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>CNC</span>
          </button>
          <button
            id="lab-tab-vinyl"
            onClick={() => setActiveMachine('vinyl')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              activeMachine === 'vinyl'
                ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Vinyl</span>
          </button>
          <button
            id="lab-tab-uv"
            onClick={() => setActiveMachine('uv_dtf')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              activeMachine === 'uv_dtf'
                ? 'bg-purple-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>UV / DTF</span>
          </button>
        </div>
      </div>

      {/* --- LASER CALCULATOR --- */}
      {activeMachine === 'laser' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4 bg-slate-950/80 p-4 sm:p-5 rounded-xl border border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-rose-400" />
              <span>Laser Tube & Material Parameters</span>
            </h3>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Laser Power Tube Wattage</label>
              <div className="grid grid-cols-4 gap-1.5">
                {[40, 60, 80, 100].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setLaserWattage(w)}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                      laserWattage === w
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {w}W CO2
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="laser-material-select" className="block text-xs text-slate-400 mb-1">Material Substrate</label>
              <select
                id="laser-material-select"
                value={laserMaterial}
                onChange={(e) => setLaserMaterial(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
              >
                <option value="Acrylic (Cast) 3mm">Cast Acrylic (Clear / Coloured)</option>
                <option value="Plywood / MDF 3mm">Baltic Birch Plywood / MDF</option>
                <option value="Leather (Veg Tan)">Vegetable Tanned Leather</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Material Thickness:</span>
                <span className="font-bold text-slate-200">{laserThickness} mm</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={laserThickness}
                onChange={(e) => setLaserThickness(parseFloat(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1 mm (Thin)</span>
                <span>5 mm (Medium)</span>
                <span>10 mm (Heavy)</span>
              </div>
            </div>
          </div>

          {/* Computed Results */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-rose-400" />
              <span>Optimal Laser Cutting & Engraving Matrix</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Vector Cut Speed</span>
                <div className="text-xl font-black text-rose-400 mt-1">
                  {laserSpecs.cutSpeed} <span className="text-xs text-slate-400 font-normal">mm/s</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Single clean through-cut</p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Vector Cut Power</span>
                <div className="text-xl font-black text-rose-400 mt-1">
                  {laserSpecs.cutPower}%
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Safely within tube life zone</p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Raster Engrave Speed</span>
                <div className="text-xl font-black text-amber-400 mt-1">
                  {laserSpecs.engraveSpeed} <span className="text-xs text-slate-400 font-normal">mm/s</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">At {laserSpecs.engravePower}% Power</p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Air Assist Pressure</span>
                <div className="text-sm font-bold text-blue-400 mt-1">
                  {laserSpecs.airAssist}
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Kerf Offset (Beam Width)</span>
                <div className="text-sm font-bold text-slate-200 mt-1 font-mono">
                  +{laserSpecs.kerfOffset} mm
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Focal Distance</span>
                <div className="text-sm font-bold text-slate-200 mt-1 font-mono">
                  50.8 mm (2.0")
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>
                <strong>Safety Rule:</strong> Never cut vinyl/PVC in laser (releases toxic hydrochloric acid gas). Always use Honeycomb bed with extraction fan ON.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* --- CNC CALCULATOR --- */}
      {activeMachine === 'cnc' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4 bg-slate-950/80 p-4 sm:p-5 rounded-xl border border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-400" />
              <span>CNC Tooling & Spindle Config</span>
            </h3>

            <div>
              <label htmlFor="cnc-material-select" className="block text-xs text-slate-400 mb-1">Target Material</label>
              <select
                id="cnc-material-select"
                value={cncMaterial}
                onChange={(e) => setCncMaterial(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="Plywood / MDF">Baltic Birch Plywood / MDF</option>
                <option value="Hardwood (Oak / Walnut)">Hardwood (Oak, Maple, Walnut)</option>
                <option value="Cast Acrylic">Cast Acrylic Plastic</option>
                <option value="Aluminum 6061">Aluminum 6061 Plate</option>
                <option value="Brass C360">Brass C360 Free Machining</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Endmill Bit Diameter</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: '1/8" (3.175mm)', val: 3.175 },
                  { label: '1/4" (6.35mm)', val: 6.35 },
                  { label: '1/16" (1.58mm)', val: 1.5875 },
                ].map((b) => (
                  <button
                    key={b.val}
                    type="button"
                    onClick={() => setCncBitDiameter(b.val)}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      cncBitDiameter === b.val
                        ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Spindle RPM:</span>
                <span className="font-bold text-slate-200">{cncRpm.toLocaleString()} RPM</span>
              </div>
              <input
                type="range"
                min="8000"
                max="24000"
                step="1000"
                value={cncRpm}
                onChange={(e) => setCncRpm(parseInt(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Computed Results */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-400" />
              <span>Calculated Feeds, Speeds & Plunge Rates</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Optimal Feedrate (XY)</span>
                <div className="text-xl font-black text-blue-400 mt-1">
                  {cncFeedrate} <span className="text-xs text-slate-400 font-normal">mm/min</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Safe cutting traversal</p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Plunge Rate (Z)</span>
                <div className="text-xl font-black text-amber-400 mt-1">
                  {cncPlungeRate} <span className="text-xs text-slate-400 font-normal">mm/min</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Ramped helical entry</p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Max Pass Depth</span>
                <div className="text-xl font-black text-emerald-400 mt-1">
                  {cncMaxStepdown} <span className="text-xs text-slate-400 font-normal">mm/pass</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">50% Tool Diameter limit</p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Stepover (Pocket)</span>
                <div className="text-sm font-bold text-slate-200 mt-1 font-mono">
                  {cncStepover} mm (40%)
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Recommended Bit</span>
                <div className="text-xs font-bold text-slate-200 mt-1 line-clamp-1">
                  {cncMaterial.includes('Acrylic') ? 'Single "O" Flute Upcut' : '2-Flute Downcut Spiral'}
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Holding Tabs</span>
                <div className="text-xs font-bold text-slate-200 mt-1">
                  4 Tabs (3mm W x 1.5mm H)
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>
                <strong>Machinist Tip:</strong> Use downcut bits for laminated boards to prevent surface chipping. Use upcut bits for deep pocketing to clear chips upward.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* --- VINYL CALCULATOR --- */}
      {activeMachine === 'vinyl' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4 bg-slate-950/80 p-4 sm:p-5 rounded-xl border border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>Vinyl & Film Type</span>
            </h3>

            <div className="space-y-2">
              {[
                { id: 'Oracal_651', label: 'Permanent Adhesive Sign Vinyl' },
                { id: 'HTV_Flex', label: 'Standard HTV T-Shirt Flex' },
                { id: 'Holographic', label: 'Heavy Holographic / Metallic Film' },
                { id: 'Flock_Brick', label: '3D Brick / Velvet Flock Vinyl' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVinylType(v.id)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                    vinylType === v.id
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Cutter Parameters & Heat Transfer Specs</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Blade Angle</span>
                <div className="text-xl font-black text-amber-400 mt-1">
                  {vinylSpecs.bladeAngle}
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Downforce Pressure</span>
                <div className="text-xl font-black text-amber-400 mt-1">
                  {vinylSpecs.downforceGrams} <span className="text-xs text-slate-400 font-normal">grams</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Cutting Speed</span>
                <div className="text-xl font-black text-emerald-400 mt-1">
                  {vinylSpecs.speedCmS} <span className="text-xs text-slate-400 font-normal">cm/s</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Blade Offset</span>
                <div className="text-sm font-bold text-slate-200 mt-1 font-mono">
                  {vinylSpecs.bladeOffset} mm
                </div>
              </div>

              <div className="col-span-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Heat Press Instruction</span>
                <div className="text-xs font-bold text-slate-200 mt-1">
                  {vinylSpecs.heatPress}
                </div>
                <div className="text-[11px] text-amber-400 mt-1 font-semibold">
                  Peel Type: {vinylSpecs.peel}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Blade Depth Rule:</strong> Blade should only protrude about half the thickness of a credit card (~0.15mm). It should kiss-cut the vinyl without scoring the paper backing liner.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* --- UV & DTF CALCULATOR --- */}
      {activeMachine === 'uv_dtf' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4 bg-slate-950/80 p-4 sm:p-5 rounded-xl border border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-400" />
              <span>Print Target Application</span>
            </h3>

            <div className="space-y-2">
              {[
                { id: 'DTF_Garment' as const, label: 'Direct-to-Film (DTF) T-Shirt Roll' },
                { id: 'UV_Acrylic' as const, label: 'UV Flatbed on Cast Acrylic Plaque' },
                { id: 'UV_Wood' as const, label: 'UV Flatbed on Hardwood / Plywood' },
                { id: 'UV_Metal' as const, label: 'UV Flatbed on Coated Aluminum / Steel' },
              ].map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUvMode(u.id)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                    uvMode === u.id
                      ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-400" />
              <span>RIP Resolution, White Underbase & Curing Specs</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">RIP Resolution</span>
                <div className="text-sm font-black text-purple-400 mt-1">
                  {uvSpecs.dpi}
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">White Underbase Choke</span>
                <div className="text-xl font-black text-amber-400 mt-1">
                  {uvSpecs.whiteChoke}
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">Prevents white halo edges</p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Varnish / Gloss Layer</span>
                <div className="text-xs font-bold text-emerald-400 mt-1">
                  {uvSpecs.varnish}
                </div>
              </div>

              <div className="col-span-2 sm:col-span-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-medium">Shaker Oven / Curing Instructions</span>
                <div className="text-xs font-bold text-slate-200 mt-1">
                  {uvSpecs.shakerOven}
                </div>
                {uvSpecs.heatPress !== 'N/A' && (
                  <div className="text-[11px] text-purple-300 mt-1">
                    Heat Press: {uvSpecs.heatPress} ({uvSpecs.peel})
                  </div>
                )}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300 flex items-start gap-2">
              <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <span>
                <strong>RIP Pro Tip:</strong> Always generate a 2-pixel inward choke on the White channel so the CMYK ink completely encapsulates the white base with zero bleed.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
