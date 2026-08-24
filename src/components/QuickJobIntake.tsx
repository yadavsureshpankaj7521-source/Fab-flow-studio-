import React, { useState } from 'react';
import {
  Sparkles,
  Cpu,
  Flame,
  Scissors,
  Printer,
  Wand2,
  Clock,
  Layers,
  CheckCircle2,
  ArrowRight,
  Zap,
  Download,
  Smartphone,
} from 'lucide-react';
import { MachineType, LanguageMode } from '../types';
import { MATERIAL_PRESETS, SAMPLE_PROJECT_TEMPLATES } from '../data/materialsDatabase';
import { InstallAppModal } from './InstallAppModal';

interface QuickJobIntakeProps {
  onGenerate: (data: {
    prompt: string;
    machines: MachineType[];
    material: string;
    quantity: number;
    dimensions: string;
    language: LanguageMode;
  }) => void;
  loading: boolean;
  language: LanguageMode;
}

export const QuickJobIntake: React.FC<QuickJobIntakeProps> = ({
  onGenerate,
  loading,
  language,
}) => {
  const [prompt, setPrompt] = useState('');
  const [selectedMachines, setSelectedMachines] = useState<MachineType[]>(['Laser', 'UV_DTF']);
  const [selectedMaterial, setSelectedMaterial] = useState('Cast Acrylic 3.0mm (Clear / Color)');
  const [quantity, setQuantity] = useState(50);
  const [dimensions, setDimensions] = useState('140 x 170 mm');
  const [isInstallOpen, setIsInstallOpen] = useState(false);

  const toggleMachine = (m: MachineType) => {
    if (selectedMachines.includes(m)) {
      if (selectedMachines.length > 1) {
        setSelectedMachines(selectedMachines.filter((x) => x !== m));
      }
    } else {
      setSelectedMachines([...selectedMachines, m]);
    }
  };

  const applyTemplate = (tpl: typeof SAMPLE_PROJECT_TEMPLATES[0]) => {
    setPrompt(tpl.prompt);
    setSelectedMachines(tpl.machines as MachineType[]);
    setSelectedMaterial(tpl.material);
    setQuantity(tpl.quantity);
    setDimensions(tpl.dimensions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      // Default prompt if empty
      const defaultDesc = `Batch production of ${quantity} units using ${selectedMaterial} on ${selectedMachines.join(' and ')} (Size: ${dimensions})`;
      onGenerate({
        prompt: defaultDesc,
        machines: selectedMachines,
        material: selectedMaterial,
        quantity,
        dimensions,
        language,
      });
      return;
    }

    onGenerate({
      prompt,
      machines: selectedMachines,
      material: selectedMaterial,
      quantity,
      dimensions,
      language,
    });
  };

  const machineConfig = [
    {
      type: 'CNC' as MachineType,
      label: 'CNC Router / Mini CNC',
      sub: 'Carving, Pockets, 2D Profiling, Wood/Aluminum',
      icon: Cpu,
      color: 'blue',
      borderColor: 'border-blue-500/50',
      activeBg: 'bg-blue-500/15 text-blue-300 border-blue-500',
    },
    {
      type: 'Laser' as MachineType,
      label: 'Laser Cutting & Engraving',
      sub: 'CO2 / Diode / Fiber - Acrylic, Plywood, Leather',
      icon: Flame,
      color: 'rose',
      borderColor: 'border-rose-500/50',
      activeBg: 'bg-rose-500/15 text-rose-300 border-rose-500',
    },
    {
      type: 'Vinyl' as MachineType,
      label: 'Vinyl Cutter / Plotter',
      sub: 'Stickers, HTV Flex, Decals, Weeding Lines',
      icon: Scissors,
      color: 'amber',
      borderColor: 'border-amber-500/50',
      activeBg: 'bg-amber-500/15 text-amber-300 border-amber-500',
    },
    {
      type: 'UV_DTF' as MachineType,
      label: 'UV Printer / DTF Printer',
      sub: 'White Choke, Varnish, Roll-to-Roll T-Shirt Print',
      icon: Printer,
      color: 'purple',
      borderColor: 'border-purple-500/50',
      activeBg: 'bg-purple-500/15 text-purple-300 border-purple-500',
    },
  ];

  return (
    <div id="quick-job-intake-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl">
      {/* Header & Value Proposition */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Zap className="w-3.5 h-3.5" />
            {language === 'hi'
              ? '1 दिन का काम 5 मिनट में'
              : language === 'hinglish'
              ? 'Turn 1 Day of Manual Work Into 5 Minutes'
              : 'Fast-Track 5-Minute Production Generator'}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {language === 'hi'
              ? 'अपना जॉब बताइए — पूरा मशीन वर्कफ़्लो और सेटिंग्स तुरंत पाएँ'
              : language === 'hinglish'
              ? 'Apna Job Dalein — Machine Settings & File Prep 5 Min me Ready'
              : 'Intelligent Machine Automation & File Preparation Engine'}
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            {language === 'hi'
              ? 'सामग्री, मशीन, और क्वांटिटी चुनिए। AI आपके लिए कटिंग स्पीड, लेजर पावर, फीडरेट, चोक सेटिंग्स, नेस्टिंग और स्टेप-बाय-स्टेप चेकलिस्ट तैयार कर देगा।'
              : language === 'hinglish'
              ? 'Material, machines aur quantity select karein. App turant optimal speeds, feeds, power %, tool selection, batch nesting aur step-by-step guidance generate karega.'
              : 'Specify your fabrication requirements. The engine instantly computes speeds, feeds, laser power %, knife offset, white underbase choke, batch nesting, and step-by-step execution checklists.'}
          </p>
        </div>

        {/* Quick Speed Metric & Install CTA */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="flex items-center gap-3 bg-slate-950 border border-slate-800/80 rounded-xl p-3 text-left">
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Target Production Efficiency</div>
              <div className="text-sm font-bold text-emerald-400">⚡ 90%+ Time Saved</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsInstallOpen(true)}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/10 border border-amber-500/40 hover:border-amber-400 rounded-xl p-3 text-amber-300 font-bold text-xs transition-all hover:bg-amber-500/30 cursor-pointer shadow-lg shadow-amber-500/10"
          >
            <Download className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="text-left">
              <span className="block text-[11px] text-amber-200 font-black">📲 {language === 'hi' ? 'फोन पर ऐप इंस्टॉल करें' : 'Install App to Phone / PC'}</span>
              <span className="text-[10px] text-amber-400/80 font-normal">1-Click Offline PWA</span>
            </div>
          </button>
        </div>
      </div>

      {/* 1-Click Fast Templates */}
      <div className="py-4">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Wand2 className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {language === 'hi'
              ? 'लोकप्रिय 1-क्लिक टेम्पलेट्स'
              : language === 'hinglish'
              ? 'Popular 1-Click Shop Templates'
              : 'Popular 1-Click Job Templates'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {SAMPLE_PROJECT_TEMPLATES.map((tpl, idx) => (
            <button
              key={idx}
              id={`template-btn-${idx}`}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="text-left p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-500/50 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-semibold text-slate-200 group-hover:text-amber-400 transition-colors flex items-center justify-between">
                  <span>{language === 'hi' ? tpl.titleHi : tpl.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">{tpl.material}</div>
              </div>
              <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-700/40 text-[10px] text-slate-400">
                <span className="px-1.5 py-0.5 rounded bg-slate-700/60 text-slate-300 font-medium">
                  {tpl.quantity} pcs
                </span>
                <span className="text-slate-500">•</span>
                <span>{tpl.dimensions}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Intake Form */}
      <form onSubmit={handleSubmit} className="space-y-6 pt-2">
        {/* Machine Selector Grid */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2.5">
            1. {language === 'hi' ? 'मशीन चुनें (मल्टी-मशीन सपोर्ट)' : language === 'hinglish' ? 'Select Machine(s) to Use' : 'Select Target Machines'}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {machineConfig.map((m) => {
              const isSelected = selectedMachines.includes(m.type);
              const Icon = m.icon;
              return (
                <div
                  key={m.type}
                  id={`machine-card-${m.type}`}
                  onClick={() => toggleMachine(m.type)}
                  className={`cursor-pointer p-3.5 rounded-xl border transition-all select-none ${
                    isSelected
                      ? `${m.activeBg} shadow-md`
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-850'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div
                        className={`p-1.5 rounded-lg ${
                          isSelected ? 'bg-slate-900/80 text-white' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-xs sm:text-sm text-slate-100">{m.label}</span>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{m.sub}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Input Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Material Picker */}
          <div>
            <label htmlFor="material-select" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              2. {language === 'hi' ? 'मटीरियल' : language === 'hinglish' ? 'Material Substrate' : 'Material'}
            </label>
            <select
              id="material-select"
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
            >
              {MATERIAL_PRESETS.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name} ({m.category})
                </option>
              ))}
            </select>
          </div>

          {/* Batch Quantity Stepper */}
          <div>
            <label htmlFor="quantity-input" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              3. {language === 'hi' ? 'क्वांटिटी (पीस)' : language === 'hinglish' ? 'Batch Quantity (Units)' : 'Batch Quantity'}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="quantity-input"
                type="number"
                min="1"
                max="5000"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 font-semibold focus:outline-none focus:border-amber-500 transition-colors"
              />
              <div className="flex gap-1">
                {[10, 50, 100].map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    onClick={() => setQuantity(qty)}
                    className={`px-2.5 py-2 text-xs rounded-lg border font-medium transition-all ${
                      quantity === qty
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {qty}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Item Dimensions */}
          <div>
            <label htmlFor="dimensions-input" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              4. {language === 'hi' ? 'आकार (W x H mm)' : language === 'hinglish' ? 'Single Item Dimensions' : 'Dimensions (W x H)'}
            </label>
            <input
              id="dimensions-input"
              type="text"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="e.g. 100 x 100 mm"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>
        </div>

        {/* Custom Prompt / Specific Instructions */}
        <div>
          <label htmlFor="job-description-input" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <span>
              5.{' '}
              {language === 'hi'
                ? 'जॉब का विवरण (हिंदी, हिंग्लिश या इंग्लिश में)'
                : language === 'hinglish'
                ? 'Describe Your Custom Job / Requirements (Optional)'
                : 'Job Description / Special Operations'}
            </span>
            <span className="text-[11px] text-slate-400 font-normal">
              {language === 'hinglish' ? 'Type in your own words' : 'Natural Language Input'}
            </span>
          </label>
          <textarea
            id="job-description-input"
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'उदाहरण: 50 पीस ऐक्रेलिक कीचेन काटने हैं, बीच में लोगो लेजर एनग्रेव करना है और ऊपर UV प्रिंट से कलर फोटो डालना है...'
                : language === 'hinglish'
                ? 'Jaise: 50 wooden keychains with engraved company logo and 2D contour cut, plus 10 brass nameplates with V-carve lettering...'
                : 'e.g. 50 custom acrylic LED night lamps with engraved logo, cut outline, and slot base with fast batch nesting...'
            }
            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500 transition-colors placeholder:text-slate-500"
          />
        </div>

        {/* Submit Action Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>
              {selectedMachines.length} Machine{selectedMachines.length > 1 ? 's' : ''} Configured • {quantity} Units Batch
            </span>
          </div>

          <button
            id="generate-workflow-btn"
            type="submit"
            disabled={loading}
            className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2.5 ${
              loading
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 shadow-orange-500/20 hover:shadow-orange-500/35 active:scale-[0.99]'
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-400 border-t-amber-400 rounded-full animate-spin" />
                <span>
                  {language === 'hi'
                    ? 'वर्कफ़्लो व सेटिंग्स तैयार हो रही हैं...'
                    : language === 'hinglish'
                    ? '5-Min Blueprint Generate Ho Raha Hai...'
                    : 'Computing Speeds, Feeds & Blueprints...'}
                </span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>
                  {language === 'hi'
                    ? '5-मिनट प्रोडक्शन ब्लूप्रिंट बनाएँ'
                    : language === 'hinglish'
                    ? 'Generate 5-Minute Production Blueprint'
                    : 'Generate 5-Minute Production Package'}
                </span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Install Modal */}
      <InstallAppModal
        isOpen={isInstallOpen}
        onClose={() => setIsInstallOpen(false)}
        language={language}
      />
    </div>
  );
};
