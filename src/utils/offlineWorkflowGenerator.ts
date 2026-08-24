import { WorkflowPackage, MachineType, LanguageMode, MachineUsed } from '../types';
import { MATERIAL_PRESETS } from '../data/materialsDatabase';

export function generateLocalOfflineWorkflow(
  prompt: string,
  machines: MachineType[] = ['Laser'],
  material: string = 'Cast Acrylic 3.0mm',
  quantity: number = 20,
  dimensions: string = '100 x 100 mm',
  language: LanguageMode = 'hinglish'
): WorkflowPackage {
  const isHi = language === 'hi';
  const isHinglish = language === 'hinglish';
  const machinesList = machines.length > 0 ? machines : (['Laser'] as MachineType[]);

  // Find matching material preset for exact feeds/speeds
  const matchedPreset = MATERIAL_PRESETS.find(
    (m) =>
      m.name.toLowerCase().includes(material.toLowerCase()) ||
      material.toLowerCase().includes(m.name.toLowerCase())
  ) || MATERIAL_PRESETS[0];

  const steps = [];
  let stepIdx = 1;

  // Step 1: Pre-flight CAD/CAM Vector File Setup
  steps.push({
    stepNumber: stepIdx++,
    title: isHi
      ? 'वेक्टर फाइल चेकिंग एवं नेस्टिंग सेटअप'
      : isHinglish
      ? 'Vector CAD/CAM File Pre-Flight & Nesting'
      : 'Vector CAD/CAM File Setup & Dynamic Nesting',
    machine: 'Workstation',
    durationMinutes: 4,
    actions: [
      isHi
        ? `डिज़ाइन का स्केल ${dimensions} पर लॉक करें और सभी टेक्स्ट को आउटलाइन्स/पाथ में कन्वर्ट करें।`
        : isHinglish
        ? `Design scale ${dimensions} verify karein aur sabhi text ko Outlines/Curves me convert karein.`
        : `Lock dimensional scale to ${dimensions} and convert all fonts/text to outlines.`,
      isHi
        ? 'कट लाइन्स के लिए 0.001mm हेयरलाइन सेट करें और इनर होल्स पहले व आउटर बॉर्डर बाद में सेट करें।'
        : isHinglish
        ? 'Inner cutouts ko pehle aur outer cut boundary ko last priority order me arrange karein.'
        : 'Set inside-to-outside cutting priority hierarchy for optimal part rigidity.',
    ],
    proTips: isHi
      ? 'नेस्टिंग में 2.5mm का गैप रखने से शीट की अधिकतम बचत होती है।'
      : isHinglish
      ? 'Nesting gap 2.5mm rakhein taaki material wastage minimum ho.'
      : 'Maintain 2.5mm part-to-part nesting gap to achieve 85%+ sheet utilization.',
    safetyCheck: 'Always double-check bounding box before sending job to physical machine.',
  });

  // Step 2: Machine Setup for each machine
  machinesList.forEach((m) => {
    let speedParam = '';
    let powerParam = '';
    let tooling = '';

    if (m === 'Laser') {
      const s = matchedPreset.laserSettings;
      speedParam = s ? `${s.cutSpeedMmS} mm/s` : '22 mm/s';
      powerParam = s ? `${s.cutPowerPct}% Power (CO2 100W)` : '65% Power (CO2 100W)';
      tooling = 'Standard 2.0" Focal Lens, 35 PSI Air Assist, Honeycomb Bed';
    } else if (m === 'CNC') {
      const s = matchedPreset.cncSettings;
      speedParam = s ? `${s.feedrateMmMin} mm/min` : '1800 mm/min';
      powerParam = s ? `${s.spindleRpm} RPM` : '18,000 RPM';
      tooling = s?.recommendedBit || '1/8" (3.175mm) Single Flute Upcut Endmill';
    } else if (m === 'UV_DTF') {
      const s = matchedPreset.uvDtfSettings;
      speedParam = s ? `${s.passes}-Pass (${s.resolutionDpi})` : '8-Pass Bi-directional (720x1440 DPI)';
      powerParam = 'UV LED Lamp 85% Power, White Underbase 100%';
      tooling = 'Hoson / Epson I3200 Printhead, Vacuum Bed Active';
    } else {
      const s = matchedPreset.vinylSettings;
      speedParam = s ? `${s.speedCmS * 10} mm/s` : '300 mm/s';
      powerParam = s ? `${s.downforceGrams}g Force` : '110g Force';
      tooling = `${s?.bladeAngle || '45°'} Roland/Graphtec Carbide Blade (${s?.bladeOffsetMm || 0.25}mm Offset)`;
    }

    steps.push({
      stepNumber: stepIdx++,
      title: isHi
        ? `${m} मशीन सेटअप एवं पैरामीटर लॉकिंग`
        : isHinglish
        ? `${m} Machine Setup & Parameter Calibration`
        : `${m} Calibration & High-Speed Execution`,
      machine: m,
      durationMinutes: Math.max(6, Math.round(quantity * 0.5)),
      actions: [
        isHi
          ? `मशीन के पैरामीटर सेट करें: स्पीड: ${speedParam} | पावर/फीद: ${powerParam}`
          : isHinglish
          ? `Machine parameters lock karein: Speed ${speedParam} | Power/Feed ${powerParam}`
          : `Load recipe parameters: Speed ${speedParam} | Power/Feed ${powerParam}`,
        isHi
          ? `टूलिंग लोड करें: ${tooling} और वर्क ओरिजिन (X0, Y0, Z0) सेट करें।`
          : isHinglish
          ? `Tooling load karein: ${tooling} aur Work Origin (X0, Y0) zero karein.`
          : `Equip tooling: ${tooling} and set work coordinate zero (X0, Y0, Z0).`,
      ],
      proTips: isHi
        ? 'हमेशा पूरे बैच से पहले 1 पीस का टेस्ट स्वाच चलाएं।'
        : isHinglish
        ? 'Full batch cut karne se pehle 1 piece test swatch verify karein.'
        : 'Run a 1-unit test swatch to confirm kerf compensation and surface finish.',
      safetyCheck: 'Ensure machine safety interlocks, dust extraction, and air assist are active.',
    });
  });

  // Step 3: Post Processing
  steps.push({
    stepNumber: stepIdx++,
    title: isHi
      ? 'फिनिशिंग, डी-मास्किंग एवं क्वालिटी चेक'
      : isHinglish
      ? 'Weeding / De-masking & Dimensional Inspection'
      : 'Post-Processing, Weeding & Final QC Inspection',
    machine: 'Workstation',
    durationMinutes: 5,
    actions: [
      isHi
        ? 'पार्ट्स को बेड से निकालें, सुरक्षात्मक फिल्म हटाएं और एज फिनिश चेक करें।'
        : isHinglish
        ? 'Parts ko bed se gently nikalein, masking tape peel karein aur edges check karein.'
        : 'Extract finished batch from bed, peel protective mask, and wipe clean.',
      isHi
        ? 'डिजिटल कैलिपर से मोटाई और डायमेंशन चेक करें।'
        : isHinglish
        ? 'Digital caliper se dimensional tolerance (±0.1mm) verify karein.'
        : 'Perform spot-check inspection with digital caliper (±0.1mm tolerance).',
    ],
    proTips: isHinglish
      ? '99% IPA (Isopropyl Alcohol) se acrylic aur printed parts ko 5 second me clean karein.'
      : 'Wipe with 99% Isopropyl Alcohol for instant residue and fingerprint removal.',
    safetyCheck: 'Wear nitrile gloves when handling freshly printed or treated substrates.',
  });

  const estimatedMin = Math.round(quantity * 0.6) + 10;
  const estimatedHours = Math.round((quantity * 2.5) / 10) / 10;

  const machinesUsed: MachineUsed[] = machinesList.map((m) => {
    let name = '';
    let op = '';
    let keySettings = [];

    if (m === 'Laser') {
      name = 'CO2 / Fiber Laser Cutter';
      op = 'Vector Perimeter Cut & Surface Raster';
      keySettings = [
        { parameter: 'Speed', value: matchedPreset.laserSettings ? `${matchedPreset.laserSettings.cutSpeedMmS}` : '22', unit: 'mm/s' },
        { parameter: 'Power', value: matchedPreset.laserSettings ? `${matchedPreset.laserSettings.cutPowerPct}` : '65', unit: '%' },
        { parameter: 'Air Assist', value: matchedPreset.laserSettings?.airAssist || 'High (35-45 PSI)' },
      ];
    } else if (m === 'CNC') {
      name = 'CNC Router 3018 / Industrial Spindle';
      op = '2.5D Profiling & Pocket Clearing';
      keySettings = [
        { parameter: 'Feedrate', value: matchedPreset.cncSettings ? `${matchedPreset.cncSettings.feedrateMmMin}` : '1800', unit: 'mm/min' },
        { parameter: 'Spindle RPM', value: matchedPreset.cncSettings ? `${matchedPreset.cncSettings.spindleRpm}` : '18000', unit: 'RPM' },
        { parameter: 'Pass Depth', value: matchedPreset.cncSettings ? `${matchedPreset.cncSettings.stepdownMm}` : '1.5', unit: 'mm' },
      ];
    } else if (m === 'UV_DTF') {
      name = 'UV Flatbed / DTF Film Printer';
      op = 'White Ink Base + CMYK + Gloss Varnish';
      keySettings = [
        { parameter: 'Resolution', value: matchedPreset.uvDtfSettings?.resolutionDpi || '1440 x 1440 DPI' },
        { parameter: 'Passes', value: matchedPreset.uvDtfSettings ? `${matchedPreset.uvDtfSettings.passes}` : '8', unit: 'Pass' },
      ];
    } else {
      name = 'Vinyl Sign & Plotter Cutter';
      op = 'Contour Precision Kiss-Cut';
      keySettings = [
        { parameter: 'Speed', value: matchedPreset.vinylSettings ? `${matchedPreset.vinylSettings.speedCmS * 10}` : '300', unit: 'mm/s' },
        { parameter: 'Force', value: matchedPreset.vinylSettings ? `${matchedPreset.vinylSettings.downforceGrams}` : '110', unit: 'g' },
      ];
    }

    return {
      machineType: m,
      machineName: name,
      operation: op,
      keySettings,
    };
  });

  return {
    id: `offline_wf_${Date.now()}`,
    orderRef: `FF-OFFLINE-${Math.floor(100000 + Math.random() * 900000)}`,
    jobTitle: `${quantity}x Batch: ${prompt.slice(0, 45) || material}`,
    material,
    estimatedTraditionalTime: `${estimatedHours} to ${estimatedHours + 2} Hours (Manual Setup)`,
    estimatedAutomatedTime: `${estimatedMin} - ${estimatedMin + 10} Mins (Automated FabFlow)`,
    difficulty: 'Intermediate',
    summary: isHi
      ? `ऑफ़लाइन मोड में ${quantity} यूनिट्स के लिए पूरी निर्माण योजना तैयार है। इसमें सभी स्पीड, पावर, टूलिंग और नेस्टिंग पैरामीटर शामिल हैं।`
      : isHinglish
      ? `Offline Mode me aapke ${quantity} units ke liye optimized parameter recipe aur workflow ready hai. Bina internet ke bhi machine parameter aur gcode load kar sakte hain.`
      : `High-precision offline fabrication workflow generated for ${quantity} units on ${material}. Fully executable without internet connection.`,
    machinesUsed,
    workflowSteps: steps,
    filePrepChecklist: [
      { category: 'Vector Scale', checkItem: `Dimensions locked to ${dimensions}`, recommendedSpec: 'Exact 1:1 Scale' },
      { category: 'Cut Path', checkItem: 'Hairline Vector Stroke (0.001mm)', recommendedSpec: 'RGB Red #FF0000' },
      { category: 'Engrave / Raster', checkItem: 'Raster DPI Resolution', recommendedSpec: '300 - 600 DPI 1-bit' },
      { category: 'White Ink Underbase', checkItem: 'Choke Inset Margin', recommendedSpec: '1.5 Pixel Inset' },
      { category: 'Nesting Margin', checkItem: 'Part-to-Part Spacing', recommendedSpec: '2.5 mm Spacing' },
    ],
    batchOptimization: {
      recommendedSheetSize: '1200 x 600 mm (Standard Stock)',
      piecesPerSheet: Math.max(12, Math.min(60, quantity)),
      sheetsNeeded: Math.ceil(quantity / Math.max(12, Math.min(60, quantity))),
      materialUtilizationPct: 89.2,
      estimatedMaterialCost: `₹${quantity * 18} - ₹${quantity * 32}`,
      recommendedSpacingMm: 2.5,
    },
    sampleGcodeOrConfig: `; === FABFLOW OFFLINE EMBEDDED G-CODE ===
G21 ; Metric millimeters
G90 ; Absolute coordinates
G54 ; Work Coordinate System
M03 S18000 ; Spindle / Laser Head ON
G00 Z5.000 F2000 ; Rapid safe clearance
G00 X0.000 Y0.000 ; Move to X0 Y0
; --- BATCH PROCESSED CUT ---
G01 Z-1.500 F500
G01 X${Math.min(100, parseInt(dimensions) || 50)} Y0.000 F1800
G01 X${Math.min(100, parseInt(dimensions) || 50)} Y${Math.min(100, parseInt(dimensions) || 50)}
G01 X0.000 Y${Math.min(100, parseInt(dimensions) || 50)}
G01 X0.000 Y0.000
G00 Z10.000 ; Retract
M05 ; Spindle/Laser OFF
M30 ; End of program`,
    potentialPitfallsAndFixes: [
      {
        pitfall: isHinglish ? 'Laser cut me edge par soot/smoke burn aana' : 'Soot or charred edge on laser cut',
        immediateFix: isHinglish ? 'Air assist 35-40 PSI on karein aur speed 20% badha kar 2 passes karein.' : 'Increase air assist pressure and use 2 faster cutting passes.',
      },
      {
        pitfall: isHinglish ? 'CNC endmill cut karte waqt vibration ya chatter hona' : 'CNC endmill chatter and surface deflection',
        immediateFix: isHinglish ? 'Pass depth 1.5mm par limit karein aur helical ramp entry use karein.' : 'Reduce depth per pass to 1.5mm and use helical ramping.',
      },
    ],
  };
}
