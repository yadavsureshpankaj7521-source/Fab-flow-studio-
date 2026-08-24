import React, { useState } from 'react';
import {
  Flame,
  Cpu,
  Scissors,
  Printer,
  Compass,
  CheckSquare,
  Square,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Sliders,
  ShieldCheck,
  Zap,
  Layers,
  ChevronRight,
  Maximize2,
  FileCode,
  Sparkles,
  Info,
  CheckCircle2,
  Crosshair,
  Gauge,
  HelpCircle,
  FolderOpen,
} from 'lucide-react';
import { MachineType, LanguageMode, WorkflowPackage } from '../types';

interface PhysicalMachineSetupGuideProps {
  language: LanguageMode;
  currentWorkflow?: WorkflowPackage;
  onJumpToTab?: (tab: string) => void;
}

export const PhysicalMachineSetupGuide: React.FC<PhysicalMachineSetupGuideProps> = ({
  language,
  currentWorkflow,
  onJumpToTab,
}) => {
  const [selectedMachine, setSelectedMachine] = useState<MachineType>('Laser');
  const [activeStepTab, setActiveStepTab] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [laserKeypadState, setLaserKeypadState] = useState<{
    originSet: boolean;
    framed: boolean;
    airAssistOn: boolean;
    pulsed: boolean;
    statusText: string;
  }>({
    originSet: false,
    framed: false,
    airAssistOn: true,
    pulsed: false,
    statusText: 'DSP Ready. Jog laser to bottom-left corner of stock.',
  });

  const [cncDroState, setCncDroState] = useState<{
    xZero: boolean;
    yZero: boolean;
    zZero: boolean;
    spindleOn: boolean;
    feedOverride: number;
    statusText: string;
  }>({
    xZero: false,
    yZero: false,
    zZero: false,
    spindleOn: false,
    feedOverride: 100,
    statusText: 'WCS G54 Idle. Touch probe or use paper drag test on Z-axis.',
  });

  const [vinylState, setVinylState] = useState<{
    bladeSet: boolean;
    rollersAligned: boolean;
    testCutDone: boolean;
    statusText: string;
  }>({
    bladeSet: false,
    rollersAligned: false,
    testCutDone: false,
    statusText: 'Pinch rollers unlocked. Position strictly above grit textured drums.',
  });

  const [dtfState, setDtfState] = useState<{
    nozzleChecked: boolean;
    heightCalibrated: boolean;
    whiteAgitated: boolean;
    statusText: string;
  }>({
    nozzleChecked: false,
    heightCalibrated: false,
    whiteAgitated: false,
    statusText: 'Agitate white ink bottle gently for 15 seconds to disperse titanium dioxide.',
  });

  const toggleStepCompleted = (stepId: string) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  // Machine physical guides data with in-depth real-world steps
  const guides: Record<
    MachineType,
    {
      title: string;
      software: string;
      controllers: string;
      steps: {
        id: string;
        stepNum: number;
        title: string;
        subtitle: string;
        physicalAction: string;
        controllerAction: string;
        visualTip: string;
        safetyCritical: string;
      }[];
      softwareTransfer: {
        title: string;
        method: string;
        stepByStep: string[];
      };
      zeroingGuide: {
        title: string;
        xYProcedure: string;
        zProcedure: string;
        proTip: string;
      };
      dryRunTest: {
        title: string;
        description: string;
        procedure: string[];
      };
    }
  > = {
    Laser: {
      title: language === 'hi' ? 'लेजर कटर रियल-लाइफ सेटअप' : 'CO2 / Fiber / Diode Laser Physical Setup',
      software: 'LightBurn / RDWorks / LaserCAD',
      controllers: 'Ruida RDC6442 / Trocen / Leetro / GRBL Laser',
      steps: [
        {
          id: 'laser-1',
          stepNum: 1,
          title: language === 'hi' ? '1. चिलर, वाटर फ्लो और एग्जॉस्ट ऑन करें' : '1. Turn On Chiller, Air Assist & Exhaust Fan',
          subtitle: 'CW-5000/5200 Water Chiller & Blower Fan',
          physicalAction:
            language === 'hi'
              ? 'लेजर ट्यूब का पानी 18°C से 22°C के बीच होना चाहिए। एयर कंप्रेसर का वाल्व खोलें (15-40 PSI) और एग्जॉस्ट ब्लोअर चालू करें।'
              : 'Ensure CW-5000 chiller temperature is between 18°C - 22°C with active water flow. Switch on high-flow exhaust blower and turn on air compressor regulator (20 PSI for acrylic flame polish, 40 PSI for wood/MDF).',
          controllerAction: 'Check controller alarm LED (Water Protection sensor must be Green / Closed).',
          visualTip: 'CW-5200 Display: 19.5°C | Air Assist Gauge: 2.2 Bar',
          safetyCritical: 'NEVER fire laser without chiller water flow — CO2 glass tube will crack permanently in seconds!',
        },
        {
          id: 'laser-2',
          stepNum: 2,
          title: language === 'hi' ? '2. शीट को हनीकॉम्ब बेड पर रखें व क्लैंप करें' : '2. Load & Flatten Sheet on Honeycomb Bed',
          subtitle: 'Hold-down Pins / Weighted Edge Blocks',
          physicalAction:
            language === 'hi'
              ? 'मटीरियल को हनीकॉम्ब बेड पर रखें। अगर शीट थोड़ी सी भी मुड़ी (warped) है, तो 3D-printed हनीकॉम्ब पिंस या मैग्नेटिक ब्लॉक्स से किनारों को दबाएं।'
              : 'Lay substrate flat on the honeycomb grid. If sheet has any warp or bow, press 3D-printed honeycomb hold-down pins into the corners to lock it 100% planar.',
          controllerAction: 'Verify material surface is parallel across all 4 bed corners.',
          visualTip: 'Sheet Flatness Tolerance: Under ±0.5mm across 600mm bed',
          safetyCritical: 'Do not use flammable masking tape near the cut paths; leave protective paper on acrylic to prevent flashback scorch marks.',
        },
        {
          id: 'laser-3',
          stepNum: 3,
          title: language === 'hi' ? '3. फोकल हाइट (Z-डिस्टेंस) सेट करें' : '3. Lock Precise Focal Z-Height Distance',
          subtitle: '50.8mm (2-Inch) Acrylic Gauge Block / Auto-Focus',
          physicalAction:
            language === 'hi'
              ? 'लेजर नोजल के नीचे 50.8mm (या अपनी 2" लेंस का गेज ब्लॉक) रखें। Z-अक्ष बेड को ऊपर उठाएं जब तक नोजल का सिरा ब्लॉक को हल्का सा छू न ले।'
              : 'Place your calibrated focal acrylic spacer block (e.g. 50.8mm for 2" lens or 63.5mm for 2.5" lens) on top of the substrate right under the brass nozzle rim. Adjust Z bed until nozzle lightly contacts the top of gauge block without friction drag.',
          controllerAction: 'Press Z/U button on Ruida Keypad -> Select "Z Axis" -> Jog UP/DOWN until gauge fits snugly.',
          visualTip: 'Focal Spot Size at Waist: 0.12mm diameter (Razor sharp cut)',
          safetyCritical: 'If focus is off by even 2mm, cutting power drops by ~40% and produces wide, slanted, charred edges.',
        },
        {
          id: 'laser-4',
          stepNum: 4,
          title: language === 'hi' ? '4. वर्क ओरिजिन (Origin) सेट करें और फ्रेम टेस्ट करें' : '4. Set Work Origin & Run Red-Dot Frame Test',
          subtitle: 'Ruida Keypad "ORIGIN" + "FRAME" Button',
          physicalAction:
            language === 'hi'
              ? 'कीपैड के एरो बटनों से लेजर हेड को शीट के बॉटम-लेफ्ट कोने पर ले जाएं। कीपैड पर "ORIGIN" बटन दबाएं, फिर "FRAME" दबाकर चेक करें कि लाल लेजर शीट से बाहर तो नहीं जा रहा।'
              : 'Using the arrow direction keys on the Ruida control panel, jog the laser head to the desired start corner (usually Bottom-Left or Top-Left of material). Press "ORIGIN" button. Then press "FRAME" to make the laser head trace the outer rectangular boundary.',
          controllerAction: 'Ruida Screen: "Set Origin OK" -> Press "Frame" (Head speeds around outer box).',
          visualTip: 'Ensure at least 5mm safety border margin from the edge of the raw sheet.',
          safetyCritical: 'Always visually confirm the red-dot beam stays inside the clamped sheet during framing!',
        },
        {
          id: 'laser-5',
          stepNum: 5,
          title: language === 'hi' ? '5. फाइल लोड करें और "START" दबाएं' : '5. Send Job File to Controller & Start Run',
          subtitle: 'USB Flash Drive (.rd file) or Direct Network Send',
          physicalAction:
            language === 'hi'
              ? 'LightBurn से फाइल को "Send" करें या पेनड्राइव से .rd फाइल मशीन मेमोरी में लोड करें। लिड बंद करें, सेफ्टी चश्मा पहनें और "START" दबाएं।'
              : 'In LightBurn or RDWorks, click "Send" via Ethernet/USB or save .rd file onto a FAT32 USB flash drive. Insert into machine USB port, select file from "File" menu on keypad, ensure laser lid is firmly closed, and press green "START/PAUSE" button.',
          controllerAction: 'Keypad: "File" -> Select "acrylic_cut_50pcs.rd" -> Press "Enter" -> Press "Start".',
          visualTip: 'Watch first 2 parts cut to verify single clean drop-out through kerf.',
          safetyCritical: 'NEVER leave laser cutter unattended while cutting acrylic, wood, or foam. Keep CO2 extinguisher within arm reach.',
        },
      ],
      softwareTransfer: {
        title: 'LightBurn & RDWorks Controller Setup Workflow',
        method: 'Ruida DSP / GRBL Controller via USB or LAN',
        stepByStep: [
          '1. LightBurn में "Start From" को "User Origin" या "Current Position" पर सेट करें (Job Origin: Bottom-Left).',
          '2. Cut Layer Settings में Cut Speed (20 mm/s), Max Power (65%), Min Power (60%) और Air Assist: ON चेक करें।',
          '3. "Send" बटन दबाएं और फाइल का नाम "JOB_01" देकर मशीन में स्टोर करें।',
          '4. Ruida कीपैड पर "File" बटन दबाएं -> "JOB_01" चुनें -> "Enter" दबाएं।',
          '5. "Frame" दबाकर बाउंड्री चेक करें, फिर "Start" बटन दबाएं।',
        ],
      },
      zeroingGuide: {
        title: 'Laser Zeroing & Origin Calibration Guide',
        xYProcedure:
          'Jog laser head with X/Y Arrow keys until red-dot pointer is at the bottom-left corner of your substrate (5mm inside edge). Press "ORIGIN" button on keypad. The machine LCD will show "Set Origin OK".',
        zProcedure:
          'Place standard 50.8mm (2-inch) focal gauge block on the sheet surface right under the brass nozzle cone. Jog Z-table UP/DOWN until gauge block just touches the nozzle tip without binding.',
        proTip:
          'If you use 3mm Cast Acrylic, set kerf compensation in LightBurn to +0.16mm (Outward) so snap-fit tabs and slots fit with zero glue play.',
      },
      dryRunTest: {
        title: 'Safe Dry-Run / Pulse Test Procedure',
        description: 'Verify beam alignment and power without risking expensive stock',
        procedure: [
          '1. Tape a small piece of blue painters tape over the laser nozzle exit cone.',
          '2. On Ruida keypad, press "PULSE" for 0.1s (at 15% power) to burn a tiny pinhole.',
          '3. Check that the hole is centered in the nozzle exit opening (confirms mirror 3 alignment).',
          '4. Run "FRAME" boundary box with laser beam off to ensure full workpiece clearance.',
        ],
      },
    },
    CNC: {
      title: language === 'hi' ? 'CNC राउटर रियल-लाइफ सेटअप' : 'CNC Router & Milling Physical Setup',
      software: 'Candle (GRBL) / Mach3 / UGS / PlanetCNC / Aspire / Vectric',
      controllers: 'Mach3 USB/LPT / GRBL 1.1 / RichAuto DSP A11 / NC-Studio',
      steps: [
        {
          id: 'cnc-1',
          stepNum: 1,
          title: language === 'hi' ? '1. बिट को कोलेट में ठीक से लगाएं (Collet Snap-in)' : '1. Bit Insertion & ER Collet Snap-in Lock',
          subtitle: 'ER11 / ER20 Collet + Wrenches',
          physicalAction:
            language === 'hi'
              ? 'कोलेट को पहले नट (Nut) में तिरछा करके "क्लिक" आवाज आने तक स्नैप करें। फिर बिट की शैंक को कम से कम 80% गहराई तक डालें और दो रिंच से टाइट करें।'
              : 'Snap ER collet into the clamping nut FIRST at an angle until it clicks into the eccentric ring. Insert bit shank at least 80% into the collet (never grip only on flute tips). Hold spindle shaft with wrench and tighten collet nut firmly with second wrench (approx 25-30 Nm torque).',
          controllerAction: 'Verify spindle is powered off before touching collet.',
          visualTip: 'Shank insertion depth: ≥ 20mm inside ER collet body',
          safetyCritical: 'Never insert bit into collet before snapping collet into the nut — bit will slip and spindle will vibrate violently!',
        },
        {
          id: 'cnc-2',
          stepNum: 2,
          title: language === 'hi' ? '2. वर्कपीस क्लैंपिंग (Painter Tape + Superglue या Toe Clamps)' : '2. Material Workholding & Clamping',
          subtitle: 'Blue Tape + CA Glue Trick / T-Track Toe Clamps',
          physicalAction:
            language === 'hi'
              ? 'शीट के पिछले हिस्से पर और वेस्टबोर्ड पर ब्लू टेप लगाएं, टेप पर सुपरग्लू (CA Glue) डालें और 15 सेकंड दबाकर चिपकाएं। यह बिना टैब के पूरा थ्रू-कट करने का सबसे सुरक्षित तरीका है।'
              : 'For clean cut-throughs without holding tabs, use the Blue Painter\'s Tape + CA Superglue trick: Apply painter tape to spoilboard and back of workpiece, apply lines of CA glue + activator spray, press down firmly for 15 seconds. For heavy stock, use 4 T-track toe clamps at edges outside toolpath envelope.',
          controllerAction: 'Ensure clamp bolts are lower than Z-clearance height (safe Z ≥ 15mm).',
          visualTip: 'Holding force: >150 kg shear resistance against lateral bit forces',
          safetyCritical: 'Check that clamps are completely outside the G-code cutting envelope to avoid breaking $40 carbide endmills.',
        },
        {
          id: 'cnc-3',
          stepNum: 3,
          title: language === 'hi' ? '3. WCS G54 X-Y और Z-Zero सेट करें' : '3. Set Work Coordinate System (WCS G54 X/Y/Z Zero)',
          subtitle: 'Z-Probe Touch Plate / 0.1mm Paper Drag Test',
          physicalAction:
            language === 'hi'
              ? 'जॉग करके बिट को वर्कपीस के बॉटम-लेफ्ट कोने पर लाएं और "Zero X", "Zero Y" दबाएं। Z-अक्ष के लिए बिट के नीचे पेपर रखें और Z को नीचे लाएं जब तक पेपर हल्के खिंचाव के साथ स्लाइड न करे, फिर "Zero Z" दबाएं।'
              : 'Jog spindle to the bottom-left corner of the clamped stock. Click "Zero X" and "Zero Y" in Candle/Mach3. For Z-Zero: Place a sheet of standard paper on the stock surface, jog Z down in 0.05mm micro-steps while sliding paper back and forth until you feel distinct friction drag. Click "Zero Z". (Or clip auto Z-touch probe magnet and click "Probe").',
          controllerAction: 'DRO Coordinates must read: X: 0.000 | Y: 0.000 | Z: 0.000 (G54 Active).',
          visualTip: 'Standard Paper Thickness: Exactly 0.10mm',
          safetyCritical: 'Remove alligator clip from tool after probing before spinning up spindle!',
        },
        {
          id: 'cnc-4',
          stepNum: 4,
          title: language === 'hi' ? '4. डस्ट बूट लगाएं और स्पिंडल व वैक्यूम ऑन करें' : '4. Attach Dust Boot & Start Spindle Warm-up',
          subtitle: 'Dust Collector + Spindle CW (M03 S18000)',
          physicalAction:
            language === 'hi'
              ? 'डस्ट शू (Dust boot) को स्पिंडल पर लगाएं और शॉप-वैक्यूम चालू करें। स्पिंडल को M03 कमांड देकर 18,000 RPM पर 30 सेकंड चलने दें।'
              : 'Snap magnetic brush dust boot around collet nut and switch on dust extractor. Warm up spindle at 12,000 to 18,000 RPM (M03 S18000) for 30 seconds before cutting to distribute bearing grease.',
          controllerAction: 'In Candle/Mach3 MDI: Type "M03 S18000" -> Press Enter -> Verify spindle spins Clockwise.',
          visualTip: 'Air blast / Dust Extraction: Keeps carbide flutes clear of chip packing',
          safetyCritical: 'Wear safety glasses and hearing protection. Keep hands 300mm away from spinning spindle.',
        },
        {
          id: 'cnc-5',
          stepNum: 5,
          title: language === 'hi' ? '5. एयर-कट (Air Cut) चलाएं और फिर जॉब शुरू करें' : '5. Run Air Cut Above Stock & Start Production',
          subtitle: 'Feedrate Override at 70% for First 30 Seconds',
          physicalAction:
            language === 'hi'
              ? 'पहले Z-Zero को 20mm ऊपर उठाकर "Air Cut" चलाएं ताकि टूलपाथ वेरीफाई हो जाए। सब सही होने पर असली Z0 पर रीसेट करें और फीडरेट 70% पर रखकर स्टार्ट करें।'
              : 'For initial batch run, lift Z-Zero +25mm into the air and hit Cycle Start to verify the toolpath trajectories and clearance heights. Once verified, restore Z to true surface zero, set feedrate override slider to 70%, press "Cycle Start", and dial up to 100% once clean chip curl is observed.',
          controllerAction: 'Mach3/Candle: Press "Cycle Start" (Spacebar / Alt+R). Monitor DRO Z-depth.',
          visualTip: 'Look for clean chips (not fine flour powder which indicates dull bit or rubbing).',
          safetyCritical: 'Keep hand hovered over Emergency Stop button (E-Stop) for first plunge.',
        },
      ],
      softwareTransfer: {
        title: 'Mach3 & Candle (GRBL) File Execution Workflow',
        method: 'USB / Parallel Port / SD Card G-Code (.nc / .tap / .gcode)',
        stepByStep: [
          '1. CAM सॉफ्टवेयर (Aspire/Fusion360) से पोस्ट-प्रोसेसर चुनकर G-Code (.nc) एक्सपोर्ट करें।',
          '2. Candle या Mach3 में "File -> Open G-Code" पर क्लिक करें।',
          '3. 3D टूलपाथ विजुलाइजर में चेक करें कि कटिंग बाउंड्री आपके टेबल साइज के अंदर है।',
          '4. स्पिंडल ऑन (F5 / Spindle Toggle) चेक करें।',
          '5. "Cycle Start / Send" पर क्लिक करके मशीन रन करें।',
        ],
      },
      zeroingGuide: {
        title: 'CNC Precision Zeroing & WCS G54 Guide',
        xYProcedure:
          'Use a 60° V-bit or center finder bit to locate the bottom-left corner of the stock. Align bit tip with edge and press "Zero X" and "Zero Y" in control software.',
        zProcedure:
          'Paper Drag Test: Place paper under bit. Jog Z down in 0.1mm steps until paper snags with slight drag. Click "Zero Z". Or place electronic touch probe (19.35mm thickness) on stock, clip ground wire to bit, and click "Auto Probe Z".',
        proTip:
          'When cutting MDF or Plywood through-cuts, set Z-Zero to Spoilboard Top (Bed) rather than Material Top to guarantee 100% through cut regardless of material thickness variations.',
      },
      dryRunTest: {
        title: 'CNC Safe Z-Air Cut & Spindle Verification',
        description: 'Verify safe travel without workpiece collision',
        procedure: [
          '1. Set temporary Z-Zero 20mm above stock surface.',
          '2. Run first 100 lines of G-code in air to verify plunge coordinates and safe traverse heights.',
          '3. Check spindle direction (must be spinning Clockwise when looking down).',
          '4. Stop, re-zero Z onto true stock surface, and start cutting.',
        ],
      },
    },
    Vinyl: {
      title: language === 'hi' ? 'विनाइल कटर / प्लॉटर रियल-लाइफ सेटअप' : 'Vinyl Cutter / Plotter Physical Setup',
      software: 'SignMaster / Silhouette Studio / Roland CutStudio / Artcut / CorelDRAW',
      controllers: 'Roland CAMM-1 / Graphtec / SkyCut / Silhouette / Redsail / Liyu',
      steps: [
        {
          id: 'vinyl-1',
          stepNum: 1,
          title: language === 'hi' ? '1. ब्लेड की लंबाई (Blade Exposure) एडजस्ट करें' : '1. Adjust Blade Protrusion Depth (Half Credit Card)',
          subtitle: 'Roland 45° / 60° Blade Holder Cap',
          physicalAction:
            language === 'hi'
              ? 'ब्लेड होल्डर की ब्रास कैप को घुमाएं। ब्लेड की नोक सिर्फ 0.15mm (आधे क्रेडिट कार्ड की मोटाई जितनी) बाहर निकलनी चाहिए। हाथ से विनाइल पर गोल घुमाकर चेक करें कि सिर्फ विनाइल कटे, पीछे का बटर पेपर न कटे।'
              : 'Rotate the knurled cap on the blade holder. The carbide tip should protrude only 0.15mm — roughly half the thickness of a standard credit card! Test by hand: Press blade holder firmly against scrap vinyl and drag a circle manually; it should slice the vinyl cleanly while leaving the backing paper completely unscratched.',
          controllerAction: 'Set blade holder securely into carriage clamp and tighten thumbscrew.',
          visualTip: 'Blade Exposure: 0.15mm (Barely visible to naked eye)',
          safetyCritical: 'If blade sticks out too far, it will pierce the cutting strip protector groove, permanently damaging your plotter teflon strip!',
        },
        {
          id: 'vinyl-2',
          stepNum: 2,
          title: language === 'hi' ? '2. पिंच रोलर्स को ग्रिट रोलर (Grit Drums) के ऊपर लॉक करें' : '2. Position Pinch Rollers Over Grit Rollers',
          subtitle: 'Textured Steel Drive Knurls',
          physicalAction:
            language === 'hi'
              ? 'विनाइल रोल को पीछे से डालें। दोनों पिंच रोलर्स को मशीन के ऊपर लगे सफेद निशानों (Grit Rollers) के ठीक ऊपर रखें और पीछे का लीवर नीचे दबाकर लॉक करें।'
              : 'Feed vinyl roll from rear feeder rack. Slide the rubber pinch rollers so they align EXACTLY over the textured metallic grit drive wheels (marked with white alignment arrows on the chassis). Lower the rear clamping lever to lock high-pressure roller grip.',
          controllerAction: 'Check that vinyl feeds straight for 1 meter by jogging Y-feed button.',
          visualTip: 'Skew test: Feed 1m forward and backward; lateral drift must be <1mm',
          safetyCritical: 'Never clamp pinch rollers on smooth aluminum shaft sections — the roll will skew and misalign within 10 seconds!',
        },
        {
          id: 'vinyl-3',
          stepNum: 3,
          title: language === 'hi' ? '3. मशीन का "Test Cut" (ट्रायंगल और स्क्वायर) रन करें' : '3. Execute Physical Machine "TEST CUT"',
          subtitle: 'On-Board Control Keypad "TEST" Button',
          physicalAction:
            language === 'hi'
              ? 'कीपैड पर "TEST" बटन दबाएं। मशीन 10mm का स्क्वायर और अंदर ट्रायंगल काटेगी। ट्वीजर से स्क्वायर हटाकर देखें - अगर आसानी से छूट रहा है और बैकिंग पेपर पर केवल हल्की लकीर है, तो प्रेशर परफेक्ट है।'
              : 'Press the "TEST" button on the plotter keypad. The cutter will cut a 10mm square with an inner triangle. Use tweezers to weed the square: If the vinyl peels effortlessly and the backing release liner has only a faint indentation (no cutting through paper), your downforce grams are 100% calibrated.',
          controllerAction: 'Keypad: Downforce 80-110g for Oracal 651 | 140-170g for Holographic/Reflective.',
          visualTip: 'Weed Test: Triangle stays down, outer box peels in 1 pull',
          safetyCritical: 'If the paper backing is cut through, reduce downforce immediately by 15-20 grams.',
        },
        {
          id: 'vinyl-4',
          stepNum: 4,
          title: language === 'hi' ? '4. वर्क ओरिजिन और ब्लेड ऑफसेट (Offset) सेट करें' : '4. Set Work Origin & Calibrate Blade Offset',
          subtitle: '0.25mm Blade Offset (Eliminates Uncut Corners)',
          physicalAction:
            language === 'hi'
              ? 'कैरिज को विनाइल के निचले दाहिने/बाएं कोने पर लाएं और "ORIGIN" बटन दबाएं। सॉफ्टवेयर में ब्लेड ऑफसेट 0.25mm सेट करें ताकि कोने आपस में पूरी तरह मिलें।'
              : 'Jog blade carriage to the starting edge of the vinyl roll and press "ORIGIN" button. In SignMaster / CutStudio, ensure "Blade Offset" is set to 0.25mm (for standard 45° blades) or 0.50mm (for 60° blades). This tells the software to calculate swivel drag compensation.',
          controllerAction: 'SignMaster: Settings -> Cutter -> Blade Offset: 0.25mm -> Overcut: 0.50mm.',
          visualTip: 'Offset too high = rounded corners; Offset too low = uncut jagged corners',
          safetyCritical: 'Ensure roll has enough slack so the motor does not pull against a heavy stuck roll during high-speed cutting.',
        },
        {
          id: 'vinyl-5',
          stepNum: 5,
          title: language === 'hi' ? '5. वीडिंग फ्रेम के साथ कटिंग शुरू करें' : '5. Send Vector Job with Outer Weeding Box',
          subtitle: 'SignMaster / CutStudio Send Cut',
          physicalAction:
            language === 'hi'
              ? 'सॉफ्टवेयर में "Add Weeding Border" टिक करें और "Cut" पर क्लिक करें। कटिंग पूरी होने पर 100mm ट्रांसफर टेप और स्क्वीजी से विनाइल को उठाएं।'
              : 'In your cutting software, always check "Add Weeding Border / Lines" to break large batches into easy-to-peel rectangular blocks. Click "Cut / Send". Once finished, slice vinyl roll with safety slitter blade, apply medium-tack transfer tape using felt squeegee.',
          controllerAction: 'Click "Cut" in SignMaster -> Monitor cutting progress bar.',
          visualTip: 'Weeding Lines: Reduces weeding labor time from 30 mins to 5 mins',
          safetyCritical: 'Keep fingers and hair clear of rapid carriage transverse movements.',
        },
      ],
      softwareTransfer: {
        title: 'SignMaster & CutStudio Direct Plotter Output',
        method: 'USB Serial COM Port / USB Driver Output',
        stepByStep: [
          '1. SignMaster या CorelDRAW में आर्टवर्क सेलेक्ट करके "Cut/Plot" (Ctrl+K) पर क्लिक करें।',
          '2. Cutter मॉडल चुनें (e.g. Roland GS-24 / SkyCut C24 / Redsail).',
          '3. "Weed Border" टिक करें ताकि छीलने के लिए बॉर्डर बॉक्स कट जाए।',
          '4. "Blade Offset" को 0.25mm और "Speed" को 30-40 cm/s रखें।',
          '5. "Cut Now" बटन दबाएं।',
        ],
      },
      zeroingGuide: {
        title: 'Vinyl Plotter Origin & Tracking Alignment',
        xYProcedure:
          'Jog carriage to the right/left edge of vinyl sheet. Press "ORIGIN" button on plotter. The display will reset X/Y coordinates to 0,0.',
        zProcedure:
          'Adjust blade depth manually using knurled ring until only 0.15mm of carbide tip is exposed. Use downforce test key to fine-tune cutting pressure.',
        proTip:
          'For small lettering under 10mm, reduce cutting speed from 40 cm/s down to 15 cm/s and increase overcut to 0.5mm to prevent sharp corners from lifting during cutting.',
      },
      dryRunTest: {
        title: 'Vinyl Tracking & Feed Test',
        description: 'Verify 2-meter tracking stability without roll jamming',
        procedure: [
          '1. Load 2 meters of vinyl roll.',
          '2. Press the DOWN feed arrow key on keypad to advance vinyl 1.5 meters.',
          '3. Check that the vinyl rolls back and forth straight against the edge ruler without skewing.',
          '4. Run standard 10mm on-board test cut to verify weeding quality.',
        ],
      },
    },
    UV_DTF: {
      title: language === 'hi' ? 'UV फ्लैटबेड व DTF प्रिंटर रियल-लाइफ सेटअप' : 'UV Flatbed & DTF Print Physical Setup',
      software: 'AcroRIP (WhiteRIP) / Cadlink Digital Factory / FlexiPRINT / Maintop',
      controllers: 'Epson i3200 / XP600 / Ricoh Gen5 / UV LED Cure Controller',
      steps: [
        {
          id: 'dtf-1',
          stepNum: 1,
          title: language === 'hi' ? '1. सफेद स्याही की बोतल को हल्के से हिलाएं (Ink Agitation)' : '1. Agitate White Ink & Check UV Lamp Chiller',
          subtitle: 'Titanium Dioxide Dispersion & Recirculation',
          physicalAction:
            language === 'hi'
              ? 'सफेद इंक (White Ink) की बोतल को 15-20 सेकंड हल्के हाथों से गोल घुमाएं। टाइटेनियम डाइऑक्साइड नीचे बैठ जाता है, हिलाने से डैम्पर्स में सही इंक जाएगी।'
              : 'Gently roll the white ink sub-tank / bulk bottle for 15-20 seconds to redisperse heavy titanium dioxide pigments that naturally settle to the bottom. Turn on white ink circulation pump for 2 minutes before starting printing.',
          controllerAction: 'Check UV LED water cooling loop is running (LED lamp temp < 40°C).',
          visualTip: 'White Ink Viscosity: Uniform milk-like consistency with zero sediment',
          safetyCritical: 'Never shake vigorously as micro-bubbles will enter the damper, causing severe nozzle dropouts!',
        },
        {
          id: 'dtf-2',
          stepNum: 2,
          title: language === 'hi' ? '2. नोजल चेक (Nozzle Check) टेस्ट प्रिंट करें' : '2. Run Physical Head Cleaning & Nozzle Check',
          subtitle: 'AcroRIP Nozzle Pattern Print on Film/Paper',
          physicalAction:
            language === 'hi'
              ? 'प्रिंटर में सादा पेपर या टेस्ट फिल्म लोड करें और "Nozzle Check" प्रिंट करें। सभी CMYK और White की 100% लाइनें पूरी आनी चाहिए। अगर लाइन मिसिंग है तो 1 बार "Head Clean" करें।'
              : 'Load a test scrap sheet and execute a "Nozzle Check" print from the control panel or RIP software. Examine the test grid under bright light: All CMYK channels and all White nozzle lines must be 100% firing with zero missing segments or deflection.',
          controllerAction: 'In AcroRIP: Click "Head Cleaning" -> Wait 60s -> Click "Nozzle Check".',
          visualTip: 'Nozzle Grid: 100% solid unbroken diagonal ladder lines',
          safetyCritical: 'Never print production runs with missing white nozzles — causes transparent patches and uneven ink curing.',
        },
        {
          id: 'dtf-3',
          stepNum: 3,
          title: language === 'hi' ? '3. प्रिंटहेड गैप हाइट (1.5mm) कैलिब्रेट करें' : '3. Set Printhead Carriage Gap Height (1.5mm Coin Rule)',
          subtitle: 'Prevents Catastrophic Head Strike Damage',
          physicalAction:
            language === 'hi'
              ? 'सबस्ट्रेट या ऐक्रेलिक बेस को बेड पर रखें। प्रिंटहेड और मटीरियल के बीच में एक ₹5 या ₹10 का सिक्का (1.5mm) रखें। बेड की ऊंचाई को एडजस्ट करें ताकि सिक्का हल्का सा छूकर निकले।'
              : 'Place raw acrylic or substrate jig on the flatbed. Place a standard 1.5mm thick coin on top of the substrate. Adjust table Z-height until the carriage sensor / safety bar clears the coin with only 0.2mm clearance. The gap must be exactly 1.5mm to 2.0mm.',
          controllerAction: 'Run bed auto-height sensor probe before carriage moves.',
          visualTip: 'Head Gap Gauge: 1.5mm to 1.8mm (Optimal UV drop trajectory)',
          safetyCritical: 'A head strike against rigid acrylic will ruin a $1,200 Epson i3200 printhead instantly. Always double check gap height!',
        },
        {
          id: 'dtf-4',
          stepNum: 4,
          title: language === 'hi' ? '4. RIP में White Choke (2-3 Pixels) और 1440 DPI सेट करें' : '4. RIP Software White Underbase Choke & DPI Setup',
          subtitle: 'AcroRIP 10.x / Cadlink Digital Factory Settings',
          physicalAction:
            language === 'hi'
              ? 'AcroRIP में इमेज लोड करें। Color Channel Tab में "100% White under any color" चुनें और "White Choke" को 2 या 3 पिक्सल अंदर रखें ताकि किनारों पर सफेद स्याही बाहर न दिखे।'
              : 'In AcroRIP/Cadlink, import 300 DPI transparent PNG. Under Color Layer tab: Set Resolution to 1440x1440 DPI (8-Pass). Under White Layer tab: Select "100% White Underbase" and set "Choke" to 2 or 3 pixels (shrink inward). This ensures zero white border halo bleed around graphic edges.',
          controllerAction: 'AcroRIP: White Layer -> "100% Under Base" -> "Choke: 2px" -> ICC Profile: High Gloss.',
          visualTip: 'Choke Preview: White layer sits 0.2mm inside the color perimeter',
          safetyCritical: 'Set UV LED power to 100% to ensure instant polymerization without tacky wet residue.',
        },
        {
          id: 'dtf-5',
          stepNum: 5,
          title: language === 'hi' ? '5. DTF पाउडर शेकर व हीट प्रेस क्योरिंग (160°C)' : '5. DTF Hot-Melt Powdering & Heat Press Curing',
          subtitle: '160°C for 90s (Oven) | 155°C for 15s (Heat Press)',
          physicalAction:
            language === 'hi'
              ? 'DTF फिल्म प्रिंट होने के बाद TPU पाउडर डालें, अतिरिक्त पाउडर झाड़ें और ओवन में 160°C पर 90 सेकंड पकाएं (जब तक सतह संतरे के छिलके जैसी चमकदार न हो जाए)। फिर टी-शर्ट पर 155°C पर 15 सेकंड प्रेस करें।'
              : 'For textile DTF: Feed printed PET film into powder shaker, coat with TPU hot-melt adhesive powder, shake off excess. Melt in curing oven at 160°C for 90 seconds until surface turns into a glossy "orange peel" texture. Transfer onto garment at 155°C for 15 seconds under medium-heavy pressure (40-50 PSI), cool completely, and peel film cleanly.',
          controllerAction: 'Oven Digital Controller: Set 160°C | Heat Press Timer: 15s @ 155°C.',
          visualTip: 'Cured Powder Texture: Translucent glossy orange-peel (Zero gritty grains)',
          safetyCritical: 'Always use fume extractor around DTF curing ovens to vent TPU adhesive fumes.',
        },
      ],
      softwareTransfer: {
        title: 'AcroRIP & Cadlink RIP Direct Print Setup',
        method: 'Direct USB Virtual Printer Port / Print Spooler',
        stepByStep: [
          '1. AcroRIP में "File -> Open" करके 300 DPI Transparent PNG लोड करें।',
          '2. "Layout" में X/Y Offset और Copies (Batch Grid) सेट करें।',
          '3. "Color" टैब में Resolution 1440x1440 DPI (8-Pass) और Ink Channel: CMYK+WWWW चेक करें।',
          '4. "White" टैब में "100% White underbase" और "Choke: 2px" सेट करें।',
          '5. "Print" बटन दबाएं -> Printhead स्टार्ट होगा।',
        ],
      },
      zeroingGuide: {
        title: 'UV Flatbed & DTF Origin & Carriage Zeroing',
        xYProcedure:
          'Place acrylic substrate firmly against the mechanical registration pins (L-stop jig) at the top-left corner of the vacuum flatbed. In RIP layout, set margin offset X: 10mm, Y: 10mm.',
        zProcedure:
          'Place 1.5mm coin on top of substrate. Lower carriage until sensor flag trips. Confirm carriage clears highest point of the substrate with 1.5mm safety clearance.',
        proTip:
          'For crystal clear acrylic awards, print in "Varnish Gloss Mode" with a 2-minute post-cure under UV lamp to achieve glass-like scratch-resistant sheen.',
      },
      dryRunTest: {
        title: 'UV / DTF Pre-Flight Nozzle & Alignment Verification',
        description: 'Verify 100% color channels and registration before production',
        procedure: [
          '1. Print 1-line nozzle ladder test on transparent film.',
          '2. Inspect under LED light to confirm all white nozzles are firing 100%.',
          '3. Run a fast 1-piece test print on scrap acrylic block to verify color vibrancy and white opacity.',
          '4. Perform tape scratch test: Apply duct tape over cured print and rip off; ink must not lift.',
        ],
      },
    },
  };

  const activeGuide = guides[selectedMachine];

  return (
    <div id="physical-machine-setup-guide" className="space-y-6">
      {/* Top Header & Machine Switcher Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Compass className="w-3.5 h-3.5" />
              <span>
                {language === 'hi'
                  ? 'रियल-लाइफ मशीन सेटअप व कंट्रोलर गाइड'
                  : language === 'hinglish'
                  ? 'Real-Life Physical Machine Setup & Controller Manual'
                  : 'Real-Life Physical Machine Setup & Controller Guide'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <span>{activeGuide.title}</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Workshop Ready
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
              {language === 'hi'
                ? 'मशीन पर क्लैंपिंग, Z-हाइट, WCS G54 ओरिजिन, टूलिंग, और कंट्रोलर सॉफ्टवेयर (LightBurn, Mach3, SignMaster, AcroRIP) में इनपुट करने के असली प्रैक्टिकल स्टेप्स।'
                : language === 'hinglish'
                ? 'Actual workshop practical setup: Clamping, Z-focal height, WCS G54 zeroing, bit collet lock, and direct controller input instructions.'
                : 'Step-by-step physical workshop hardware procedures: Workholding, focal height calibration, WCS G54 zeroing, and direct CNC/Laser/Plotter controller operation.'}
            </p>
          </div>

          {/* Machine Selector Tabs */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shrink-0">
            {(
              [
                { type: 'Laser', label: 'Laser Cutter', icon: Flame, color: 'text-rose-400' },
                { type: 'CNC', label: 'CNC Router', icon: Cpu, color: 'text-blue-400' },
                { type: 'Vinyl', label: 'Vinyl Plotter', icon: Scissors, color: 'text-amber-400' },
                { type: 'UV_DTF', label: 'UV & DTF Print', icon: Printer, color: 'text-purple-400' },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const isSelected = selectedMachine === m.type;
              return (
                <button
                  key={m.type}
                  onClick={() => {
                    setSelectedMachine(m.type);
                    setActiveStepTab(0);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-slate-950' : m.color}`} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Hardware Specs Info Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-xs">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
            <span className="text-slate-400">Supported CAM Software:</span>
            <span className="font-semibold text-emerald-400">{activeGuide.software}</span>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
            <span className="text-slate-400">Supported Hardware DSP:</span>
            <span className="font-semibold text-cyan-400 line-clamp-1">{activeGuide.controllers}</span>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
            <span className="text-slate-400">Total Setup Checklist:</span>
            <span className="font-bold text-amber-400">5 Essential Physical Steps</span>
          </div>
        </div>
      </div>

      {/* Interactive Physical Setup Roadmap & Interactive Step Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT 5 COLS: Step Navigation List & Progress */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-amber-400" />
              <span>Physical Machine Setup Sequence</span>
            </span>
            <span className="text-[11px] text-slate-400">
              {activeGuide.steps.filter((s) => completedSteps[s.id]).length}/{activeGuide.steps.length} Verified
            </span>
          </div>

          <div className="space-y-2.5">
            {activeGuide.steps.map((step, idx) => {
              const isSelected = activeStepTab === idx;
              const isChecked = !!completedSteps[step.id];

              return (
                <div
                  key={step.id}
                  id={`setup-step-card-${step.id}`}
                  onClick={() => setActiveStepTab(idx)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-slate-900 border-amber-500/60 shadow-lg ring-1 ring-amber-500/20'
                      : isChecked
                      ? 'bg-slate-950/70 border-slate-800 opacity-80'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleStepCompleted(step.id);
                      }}
                      className="mt-0.5 text-slate-400 hover:text-emerald-400 transition-colors"
                      title="Mark step verified on machine"
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-600" />
                      )}
                    </button>

                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                            isSelected
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          STEP {step.stepNum}
                        </span>
                        <h4
                          className={`text-xs sm:text-sm font-bold ${
                            isChecked ? 'line-through text-slate-400' : 'text-slate-100'
                          }`}
                        >
                          {step.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                        {step.subtitle}
                      </p>
                    </div>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
                      isSelected ? 'text-amber-400 translate-x-1' : 'text-slate-600'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Quick Real-Life Controller Keypad Simulator Widget */}
          <div className="mt-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 shadow-inner">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
              <span className="font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Interactive Controller Console</span>
              </span>
              <span className="text-[10px] text-cyan-400 font-semibold">Live Testing</span>
            </div>

            {/* Controller specific mini-simulator */}
            {selectedMachine === 'Laser' && (
              <div className="space-y-3 text-xs">
                <div className="bg-slate-900 border border-cyan-500/30 rounded-lg p-2.5 font-mono text-[11px] text-cyan-300">
                  <div className="flex justify-between border-b border-slate-800 pb-1 mb-1">
                    <span>Ruida RDC6442G</span>
                    <span className="text-emerald-400 font-bold">ONLINE</span>
                  </div>
                  <div>Status: {laserKeypadState.statusText}</div>
                  <div className="flex justify-between text-slate-400 text-[10px] mt-1">
                    <span>X: 0.0mm | Y: 0.0mm</span>
                    <span>Power: 65% | Spd: 22mm/s</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() =>
                      setLaserKeypadState((prev) => ({
                        ...prev,
                        originSet: true,
                        statusText: 'Origin Saved at Current Head Coordinates (X0, Y0 locked).',
                      }))
                    }
                    className={`py-2 px-1 rounded-lg text-center font-bold text-xs border transition-all ${
                      laserKeypadState.originSet
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                    }`}
                  >
                    ORIGIN
                  </button>

                  <button
                    onClick={() =>
                      setLaserKeypadState((prev) => ({
                        ...prev,
                        framed: true,
                        statusText: 'Tracing Rectangular Bounding Box on Bed (Clearance OK).',
                      }))
                    }
                    className="py-2 px-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs text-center transition-all"
                  >
                    FRAME
                  </button>

                  <button
                    onClick={() =>
                      setLaserKeypadState((prev) => ({
                        ...prev,
                        pulsed: true,
                        statusText: 'Fired 0.1s Pulse at 15% (Beam spot verified on tape).',
                      }))
                    }
                    className="py-2 px-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold text-xs text-center transition-all"
                  >
                    PULSE
                  </button>
                </div>
              </div>
            )}

            {selectedMachine === 'CNC' && (
              <div className="space-y-3 text-xs">
                <div className="bg-slate-900 border border-blue-500/30 rounded-lg p-2.5 font-mono text-[11px] text-blue-300">
                  <div className="flex justify-between border-b border-slate-800 pb-1 mb-1">
                    <span>Mach3 / Candle GRBL DRO</span>
                    <span className="text-emerald-400 font-bold">G54 ACTIVE</span>
                  </div>
                  <div>Status: {cncDroState.statusText}</div>
                  <div className="grid grid-cols-3 text-center text-slate-300 text-[11px] font-bold mt-1.5 bg-slate-950 p-1 rounded">
                    <span>X: {cncDroState.xZero ? '0.000' : '142.50'}</span>
                    <span>Y: {cncDroState.yZero ? '0.000' : '88.20'}</span>
                    <span>Z: {cncDroState.zZero ? '0.000' : '15.00'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() =>
                      setCncDroState((prev) => ({
                        ...prev,
                        xZero: true,
                        yZero: true,
                        statusText: 'X0 and Y0 WCS G54 Coordinates Locked at Stock Corner.',
                      }))
                    }
                    className="py-2 px-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs text-center"
                  >
                    Zero X/Y
                  </button>

                  <button
                    onClick={() =>
                      setCncDroState((prev) => ({
                        ...prev,
                        zZero: true,
                        statusText: 'Z0 Top Surface Calibrated via Paper Drag Friction Test.',
                      }))
                    }
                    className="py-2 px-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs text-center"
                  >
                    Zero Z (Paper)
                  </button>

                  <button
                    onClick={() =>
                      setCncDroState((prev) => ({
                        ...prev,
                        spindleOn: !prev.spindleOn,
                        statusText: !prev.spindleOn
                          ? 'Spindle Spun up to 18,000 RPM (M03 CW Active).'
                          : 'Spindle Stopped (M05).',
                      }))
                    }
                    className={`py-2 px-1 rounded-lg font-bold text-xs text-center border transition-all ${
                      cncDroState.spindleOn
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {cncDroState.spindleOn ? 'M05 STOP' : 'M03 SPINDLE'}
                  </button>
                </div>
              </div>
            )}

            {selectedMachine === 'Vinyl' && (
              <div className="space-y-3 text-xs">
                <div className="bg-slate-900 border border-amber-500/30 rounded-lg p-2.5 font-mono text-[11px] text-amber-300">
                  <div className="flex justify-between border-b border-slate-800 pb-1 mb-1">
                    <span>SignMaster Plotter Driver</span>
                    <span className="text-emerald-400 font-bold">READY</span>
                  </div>
                  <div>Status: {vinylState.statusText}</div>
                  <div className="flex justify-between text-slate-400 text-[10px] mt-1">
                    <span>Force: 95g | Speed: 35cm/s</span>
                    <span>Offset: 0.25mm</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      setVinylState((prev) => ({
                        ...prev,
                        rollersAligned: true,
                        statusText: 'Pinch rollers locked strictly over textured grit drums.',
                      }))
                    }
                    className="py-2 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs text-center"
                  >
                    Lock Rollers
                  </button>
                  <button
                    onClick={() =>
                      setVinylState((prev) => ({
                        ...prev,
                        testCutDone: true,
                        statusText: 'Test Cut 10mm Box: Triangle intact, outer box weeds smoothly!',
                      }))
                    }
                    className="py-2 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs text-center"
                  >
                    Run Test Cut
                  </button>
                </div>
              </div>
            )}

            {selectedMachine === 'UV_DTF' && (
              <div className="space-y-3 text-xs">
                <div className="bg-slate-900 border border-purple-500/30 rounded-lg p-2.5 font-mono text-[11px] text-purple-300">
                  <div className="flex justify-between border-b border-slate-800 pb-1 mb-1">
                    <span>AcroRIP 10.x Control Engine</span>
                    <span className="text-emerald-400 font-bold">1440 DPI</span>
                  </div>
                  <div>Status: {dtfState.statusText}</div>
                  <div className="flex justify-between text-slate-400 text-[10px] mt-1">
                    <span>Choke: 2px Inward</span>
                    <span>Gap: 1.5mm Gauge</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      setDtfState((prev) => ({
                        ...prev,
                        whiteAgitated: true,
                        statusText: 'White ink circulation pump active for 2 mins.',
                      }))
                    }
                    className="py-2 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs text-center"
                  >
                    Agitate White
                  </button>
                  <button
                    onClick={() =>
                      setDtfState((prev) => ({
                        ...prev,
                        nozzleChecked: true,
                        statusText: 'Nozzle Check 100%: All 8 CMYK+White channels firing perfectly!',
                      }))
                    }
                    className="py-2 px-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 font-bold text-xs text-center"
                  >
                    Nozzle Check
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 7 COLS: Detailed In-Depth Step Procedure & Visual Cards */}
        <div className="lg:col-span-7 space-y-5">
          {(() => {
            const currentStep = activeGuide.steps[activeStepTab];
            const isStepDone = !!completedSteps[currentStep.id];

            return (
              <div
                id={`detailed-step-panel-${currentStep.id}`}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5"
              >
                {/* Step Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <span className="h-7 w-7 rounded-lg bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-md">
                      {currentStep.stepNum}
                    </span>
                    <div>
                      <h3 className="font-extrabold text-base sm:text-lg text-white">
                        {currentStep.title}
                      </h3>
                      <p className="text-xs text-slate-400">{currentStep.subtitle}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleStepCompleted(currentStep.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isStepDone
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200'
                    }`}
                  >
                    {isStepDone ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Step Verified on Machine</span>
                      </>
                    ) : (
                      <>
                        <Square className="w-3.5 h-3.5 text-slate-400" />
                        <span>Mark Done on Machine</span>
                      </>
                    )}
                  </button>
                </div>

                {/* 1. PHYSICAL ACTION (What to do with hands / wrenches / bed) */}
                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider">
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>Physical Workshop Action (हाथ से क्या करना है)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {currentStep.physicalAction}
                  </p>
                </div>

                {/* 2. CONTROLLER / SOFTWARE ACTION (What to press on screen) */}
                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-bold uppercase tracking-wider">
                    <FileCode className="w-3.5 h-3.5" />
                    <span>Controller & DSP Keypad Action (कंट्रोलर में क्या दबाना है)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-mono">
                    {currentStep.controllerAction}
                  </p>
                </div>

                {/* 3. VISUAL TOLERANCE / BENCHMARK */}
                <div className="bg-gradient-to-r from-slate-950 to-slate-900 border border-emerald-500/30 rounded-xl p-3.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                        Visual Physical Calibration Benchmark
                      </span>
                      <span className="font-bold text-emerald-300 text-xs">
                        {currentStep.visualTip}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold shrink-0">
                    Exact Spec
                  </span>
                </div>

                {/* 4. SAFETY & CRITICAL PITFALL WARNING */}
                <div className="bg-rose-950/30 border border-rose-500/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-rose-300">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-rose-200 uppercase tracking-wider block mb-0.5">
                      Critical Machine Safety Warning
                    </span>
                    <p className="text-rose-300/90 leading-relaxed">
                      {currentStep.safetyCritical}
                    </p>
                  </div>
                </div>

                {/* Step Forward / Backward Pagination */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <button
                    disabled={activeStepTab === 0}
                    onClick={() => setActiveStepTab((prev) => Math.max(0, prev - 1))}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 disabled:opacity-40 disabled:pointer-events-none text-slate-300 text-xs font-semibold"
                  >
                    ← Previous Step
                  </button>

                  <div className="text-xs text-slate-400 font-medium">
                    Step {activeStepTab + 1} of {activeGuide.steps.length}
                  </div>

                  <button
                    disabled={activeStepTab === activeGuide.steps.length - 1}
                    onClick={() => setActiveStepTab((prev) => Math.min(activeGuide.steps.length - 1, prev + 1))}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40 disabled:pointer-events-none text-xs font-bold flex items-center gap-1"
                  >
                    <span>Next Step</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* SECTION 3: ZEROING & CALIBRATION REFERENCE VAULT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Box 1: Zeroing & Coordinate Alignment */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-sm font-bold text-white uppercase tracking-wider">
            <Crosshair className="w-4 h-4 text-cyan-400" />
            <span>{activeGuide.zeroingGuide.title}</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 space-y-1">
              <span className="font-bold text-amber-400 block">X & Y Origin Alignment:</span>
              <p className="text-slate-300 leading-relaxed">{activeGuide.zeroingGuide.xYProcedure}</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 space-y-1">
              <span className="font-bold text-cyan-400 block">Z-Axis Focal / Surface Zeroing:</span>
              <p className="text-slate-300 leading-relaxed">{activeGuide.zeroingGuide.zProcedure}</p>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl flex items-start gap-2 text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Workshop Pro Secret:</strong> {activeGuide.zeroingGuide.proTip}
              </span>
            </div>
          </div>
        </div>

        {/* Box 2: Pre-Flight Dry Run & File Transfer */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-sm font-bold text-white uppercase tracking-wider">
            <FolderOpen className="w-4 h-4 text-emerald-400" />
            <span>{activeGuide.softwareTransfer.title}</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="text-slate-400 font-semibold mb-1">
              Transfer Protocol: <span className="text-white font-bold">{activeGuide.softwareTransfer.method}</span>
            </div>

            <ol className="space-y-1.5 text-slate-300 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              {activeGuide.softwareTransfer.stepByStep.map((s, sIdx) => (
                <li key={sIdx} className="leading-relaxed flex items-start gap-2">
                  <span className="text-emerald-400 font-bold shrink-0">{sIdx + 1}.</span>
                  <span>{s.substring(3)}</span>
                </li>
              ))}
            </ol>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Pre-Flight Test Cut:</span>
              <span className="text-emerald-400 font-bold">100% Recommended Before Full Batch</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
