import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Server-side Gemini Client
let genAI: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAI;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Workflow Generation Endpoint
app.post("/api/gemini/generate-workflow", async (req, res) => {
  try {
    const {
      prompt,
      machines = [],
      material = "Plywood 3mm",
      quantity = 10,
      dimensions = "100x100mm",
      language = "hinglish", // 'en' | 'hi' | 'hinglish'
    } = req.body;

    const ai = getGeminiClient();

    if (!ai) {
      // Return structured fallback response if no API key is available
      return res.json({
        fallback: true,
        data: generateOfflineWorkflow(prompt, machines, material, quantity, dimensions, language),
      });
    }

    const systemInstruction = `You are a master digital fabrication engineer & shop automation specialist for:
1. CNC Routers / Mini CNC (3018, Shapeoko, Avid, Lead, Industrial)
2. Laser Cutters & Engravers (CO2, Diode, Fiber Laser)
3. Vinyl Cutters & Plotters (Roland, Graphtec, Silhouette, Cricut, Summa)
4. UV Flatbed & DTF (Direct to Film) Printers (Epson i3200/XP600 DTF, UV Flatbed)

The user wants to complete a job that normally takes 1 day, automated into a streamlined 5-minute file-prep & machine execution workflow.
Language mode: ${language === 'hi' ? 'Pure Hindi (Devanagari)' : language === 'hinglish' ? 'Hinglish (Hindi + English Romanized mixed, very clear for Indian/global workshop technicians)' : 'English'}.

Output MUST strictly follow the JSON schema provided. Give precise, realistic engineering numbers for speeds, feeds, power %, RPM, DPI, blade depth, nozzle temp, bake temp, choking, and nesting.`;

    const userPrompt = `Job Request: "${prompt}"
Selected Machines: ${JSON.stringify(machines)}
Primary Material: ${material}
Batch Quantity: ${quantity} units
Item Dimensions: ${dimensions}

Generate a comprehensive 5-Minute Production Workflow & Machine Parameter Package.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            jobTitle: { type: Type.STRING, description: "Descriptive name of the job" },
            estimatedTraditionalTime: { type: Type.STRING, description: "e.g. 6 to 8 Hours (Manual)" },
            estimatedAutomatedTime: { type: Type.STRING, description: "e.g. 25-35 Minutes (Batched)" },
            difficulty: { type: Type.STRING, description: "Beginner / Intermediate / Advanced" },
            summary: { type: Type.STRING, description: "Overview of the automated production strategy" },
            machinesUsed: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  machineType: { type: Type.STRING, description: "CNC | Laser | Vinyl | UV_DTF" },
                  machineName: { type: Type.STRING, description: "e.g. 80W CO2 Laser or 3018 Mini CNC" },
                  operation: { type: Type.STRING, description: "e.g. Vector Cut & Engrave, or 2D Contour & Pocket" },
                  keySettings: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        parameter: { type: Type.STRING, description: "e.g. Cutting Speed, Spindle RPM, Laser Power, Blade Force, White Choke" },
                        value: { type: Type.STRING, description: "e.g. 25 mm/s, 16000 RPM, 65%, 110g, 2px" },
                        unit: { type: Type.STRING },
                        note: { type: Type.STRING, description: "Crucial operator note" },
                      },
                      required: ["parameter", "value"],
                    },
                  },
                },
                required: ["machineType", "machineName", "operation", "keySettings"],
              },
            },
            workflowSteps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  machine: { type: Type.STRING },
                  durationMinutes: { type: Type.NUMBER },
                  actions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  proTips: { type: Type.STRING },
                  safetyCheck: { type: Type.STRING },
                },
                required: ["stepNumber", "title", "actions"],
              },
            },
            filePrepChecklist: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING, description: "Vectors / Raster / Color Layers / Scale / Bleed" },
                  checkItem: { type: Type.STRING },
                  recommendedSpec: { type: Type.STRING },
                },
                required: ["category", "checkItem", "recommendedSpec"],
              },
            },
            batchOptimization: {
              type: Type.OBJECT,
              properties: {
                recommendedSheetSize: { type: Type.STRING },
                piecesPerSheet: { type: Type.INTEGER },
                sheetsNeeded: { type: Type.INTEGER },
                materialUtilizationPct: { type: Type.NUMBER },
                estimatedMaterialCost: { type: Type.STRING },
                recommendedSpacingMm: { type: Type.NUMBER },
              },
              required: ["recommendedSheetSize", "piecesPerSheet", "materialUtilizationPct"],
            },
            sampleGcodeOrConfig: {
              type: Type.STRING,
              description: "Snippet of G-code header/footer or RIP/Vector cut layer configuration instructions",
            },
            potentialPitfallsAndFixes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  pitfall: { type: Type.STRING },
                  immediateFix: { type: Type.STRING },
                },
                required: ["pitfall", "immediateFix"],
              },
            },
          },
          required: [
            "jobTitle",
            "estimatedTraditionalTime",
            "estimatedAutomatedTime",
            "summary",
            "machinesUsed",
            "workflowSteps",
            "filePrepChecklist",
            "batchOptimization",
            "potentialPitfallsAndFixes",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("AI workflow error:", error);
    // Return robust offline workflow if generation fails
    const offlineData = generateOfflineWorkflow(
      req.body.prompt || "Fabrication Project",
      req.body.machines || ["Laser", "CNC"],
      req.body.material || "Plywood 3mm",
      req.body.quantity || 10,
      req.body.dimensions || "100x100mm",
      req.body.language || "hinglish"
    );
    res.json({ success: true, data: offlineData, fallback: true, error: error.message });
  }
});

// AI Troubleshooting & Diagnostics Endpoint
app.post("/api/gemini/troubleshoot", async (req, res) => {
  try {
    const { machine, issue, material, currentSettings } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        success: true,
        data: getOfflineDiagnostic(machine, issue, material),
      });
    }

    const prompt = `Machine: ${machine}
Issue / Defect: ${issue}
Material: ${material}
Current Parameters: ${JSON.stringify(currentSettings)}

Diagnose the exact root cause and provide instant 1-step corrective parameter changes to fix this issue immediately.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert machine maintenance and cut/print diagnostics engineer. Give actionable, precise parameter adjustments (e.g. increase air assist, lower feedrate by 15%, adjust blade offset by 0.05mm, increase DTF bake temp by 10C). Respond in clean JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rootCause: { type: Type.STRING },
            immediateFixes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  parameter: { type: Type.STRING },
                  currentValue: { type: Type.STRING },
                  recommendedValue: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ["parameter", "recommendedValue", "reason"],
              },
            },
            preventativeAction: { type: Type.STRING },
            testProcedure: { type: Type.STRING },
          },
          required: ["rootCause", "immediateFixes", "preventativeAction", "testProcedure"],
        },
      },
    });

    res.json({ success: true, data: JSON.parse(response.text || "{}") });
  } catch (error: any) {
    res.json({
      success: true,
      data: getOfflineDiagnostic(req.body.machine, req.body.issue, req.body.material),
    });
  }
});

