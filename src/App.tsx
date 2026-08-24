import React, { useState, useEffect } from 'react';
import { HeaderNav } from './components/HeaderNav';
import { QuickJobIntake } from './components/QuickJobIntake';
import { WorkflowPackageView } from './components/WorkflowPackageView';
import { MachineLabCalculator } from './components/MachineLabCalculator';
import { BedSimulatorCanvas } from './components/BedSimulatorCanvas';
import { BatchNestingOptimizer } from './components/BatchNestingOptimizer';
import { TroubleshootDoctor } from './components/TroubleshootDoctor';
import { MaterialsVault } from './components/MaterialsVault';
import { PhysicalMachineSetupGuide } from './components/PhysicalMachineSetupGuide';
import { WorkOrderPrintModal } from './components/WorkOrderPrintModal';
import { InventoryManager } from './components/InventoryManager';
import { MachineMaintenanceScheduler } from './components/MachineMaintenanceScheduler';
import { BusinessAnalytics } from './components/BusinessAnalytics';
import { DailyOutputPotentialCard } from './components/DailyOutputPotentialCard';
import { MachineSafetyGuard } from './components/MachineSafetyGuard';
import { MachineWifiManager } from './components/MachineWifiManager';
import { safetySoundEngine } from './utils/safetySoundEngine';
import { generateLocalOfflineWorkflow } from './utils/offlineWorkflowGenerator';
import { offlineStorage } from './utils/offlineStorage';
import { WorkflowPackage, LanguageMode, MachineType } from './types';
import { QrCode, Smartphone, X, CheckCircle2, ArrowRight, ShieldAlert, RotateCcw, Volume2, WifiOff, HardDrive, Zap } from 'lucide-react';

