export type MachineType = 'CNC' | 'Laser' | 'Vinyl' | 'UV_DTF';

export type LanguageMode = 'hinglish' | 'hi' | 'en';

export interface KeySetting {
  parameter: string;
  value: string;
  unit?: string;
  note?: string;
}

export interface MachineUsed {
  machineType: MachineType;
  machineName: string;
  operation: string;
  keySettings: KeySetting[];
}

export interface WorkflowStep {
  stepNumber: number;
  title: string;
  machine: string;
  durationMinutes: number;
  actions: string[];
  proTips?: string;
  safetyCheck?: string;
  completed?: boolean;
}

export interface FilePrepChecklistItem {
  category: string;
  checkItem: string;
  recommendedSpec: string;
  checked?: boolean;
}

export interface BatchOptimization {
  recommendedSheetSize: string;
  piecesPerSheet: number;
  sheetsNeeded: number;
  materialUtilizationPct: number;
  estimatedMaterialCost: string;
  recommendedSpacingMm: number;
}

export interface PitfallFix {
  pitfall: string;
  immediateFix: string;
}

export interface WorkflowPackage {
  id?: string;
  orderRef?: string;
  jobTitle: string;
  material?: string;
  machineType?: string;
  createdAt?: string;
  updatedAt?: string;
  savedOfflineAt?: string;
  estimatedTraditionalTime: string;
  estimatedAutomatedTime: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | string;
  summary: string;
  machinesUsed: MachineUsed[];
  workflowSteps: WorkflowStep[];
  filePrepChecklist: FilePrepChecklistItem[];
  batchOptimization: BatchOptimization;
  sampleGcodeOrConfig?: string;
  potentialPitfallsAndFixes: PitfallFix[];
}

export interface MaterialPricingInfo {
  defaultPricingModel: 'per_sheet' | 'per_sqft' | 'per_linear_meter' | 'per_piece';
  defaultUnitPrice: number;
  unitLabel: string;
  currency?: string;
  standardStockDims?: {
    widthMm: number;
    heightMm: number;
  };
  consumablesCostPerUnit?: number;
}

export interface MaterialPreset {
  id: string;
  name: string;
  category: string;
  thicknessMm?: number;
  densityGPerCm3?: number; // Material density in g/cm³ (e.g. 1.19 for Acrylic, 2.70 for Aluminum, 8.53 for Brass, 0.68 for Birch Plywood, 0.75 for MDF)
  compatibleMachines: MachineType[];
  pricing?: MaterialPricingInfo;
  laserSettings?: {
    cutSpeedMmS: number;
    cutPowerPct: number;
    engraveSpeedMmS: number;
    engravePowerPct: number;
    airAssist: 'Off' | 'Low' | 'High (35-45 PSI)';
    passes: number;
    kerfOffsetMm: number;
    focalHeightMm: number;
  };
  cncSettings?: {
    spindleRpm: number;
    feedrateMmMin: number;
    plungeRateMmMin: number;
    stepdownMm: number;
    recommendedBit: string;
    stepoverPct: number;
    cooling: 'None' | 'Air Blast' | 'Mist Coolant';
  };
  vinylSettings?: {
    bladeAngle: '30°' | '45°' | '60°';
    downforceGrams: number;
    speedCmS: number;
    bladeOffsetMm: number;
    heatPressTempC?: number;
    heatPressTimeSec?: number;
    peelType?: 'Warm' | 'Cold' | 'Hot';
  };
  uvDtfSettings?: {
    resolutionDpi: string;
    passes: number;
    whiteUnderbaseChokePx: number;
    varnishPass: boolean;
    dtfBakeTempC?: number;
    dtfBakeTimeSec?: number;
    heatPressTempC?: number;
    heatPressTimeSec?: number;
  };
}

export interface DiagnosticIssue {
  id: string;
  machine: MachineType;
  title: string;
  titleHi: string;
  symptom: string;
  likelyCauses: string[];
  quickFixes: string[];
  recommendedParameters: {
    param: string;
    val: string;
  }[];
}

export interface InventoryItem {
  id: string;
  materialName: string;
  category: 'Cast Acrylic' | 'Wood & MDF' | 'Vinyl & Film' | 'Metal & Composites' | 'Printing Blanks' | 'Consumables & Tooling' | string;
  currentStock: number;
  unit: 'Sheets' | 'Sq. Ft.' | 'Meters' | 'Pieces' | 'Rolls' | 'Bottles' | 'Bits';
  minThreshold: number;
  unitCost: number;
  currency: string;
  supplier: string;
  locationBin: string;
  lastRestockedDate: string;
  notes?: string;
  dimensions?: string;
}