// Offline rule-based intelligence engine
function generateOfflineWorkflow(
  prompt: string,
  machines: string[],
  material: string,
  quantity: number,
  dimensions: string,
  language: string
) {
  const isHi = language === "hi";
  const isHinglish = language === "hinglish";

  const isCNC = machines.includes("CNC") || /cnc|router|carve|milling/i.test(prompt);
  const isLaser = machines.includes("Laser") || /laser|engrav|cut acrylic|plywood cut/i.test(prompt);
  const isVinyl = machines.includes("Vinyl") || /vinyl|plotter|decal|sticker|tshirt vinyl|htv/i.test(prompt);
  const isUV = machines.includes("UV_DTF") || /uv|dtf|print|t-shirt print|tumbler/i.test(prompt);

  const machinesList: any[] = [];
  const steps: any[] = [];

  if (isLaser || (!isCNC && !isVinyl && !isUV)) {
    machinesList.push({
      machineType: "Laser",
      machineName: "CO2 Laser (80W-100W) / High-Power Diode",
      operation: "Vector Cut (0.001in hairline) & High-Speed Raster Engrave",
      keySettings: [
        { parameter: "Vector Cut Speed", value: "18 - 25", unit: "mm/s", note: "Clean through cut without charred edge" },
        { parameter: "Laser Cutting Power", value: "65 - 75", unit: "%", note: "Keep 15% headroom for tube life" },
        { parameter: "Raster Engrave Speed", value: "350 - 450", unit: "mm/s", note: "Bi-directional scanning" },
        { parameter: "Air Assist", value: "High (35-45 PSI)", unit: "PSI", note: "Blows smoke away, stops flame scorch" },
        { parameter: "Focal Lens Z-Height", value: "50.8mm (2.0 in) Focus", unit: "mm", note: "Use step spacer block" },
      ],
    });
  }

  if (isCNC) {
    machinesList.push({
      machineType: "CNC",
      machineName: "CNC Router / Mini 3018 / Avid CNC",
      operation: "2D Profile Contour with Tabs & Adaptive Pocket Clearance",
      keySettings: [
        { parameter: "Spindle Speed (RPM)", value: "16,000 - 18,000", unit: "RPM", note: "Matches chip load for material" },
        { parameter: "Feedrate (XY)", value: "1200 - 1800", unit: "mm/min", note: "Smooth cut without burning bit" },
        { parameter: "Plunge Rate (Z)", value: "350 - 500", unit: "mm/min", note: "Ramped helical entry" },
        { parameter: "Stepdown (Pass Depth)", value: "1.5 - 2.5", unit: "mm/pass", note: "Multi-pass for rigid clean cut" },
        { parameter: "Endmill Bit", value: "3.175mm (1/8\") Single/2-Flute Downcut", unit: "Bit", note: "Downcut leaves perfect top surface" },
        { parameter: "Holding Tabs", value: "4 Tabs (3mm width x 1.5mm height)", unit: "Tabs", note: "Prevents part flying off" },
      ],
    });
  }

  if (isVinyl) {
    machinesList.push({
      machineType: "Vinyl",
      machineName: "Vinyl Plotter / Cutter (Roland / Graphtec / Cameo)",
      operation: "Precision Vector Contour & Auto Weeding Frame",
      keySettings: [
        { parameter: "Blade Angle", value: "45° Standard (60° for thick/reflective)", unit: "Deg", note: "Clean corners" },
        { parameter: "Cutting Force / Pressure", value: "90 - 120", unit: "grams", note: "Cuts vinyl without piercing backing liner" },
        { parameter: "Cutting Speed", value: "20 - 30", unit: "cm/s", note: "Slow down for intricate fonts" },
        { parameter: "Blade Offset", value: "0.25", unit: "mm", note: "Ensures square sharp corners close completely" },
        { parameter: "Weeding Border Margin", value: "3.0", unit: "mm", note: "Surrounding box for 10x faster weeding" },
      ],
    });
  }

  if (isUV) {
    machinesList.push({
      machineType: "UV_DTF",
      machineName: "UV Flatbed / DTF Roll-to-Roll Printer",
      operation: "CMYK + White Underbase (Spot Choke) + Varnish Gloss Pass",
      keySettings: [
        { parameter: "Print Resolution", value: "1440 x 1440", unit: "DPI", note: "Photo-crisp micro text" },
        { parameter: "White Underbase Choke", value: "2", unit: "Pixels (Shrink)", note: "Prevents white ink halo around edges" },
        { parameter: "DTF Shaker / Oven Temp", value: "125 - 130", unit: "°C (90s)", note: "Orange-peel melt texture without burning" },
        { parameter: "Heat Press Transfer", value: "155°C for 15s (Medium-Firm)", unit: "°C / s", note: "Cold peel film then 5s final fix press" },
        { parameter: "Head Clearance (UV)", value: "1.5 - 2.0", unit: "mm", note: "Avoids strike while keeping drop focus" },
      ],
    });
  }

  let stepIdx = 1;
  steps.push({
    stepNumber: stepIdx++,
    title: isHinglish ? "Batch File Setup & Vector Cleanup" : "Vector Pre-Flight & Nesting Preparation",
    machine: "Software / RIP / CAM",
    durationMinutes: 4,
    actions: [
      isHinglish ? "Artwork ko 1:1 real scale par import karein aur hairline (0.001mm) strokes set karein." : "Import artwork at true 1:1 scale and assign strict hairline cut strokes.",
      isHinglish ? "Colors separate karein: RED = Cut lines, BLACK = Engrave/Raster, BLUE = Scoring/Crease." : "Layer separation: Red (#FF0000) for Outer Cut, Black for Engrave, Blue for Marking.",
      isHinglish ? "Batch Nesting generator se 50mm spacing optimize karein taaki material waste < 8% ho jaye." : "Run automated 2D bounding nesting with 2.5mm inter-part spacing.",
    ],
    proTips: isHinglish ? "Always convert fonts to Outlines/Curves (Ctrl+Shift+O) taaki font missing error na aaye." : "Convert all type to curves to eliminate missing font errors in CAM.",
    safetyCheck: "Ensure zero overlapping double-lines (causes double cutting and burn marks).",
  });

  steps.push({
    stepNumber: stepIdx++,
    title: isHinglish ? "Material Clamping & Machine Zeroing (WCS)" : "Workpiece Setup & Zero Positioning",
    machine: machinesList[0]?.machineType || "Fabrication Bed",
    durationMinutes: 3,
    actions: [
      isHinglish ? "Bed par material securely clamp karein (Double-sided tape ya hold-down clamps)." : "Mount sheet to honeycomb bed or spoilboard with secure perimeter clamps.",
      isHinglish ? "Origin (X0, Y0, Z0) set karein aur Red-Dot / Test Frame run karke boundary check karein." : "Set Work Coordinate System (WCS G54) and perform a dry bounding frame test.",
    ],
    proTips: isHinglish ? "Laser me Focal Spacer Block se exact focal height calibrate karein." : "Calibrate focus lens using stepped focus gauge block.",
    safetyCheck: "Inspect clear gantry travel path to prevent head collisions.",
  });

  steps.push({
    stepNumber: stepIdx++,
    title: isHinglish ? "High-Speed Batch Machine Run" : "Automated High-Speed Production Run",
    machine: machinesList[0]?.machineName || "Primary Machine",
    durationMinutes: 18,
    actions: [
      isHinglish ? "First Engraving/Raster pass execute karein, uske baad inner cutouts, aur last me outer border cut." : "Execute inside-to-outside cutting order (Raster Engrave -> Inner Holes -> Outer Perimeter).",
      isHinglish ? "Air Assist on rakhein taaki edges crisp aur clear niklein." : "Maintain continuous positive air assist to prevent edge scorching and flash ignition.",
    ],
    proTips: isHinglish ? "Pehle 1 piece ka test matrix cut run karein before 100-piece bulk batch." : "Run a 1-unit test badge to lock in perfect kerf and speed.",
    safetyCheck: "Never leave running laser or CNC router unattended.",
  });

  steps.push({
    stepNumber: stepIdx++,
    title: isHinglish ? "Fast Weeding / Finishing & Quality Check" : "Post-Processing & Inspection",
    machine: "Workstation",
    durationMinutes: 5,
    actions: [
      isHinglish ? "Parts ko bed se gently release karein aur protective masking film peel karein." : "Remove parts from vacuum/clamped bed and peel protective transfer film.",
      isHinglish ? "Edge smoothness aur dimensional tolerance (±0.1mm) vernier caliper se check karein." : "Verify critical dimensions and edge finish with digital caliper.",
    ],
    proTips: isHinglish ? "IPA (Isopropyl alcohol) se acrylic edges ko 5 second me clean karein." : "Use 99% IPA wipe for instant acrylic dust and fingerprint removal.",
    safetyCheck: "Wear nitrile gloves when handling freshly UV-printed or chemical treated substrates.",
  });

  return {
    jobTitle: `${quantity}x Batch Production: ${prompt.slice(0, 40) || material}`,
    estimatedTraditionalTime: "4 to 6 Hours (Manual trial & error)",
    estimatedAutomatedTime: "25 - 35 Minutes (Batch Automated)",
    difficulty: "Intermediate",
    summary: isHinglish
      ? `Aapke ${quantity} units ke job ke liye automated parameter recipe aur nesting ready hai. File prep se lekar machine zeroing aur final cut tak pura workflow 5-step checklist me bataya gaya hai.`
      : `High-efficiency automated fabrication workflow prepared for ${quantity} units with optimized nesting, feeds, speeds, and file checks.`,
    machinesUsed: machinesList,
    workflowSteps: steps,
    filePrepChecklist: [
      { category: "Vector Quality", checkItem: "Convert all Text to Outlines/Paths", recommendedSpec: "Curves / Paths only" },
      { category: "Cut Lines", checkItem: "Outer Cut Stroke Thickness", recommendedSpec: "0.001 mm (Hairline Red #FF0000)" },
      { category: "Engrave / Print", checkItem: "Raster Image Resolution", recommendedSpec: "300 - 600 DPI 1-bit or Grayscale" },
      { category: "White Underbase", checkItem: "UV/DTF Choke Inset", recommendedSpec: "1.5 - 2.0 Pixels Inward Choke" },
      { category: "Nesting Gap", checkItem: "Part-to-Part Spacing Margin", recommendedSpec: "2.5 mm for Laser / 4.0 mm for CNC" },
    ],
    batchOptimization: {
      recommendedSheetSize: "1200 x 600 mm (Standard Sheet)",
      piecesPerSheet: Math.max(12, Math.min(60, quantity)),
      sheetsNeeded: Math.ceil(quantity / Math.max(12, Math.min(60, quantity))),
      materialUtilizationPct: 88.5,
      estimatedMaterialCost: "₹450 - ₹850 ($6 - $11)",
      recommendedSpacingMm: 3.0,
    },
    sampleGcodeOrConfig: `; === AUTOMATED PRODUCTION G-CODE HEADER ===
G21 ; Metric system mm
G90 ; Absolute positioning
G54 ; Work coordinate system
M03 S18000 ; Spindle ON at 18,000 RPM
G00 Z10.000 F2000 ; Safe retract height
G00 X0.000 Y0.000 ; Move to work origin
; --- BEGIN BATCH CUT ---
G01 Z-1.500 F450 ; First pass plunge
G01 X50.000 Y0.000 F1500
G01 X50.000 Y50.000
G01 X0.000 Y50.000
G01 X0.000 Y0.000
G00 Z10.000 ; Retract
M05 ; Spindle OFF
M30 ; Program End`,
    potentialPitfallsAndFixes: [
      {
        pitfall: isHinglish ? "Laser cut me edge par black soot ya charring aana" : "Charred edges on wood or acrylic laser cuts",
        immediateFix: isHinglish ? "Air assist pressure 40 PSI karein aur Speed 20% badha kar 2 fast passes run karein." : "Increase air assist to 40 PSI, increase speed by 20% and run 2 lighter passes.",
      },
      {
        pitfall: isHinglish ? "CNC router bit cut karte waqt vibrate ya tut jana" : "CNC endmill vibration, chatter or tool breakage",
        immediateFix: isHinglish ? "Pass depth ko 1.5mm par limit karein aur feedrate ramp helical entry set karein." : "Reduce depth of cut per pass and use ramped helical plunge instead of direct vertical plunge.",
      },
      {
        pitfall: isHinglish ? "Vinyl weeding karte waqt chhote letters lift hona" : "Vinyl lifting or tearing during weed stage",
        immediateFix: isHinglish ? "Blade offset 0.25mm check karein, speed 15 cm/s karein aur weeding frame add karein." : "Adjust blade offset to 0.25mm, replace dull blade, and lower speed on small characters.",
      },
      {
        pitfall: isHinglish ? "DTF print wash ke baad peel ho jana" : "DTF transfer peeling after washing",
        immediateFix: isHinglish ? "Shaker oven me powder ko 130°C par 90 sec bake karein jab tak shiny orange peel texture na ban jaye." : "Ensure TPU powder melts to an even glassy orange-peel finish at 130°C for 90s.",
      },
    ],
  };
}

function getOfflineDiagnostic(machine: string, issue: string, material: string) {
  return {
    rootCause: `Mismatch between speed, power/feedrate, and tool geometry for ${material || "current substrate"}.`,
    immediateFixes: [
      {
        parameter: machine === "Laser" ? "Air Assist & Speed" : machine === "CNC" ? "Feedrate & Pass Depth" : "Downforce & Offset",
        currentValue: "Sub-optimal",
        recommendedValue: machine === "Laser" ? "+25% Speed, High Air Assist" : machine === "CNC" ? "1500 mm/min, 1.5mm Depth/Pass" : "110g Force, 0.25mm Offset",
        reason: "Eliminates heat buildup and material deflection during cutting.",
      },
    ],
    preventativeAction: "Run a 20x20mm test calibration swatch before running the full production batch.",
    testProcedure: "Cut a 3-step test power/speed grid on scrap piece of identical material thickness.",
  };
}

// Vite middleware & Static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FabFlow Automation Server running on http://localhost:${PORT}`);
  });
}

startServer();