// Default initial high-quality fabrication blueprint so user sees working app immediately!
const DEFAULT_INITIAL_WORKFLOW: WorkflowPackage = {
  id: 'wf_acrylic_led_50x_001',
  orderRef: 'FF-849201',
  jobTitle: '50x Acrylic LED Night Lamp & Cut Base (Batch Production)',
  material: '3mm Cast Acrylic (Clear Optical Grade)',
  machineType: 'CO2 Laser + UV Flatbed',
  createdAt: new Date().toISOString(),
  estimatedTraditionalTime: '6 to 8 Hours (Manual file setup & trial cuts)',
  estimatedAutomatedTime: '28 - 35 Minutes (Batch Nested & Optimized)',
  difficulty: 'Intermediate',
  summary:
    'Complete automated 5-minute production setup for 50 pieces of custom 3mm Cast Acrylic LED display shields with engraved graphics and snug-fit acrylic base slots. Combines high-speed CO2 laser vector cutting with UV flatbed color photo printing.',
  machinesUsed: [
    {
      machineType: 'Laser',
      machineName: '80W - 100W CO2 Laser Cutter',
      operation: 'Vector Outline Cutting (Hairline Red) & Frosted Surface Raster',
      keySettings: [
        { parameter: 'Vector Cut Speed', value: '20 - 24', unit: 'mm/s', note: 'Single clean melt without burns' },
        { parameter: 'Vector Cut Power', value: '65 - 70', unit: '%', note: 'Optimal tube lifespan' },
        { parameter: 'Raster Engrave Speed', value: '400 - 450', unit: 'mm/s', note: 'At 18% Power, 400 DPI' },
        { parameter: 'Air Assist Pressure', value: 'Low (15-20 PSI)', note: 'Allows flame-polished acrylic edge' },
        { parameter: 'Kerf Compensation', value: '+0.16', unit: 'mm', note: 'Ensures tight friction fit into base slot' },
      ],
    },
    {
      machineType: 'UV_DTF',
      machineName: 'UV Flatbed LED Printer (1440 DPI)',
      operation: 'White Underbase Choke + CMYK Color Photo + Clear Gloss Varnish',
      keySettings: [
        { parameter: 'Print Resolution', value: '1440 x 1440', unit: 'DPI', note: '8-Pass High Precision' },
        { parameter: 'White Underbase Choke', value: '2', unit: 'Pixels (Inward)', note: 'Zero white ink border halo' },
        { parameter: 'Printhead Gap Height', value: '1.5', unit: 'mm', note: 'Prevents head strike on substrate' },
        { parameter: 'UV Lamp Power', value: '100', unit: '%', note: 'Instant polymer cure' },
      ],
    },
  ],
  workflowSteps: [
    {
      stepNumber: 1,
      title: 'Batch Vector Cleanup & Slot Kerf Offset',
      machine: 'Design / CAM Station',
      durationMinutes: 4,
      actions: [
        'Artwork ko 1:1 scale par import karein aur outer cutting boundary ko 0.001mm Red (#FF0000) hairline assign karein.',
        'LED base insert tab width ko 3.16mm set karein (+0.16mm kerf allowance) taaki acrylic base slot me tight push-fit baithe.',
        'Convert all typography and brand logos to Curves/Outlines (Ctrl+Shift+O).',
      ],
      proTips: 'Laser cut karte waqt acrylic 0.16mm melt hota hai, isliye male tab ko 0.16mm chauda rakhein.',
      safetyCheck: 'Ensure zero overlapping vector lines to prevent double laser passes.',
    },
    {
      stepNumber: 2,
      title: 'Sheet Clamping, Honeycomb Bed & Focal Z-Height',
      machine: 'CO2 Laser Station',
      durationMinutes: 3,
      actions: [
        'Cast Acrylic sheet (600x400mm) ko honeycomb bed par rakhein aur hold-down pins lagayein taaki sheet perfectly flat rahe.',
        '50.8mm (2-inch) focal spacer block se laser nozzle aur material surface ka exact distance lock karein.',
        'Red-Dot framing test run karke boundary safety verify karein.',
      ],
      proTips: 'Protective brown paper masking ko tabhi utaarein jab UV print karna ho; laser cut karte waqt masking on rakhein.',
      safetyCheck: 'Always turn ON fume extraction fan and air assist before pressing START.',
    },
    {
      stepNumber: 3,
      title: 'Automated High-Speed Laser Cutting & Engraving',
      machine: 'CO2 Laser Station',
      durationMinutes: 18,
      actions: [
        'Order of operations execute karein: First Raster Logo Engrave ➔ Inner Hole Cutouts ➔ Outer Base Perimeter.',
        'Low air assist maintain karein taaki edges crystal clear aur flame-polished niklein.',
      ],
      proTips: 'Pehle 1 test piece cut karke slot ka push-fit test karein.',
      safetyCheck: 'Never leave operating laser cutter unattended.',
    },
    {
      stepNumber: 4,
      title: 'Direct UV Flatbed Printing (White + CMYK + Gloss)',
      machine: 'UV Flatbed Station',
      durationMinutes: 7,
      actions: [
        'Laser cut pieces ko UV printing jig template me place karein.',
        'IPA (Isopropyl alcohol) se surface dust wipe karein.',
        'RIP me White Underbase Choke = 2 Pixels select karein aur full-color graphic print karein.',
      ],
      proTips: 'Varnish pass add karne se photo scratch-resistant aur high-gloss 3D lagti hai.',
      safetyCheck: 'Wear UV-blocking safety goggles and nitrile gloves.',
    },
    {
      stepNumber: 5,
      title: 'Final Quality Check & LED Base Assembly',
      machine: 'Assembly Table',
      durationMinutes: 3,
      actions: [
        'Shield ko wooden/acrylic LED base slot me insert karke friction-fit check karein.',
        'RGB LED light on karke edge illumination consistency check karein.',
      ],
      proTips: 'Microfiber cloth se final polish karein before bubble packaging.',
    },
  ],
  filePrepChecklist: [
    { category: 'Vector Outlines', checkItem: 'Text converted to Outlines / Paths', recommendedSpec: 'All fonts vectorized' },
    { category: 'Laser Cut Hairlines', checkItem: 'Outer Cut Stroke Thickness', recommendedSpec: '0.001 mm Hairline (Red #FF0000)' },
    { category: 'Kerf Offset', checkItem: 'Slot & Tab Width Adjustment', recommendedSpec: '+0.16 mm Kerf Offset' },
    { category: 'UV Print Choke', checkItem: 'White Ink Underbase Shrink', recommendedSpec: '2 Pixels Inward Choke' },
    { category: 'Raster Resolution', checkItem: 'Photo Print DPI', recommendedSpec: '300 - 600 DPI' },
  ],
  batchOptimization: {
    recommendedSheetSize: '600 x 400 mm (Standard Laser Bed)',
    piecesPerSheet: 8,
    sheetsNeeded: 7,
    materialUtilizationPct: 89.2,
    estimatedMaterialCost: '₹35 - ₹45 per unit ($0.50)',
    recommendedSpacingMm: 2.5,
  },
  sampleGcodeOrConfig: `; === FABFLOW AUTOMATED PRODUCTION G-CODE ===
G21 ; Metric millimeters
G90 ; Absolute coordinates
G54 ; Work Coordinate System (Top-Left Origin)
; --- TOOL SETUP & SPINDLE / LASER ON ---
M03 S18000 ; Spindle / Laser Tube Active
G00 Z5.000 F2500 ; Rapid safe traverse height
G00 X25.000 Y25.000 ; Move to Workpiece Origin
; --- FIRST PASS 2D CONTOUR ---
G01 Z-1.500 F400 ; Controlled helical plunge
G01 X165.000 Y25.000 F1400
G01 X165.000 Y195.000
G01 X25.000 Y195.000
G01 X25.000 Y25.000
G00 Z5.000 ; Retract
M05 ; Spindle OFF
M30 ; Batch Complete`,
  potentialPitfallsAndFixes: [
    {
      pitfall: 'Acrylic edge par white frosting ya burr aana',
      immediateFix: 'Air assist ko LOW karein aur speed 22 mm/s par rakhein taaki edge heat se flame-polish ho jaye.',
    },
    {
      pitfall: 'Acrylic LED tab base slot me loose hona',
      immediateFix: 'Vector cut slot me +0.16mm kerf compensation add karein.',
    },
    {
      pitfall: 'UV print ke kinare safed line (halo) bahar aana',
      immediateFix: 'RIP software me "White Choke" ko 2 pixels inward shrink karein.',
    },
  ],
};