export interface MachineMaintenanceTask {
  id: string;
  machineId: string;
  title: string;
  titleHi: string;
  category: 'Optics & Laser' | 'Lubrication & Rails' | 'Cooling & Chiller' | 'Pneumatics & Air' | 'Electrical & Spindle' | 'Printhead & Ink' | 'Mechanical & Belts' | 'Safety & Filters' | string;
  intervalHours: number;
  lastPerformedHours: number;
  lastPerformedDate: string;
  description: string;
  descriptionHi: string;
  steps: string[];
  safetyWarning: string;
  requiredTools: string[];
  sparePartNeeded?: string;
  urgencyLevel: 'routine' | 'important' | 'critical';
  estimatedDurationMins: number;
}

export interface MachineFleetItem {
  id: string;
  name: string;
  model: string;
  serialNumber: string;
  machineType: MachineType;
  installationDate: string;
  cumulativeHours: number;
  location: string;
  powerRating?: string;
  bedSize?: string;
  status: 'operational' | 'maintenance_due' | 'critical_overdue' | 'in_service';
  recent24hHours?: number;
  ambientTempC?: number;
  tasks: MachineMaintenanceTask[];
}

export interface MaintenanceLogEntry {
  id: string;
  machineId: string;
  machineName: string;
  machineType: MachineType;
  taskId: string;
  taskTitle: string;
  performedAtHours: number;
  performedDate: string;
  performedBy: string;
  notes: string;
  partsReplaced?: string;
  downtimeMinutes: number;
  costSpent?: number;
}

export type SafetyTriggerSource =
  | 'hand_proximity'
  | 'optical_curtain'
  | 'camera_vision'
  | 'lid_interlock'
  | 'manual_estop';

export interface SafetyAlarmIncident {
  id: string;
  timestamp: string;
  machineType: MachineType;
  machineName: string;
  triggerSource: SafetyTriggerSource;
  dangerZone: string;
  severity: 'CRITICAL_HAZARD' | 'WARNING_TRIP' | 'CAUTION_APPROACH';
  responseTimeMs: number;
  audioAlarmPlayed: boolean;
  voiceAlertSpoken: boolean;
  estopEngaged: boolean;
  notes: string;
  clearedAt?: string;
}

export interface MachineDangerZoneConfig {
  id: string;
  name: string;
  machineType: MachineType;
  dangerDescription: string;
  dangerDescriptionHi: string;
  defaultZoneCoordinates: { x: number; y: number; width: number; height: number }; // normalized 0-100%
  interlockCutoffTarget: string; // e.g. "CO2 Laser High Voltage Tube Cutoff"
  interlockCutoffTargetHi: string;
}

export type MachineConnectionProtocol =
  | 'ruida_udp' // Laser Ruida RDC6442/RDC6445 (UDP 50200 / IP 192.168.1.100)
  | 'grbl_websocket' // CNC GRBL ESP32 / FluidNC / OctoPrint (WS port 8080 / 81)
  | 'raw_tcp_socket' // UV Flatbed / Printer RAW Port 9100 / LPR
  | 'http_rest_api' // Web Control & LightBurn Bridge
  | 'mqtt_broker'; // Industrial IoT MQTT (Port 1883)

export interface MachineNetworkConfig {
  id: string;
  machineName: string;
  machineType: MachineType;
  controllerBrand: string; // e.g. 'Ruida RDC6442S', 'FluidNC / GRBL-ESP32', 'Hoson UV Board', 'Roland CutServer'
  ipAddress: string;
  port: number;
  protocol: MachineConnectionProtocol;
  subnetMask: string;
  gateway: string;
  macAddress: string;
  wifiSsid: string;
  wifiPassword?: string;
  dhcpMode: 'static' | 'dhcp';
  connectionStatus: 'connected' | 'connecting' | 'disconnected' | 'error';
  pingMs: number;
  lastHeartbeat: string;
  autoReconnet: boolean;
  firmwareVersion: string;
  safetyTelemetryLive: boolean;
}

export interface NetworkScanDevice {
  ip: string;
  hostname: string;
  mac: string;
  detectedController: string;
  machineType: MachineType;
  signalStrength: number; // dBm e.g. -45
  status: 'available' | 'paired' | 'unreachable';
}