// Local storage helper for persisting and retrieving workflows by ID / Order Ref
const persistWorkflow = (wf: WorkflowPackage): WorkflowPackage => {
  try {
    const id = wf.id || `wf_${Date.now()}`;
    const orderRef = wf.orderRef || `FF-${Math.floor(100000 + Math.random() * 900000)}`;
    const pkg: WorkflowPackage = { ...wf, id, orderRef };
    
    const savedRaw = localStorage.getItem('fabflow_saved_workflows');
    const map: Record<string, WorkflowPackage> = savedRaw ? JSON.parse(savedRaw) : {};
    map[id] = pkg;
    if (orderRef) map[orderRef] = pkg;
    localStorage.setItem('fabflow_saved_workflows', JSON.stringify(map));
    return pkg;
  } catch (e) {
    console.error('Storage save error:', e);
    return wf;
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState('workflow');
  const [language, setLanguage] = useState<LanguageMode>('hinglish');
  const [currentWorkflow, setCurrentWorkflow] = useState<WorkflowPackage>(DEFAULT_INITIAL_WORKFLOW);
  const [loadingAi, setLoadingAi] = useState(false);
  const [isPrintTicketOpen, setIsPrintTicketOpen] = useState(false);
  const [turboSpeed, setTurboSpeed] = useState<boolean>(true);
  const [globalAlarmActive, setGlobalAlarmActive] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [scannedToast, setScannedToast] = useState<{
    show: boolean;
    jobTitle: string;
    orderRef?: string;
  }>({
    show: false,
    jobTitle: '',
  });

  // Track online/offline status for workshop laptop reliability
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check URL parameters for QR scan redirects (e.g. ?tab=workflow&jobId=...&orderRef=...)
  useEffect(() => {
    // Save default workflow initially if not present
    persistWorkflow(DEFAULT_INITIAL_WORKFLOW);
    offlineStorage.saveWorkflow(DEFAULT_INITIAL_WORKFLOW);

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const jobId = params.get('jobId');
      const orderRef = params.get('orderRef');

      if (tabParam) {
        setActiveTab(tabParam);
      }

      if (jobId || orderRef) {
        try {
          const savedRaw = localStorage.getItem('fabflow_saved_workflows');
          if (savedRaw) {
            const savedMap: Record<string, WorkflowPackage> = JSON.parse(savedRaw);
            const matched =
              (jobId && savedMap[jobId]) ||
              (orderRef && savedMap[orderRef]) ||
              Object.values(savedMap).find((w) => w.id === jobId || w.orderRef === orderRef);

            if (matched) {
              setCurrentWorkflow(matched);
              setScannedToast({
                show: true,
                jobTitle: matched.jobTitle,
                orderRef: matched.orderRef,
              });
            } else if (
              DEFAULT_INITIAL_WORKFLOW.id === jobId ||
              DEFAULT_INITIAL_WORKFLOW.orderRef === orderRef
            ) {
              setCurrentWorkflow(DEFAULT_INITIAL_WORKFLOW);
              setScannedToast({
                show: true,
                jobTitle: DEFAULT_INITIAL_WORKFLOW.jobTitle,
                orderRef: DEFAULT_INITIAL_WORKFLOW.orderRef,
              });
            }
          }
        } catch (e) {
          console.error('Failed to load QR workflow:', e);
        }

        // Auto-scroll to workflow view
        if (!tabParam || tabParam === 'workflow') {
          setTimeout(() => {
            const el = document.getElementById('workflow-package-view');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 350);
        }
      }
    }
  }, []);

  const handleGenerateWorkflow = async (formData: {
    prompt: string;
    machines: MachineType[];
    material: string;
    quantity: number;
    dimensions: string;
    language: LanguageMode;
  }) => {
    setLoadingAi(true);

    // If offline, instantly synthesize workflow locally without network
    if (!navigator.onLine) {
      setTimeout(() => {
        const localWf = generateLocalOfflineWorkflow(
          formData.prompt,
          formData.machines,
          formData.material,
          formData.quantity,
          formData.dimensions,
          formData.language
        );
        const saved = persistWorkflow(localWf);
        offlineStorage.saveWorkflow(saved);
        setCurrentWorkflow(saved);
        setActiveTab('workflow');
        setLoadingAi(false);
      }, 350);
      return;
    }

    try {
      const response = await fetch('/api/gemini/generate-workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const json = await response.json();
      if (json.data) {
        const saved = persistWorkflow(json.data);
        offlineStorage.saveWorkflow(saved);
        setCurrentWorkflow(saved);
        setActiveTab('workflow');
      } else {
        // Fallback to local deterministic generator
        const localWf = generateLocalOfflineWorkflow(
          formData.prompt,
          formData.machines,
          formData.material,
          formData.quantity,
          formData.dimensions,
          formData.language
        );
        const saved = persistWorkflow(localWf);
        offlineStorage.saveWorkflow(saved);
        setCurrentWorkflow(saved);
        setActiveTab('workflow');
      }
    } catch (err) {
      console.warn('Network API unreachable, generating offline workflow locally:', err);
      const localWf = generateLocalOfflineWorkflow(
        formData.prompt,
        formData.machines,
        formData.material,
        formData.quantity,
        formData.dimensions,
        formData.language
      );
      const saved = persistWorkflow(localWf);
      offlineStorage.saveWorkflow(saved);
      setCurrentWorkflow(saved);
      setActiveTab('workflow');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleRedirectToWorkflow = (workflowToLoad: WorkflowPackage) => {
    const saved = persistWorkflow(workflowToLoad);
    offlineStorage.saveWorkflow(saved);
    setCurrentWorkflow(saved);
    setActiveTab('workflow');
    setScannedToast({
      show: true,
      jobTitle: saved.jobTitle,
      orderRef: saved.orderRef,
    });
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950 relative overflow-x-hidden">
      {/* iOS Ambient Glow Background */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed top-1/3 right-1/4 w-96 h-96 bg-blue-500/8 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-10 left-1/3 w-96 h-96 bg-purple-500/8 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Offline Status Alert Banner (Shown when workshop internet is disconnected) */}
      {!isOnline && (
        <div className="bg-amber-950/90 border-b border-amber-500/40 px-4 py-2 text-xs shadow-md z-50">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-amber-200">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-bold">
                {language === 'hi'
                  ? '⚡ ऑफ़लाइन वर्कशॉप मोड सक्रिय:'
                  : '⚡ Offline Workshop Mode Active:'}
              </span>
              <span className="text-amber-300">
                {language === 'hi'
                  ? 'इंटरनेट बंद है, पर सभी सेव किए गए वर्कफ़्लो, जी-कोड, नेस्टिंग और सेफ्टी गार्ड स्थानीय रूप से काम कर रहे हैं।'
                  : 'Operating seamlessly from PWA local cache. All saved blueprints, calculators, and safety interlocks are 100% functional.'}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] uppercase font-bold shrink-0">
              PWA Cached
            </span>
          </div>
        </div>
      )}

      {/* QR Code Scanned Traveler Alert Banner */}
      {scannedToast.show && (
        <div className="bg-gradient-to-r from-emerald-950 via-neutral-900 to-slate-900 border-b border-emerald-500/40 px-4 py-2.5 shadow-lg relative z-40 animate-fadeIn">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="p-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="font-extrabold text-emerald-300">
                  📱 {language === 'hi' ? 'डिजिटल ट्रेवलर कनेक्ट हुआ:' : 'QR Floor Traveler Connected:'}
                </span>{' '}
                <span className="text-slate-200 font-semibold">{scannedToast.jobTitle}</span>
                {scannedToast.orderRef && (
                  <span className="ml-2 font-mono text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">
                    {scannedToast.orderRef}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  setActiveTab('workflow');
                  const el = document.getElementById('workflow-package-view');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-[11px] hover:bg-emerald-400 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>View Blueprint</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                onClick={() => setScannedToast({ show: false, jobTitle: '' })}
                className="p-1 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header & iOS Dynamic Island Navigation */}
      <HeaderNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={language}
        setLanguage={setLanguage}
        turboSpeed={turboSpeed}
        setTurboSpeed={setTurboSpeed}
        globalAlarmActive={globalAlarmActive}
        isOnline={isOnline}
      />

      {/* FLOATING OMNIPRESENT EMERGENCY SIREN BANNER (If Alarm is Active across any tab) */}
      {globalAlarmActive && activeTab !== 'safety' && (
        <div className="sticky top-14 z-40 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2 animate-fadeIn">
          <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-red-950 via-rose-900 to-red-950 border-2 border-red-500 shadow-2xl shadow-red-950/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white animate-pulse">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-red-500 text-slate-950 animate-bounce">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <span className="font-black text-sm block tracking-tight">
                  {language === 'hi'
                    ? '🚨 आपातकालीन अलार्म: मशीन में हाथ या बाधा पहचानी गई!'
                    : '🚨 EMERGENCY ALARM: Human Hand / Obstacle Detected in Machine!'}
                </span>
                <span className="text-xs text-rose-200">
                  {language === 'hi'
                    ? 'लेजर एवं स्पिंडल की बिजली तुरंत काट दी गई है। सुरक्षित स्थिति में रीसेट करें।'
                    : 'Immediate E-Stop cutoff engaged. Acoustic siren sounding.'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('safety')}
                className="px-3 py-1.5 rounded-xl bg-white text-slate-950 font-black text-xs hover:bg-slate-200 transition-colors cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                <span>{language === 'hi' ? 'सुरक्षा गार्ड खोलें' : 'Open Safety Guard'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  safetySoundEngine.stopEmergencySiren();
                  safetySoundEngine.playSafetyClearChime();
                  setGlobalAlarmActive(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'अलार्म बंद' : 'Clear & Reset'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area (Extra bottom padding on mobile for iOS bottom bar) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-28 md:pb-8 space-y-6">
        {/* TAB 1: 5-MIN AI WORKFLOW ENGINE */}
        {activeTab === 'workflow' && (
          <div className="space-y-6 animate-fadeIn">
            <QuickJobIntake
              onGenerate={handleGenerateWorkflow}
              loading={loadingAi}
              language={language}
            />

            <DailyOutputPotentialCard
              currentWorkflow={currentWorkflow}
              language={language}
              onNavigateToTab={(tab) => setActiveTab(tab)}
            />

            <WorkflowPackageView
              workflow={currentWorkflow}
              language={language}
              onOpenPrintTicket={() => setIsPrintTicketOpen(true)}
              onOpenSetupGuide={() => setActiveTab('setupguide')}
            />
          </div>
        )}

        {/* TAB 1.5: REAL-LIFE PHYSICAL MACHINE SETUP & CONTROLLER GUIDE */}
        {activeTab === 'setupguide' && (
          <div className="animate-fadeIn">
            <PhysicalMachineSetupGuide
              language={language}
              currentWorkflow={currentWorkflow}
              onJumpToTab={(tab) => setActiveTab(tab)}
            />
          </div>
        )}

        {/* TAB 2: MACHINE LAB SPEEDS & FEEDS */}
        {activeTab === 'machinelab' && (
          <div className="animate-fadeIn">
            <MachineLabCalculator language={language} />
          </div>
        )}

        {/* TAB 3: BATCH NESTING & YIELD OPTIMIZER */}
        {activeTab === 'nesting' && (
          <div className="animate-fadeIn">
            <BatchNestingOptimizer language={language} />
          </div>
        )}

        {/* TAB 4: 2D BED SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="animate-fadeIn">
            <BedSimulatorCanvas language={language} />
          </div>
        )}

        {/* TAB 5: QUALITY & DEFECT DOCTOR */}
        {activeTab === 'diagnostics' && (
          <div className="animate-fadeIn">
            <TroubleshootDoctor language={language} />
          </div>
        )}

        {/* TAB 6: MATERIAL PRESETS VAULT */}
        {activeTab === 'vault' && (
          <div className="animate-fadeIn">
            <MaterialsVault language={language} />
          </div>
        )}

        {/* TAB 7: INVENTORY & LOW STOCK ALERTS */}
        {activeTab === 'inventory' && (
          <div className="animate-fadeIn">
            <InventoryManager language={language} />
          </div>
        )}

        {/* TAB 7.5: MACHINE MAINTENANCE SCHEDULER & PM ALERTS */}
        {activeTab === 'maintenance' && (
          <div className="animate-fadeIn">
            <MachineMaintenanceScheduler
              language={language}
              currentWorkflow={currentWorkflow}
              onNavigateToTab={(tab) => setActiveTab(tab)}
            />
          </div>
        )}

        {/* TAB 7.8: HUMAN HAND & PROXIMITY SAFETY GUARD WITH AUDIO SIREN & VOICE ALERT */}
        {activeTab === 'safety' && (
          <div className="animate-fadeIn">
            <MachineSafetyGuard
              language={language}
              globalAlarmActive={globalAlarmActive}
              setGlobalAlarmActive={setGlobalAlarmActive}
            />
          </div>
        )}

        {/* TAB 7.9: WI-FI NETWORK CONFIG & LAPTOP OFFLINE DOWNLOAD HUB */}
        {activeTab === 'wifi_link' && (
          <div className="animate-fadeIn">
            <MachineWifiManager
              language={language}
              globalAlarmActive={globalAlarmActive}
            />
          </div>
        )}

        {/* TAB 8: BUSINESS ANALYTICS & DAILY PROFIT POTENTIAL */}
        {activeTab === 'analytics' && (
          <div className="animate-fadeIn">
            <BusinessAnalytics
              currentWorkflow={currentWorkflow}
              language={language}
            />
          </div>
        )}
      </main>

      {/* Printable Work Order Modal with Integrated QR Code Deep-Link */}
      <WorkOrderPrintModal
        workflow={currentWorkflow}
        isOpen={isPrintTicketOpen}
        onClose={() => setIsPrintTicketOpen(false)}
        language={language}
        onRedirectToWorkflow={handleRedirectToWorkflow}
      />

      {/* Modern Workshop Footer */}
      <footer className="border-t border-white/10 bg-neutral-950 py-6 text-center text-xs text-slate-500 mb-16 md:mb-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-slate-300">FabFlow iOS Pro Automation Active</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              ⚡ 0ms Compute
            </span>
          </div>
          <div className="text-slate-400 text-[11px]">
            CNC Router • CO2/Diode Laser • Vinyl Plotter • UV & DTF Print Hub
          </div>
        </div>
      </footer>
    </div>
  );
}

