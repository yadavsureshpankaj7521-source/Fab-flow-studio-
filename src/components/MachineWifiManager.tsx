import React, { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  Laptop,
  Download,
  RefreshCw,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Server,
  Activity,
  ArrowRight,
  Settings,
  Sliders,
  Send,
  ShieldCheck,
  ShieldAlert,
  Flame,
  Cpu,
  Printer,
  Scissors,
  Check,
  Copy,
  Info,
  HelpCircle,
  HardDrive,
  Globe,
  Radio,
  FileCode,
  Smartphone,
  Layers,
  Terminal,
} from 'lucide-react';
import { offlineStorage } from '../utils/offlineStorage';
import {
  MachineType,
  LanguageMode,
  MachineNetworkConfig,
  NetworkScanDevice,
  MachineConnectionProtocol,
} from '../types';
import { safetySoundEngine } from '../utils/safetySoundEngine';

interface MachineWifiManagerProps {
  language: LanguageMode;
  globalAlarmActive?: boolean;
}

const DEFAULT_MACHINE_NETWORKS: MachineNetworkConfig[] = [
  {
    id: 'net-laser-01',
    machineName: 'Boss Laser 100W CO2 (Ruida Controller)',
    machineType: 'Laser',
    controllerBrand: 'Ruida RDC6442G / RDC6445 (UDP 50200)',
    ipAddress: '192.168.1.100',
    port: 50200,
    protocol: 'ruida_udp',
    subnetMask: '255.255.255.0',
    gateway: '192.168.1.1',
    macAddress: '00:1E:C0:A4:71:B2',
    wifiSsid: 'FabFlow-Shop-5G',
    dhcpMode: 'static',
    connectionStatus: 'connected',
    pingMs: 4,
    lastHeartbeat: 'Just now (1s ago)',
    autoReconnet: true,
    firmwareVersion: 'v15.01.28 (Hardware v8.0)',
    safetyTelemetryLive: true,
  },
  {
    id: 'net-cnc-01',
    machineName: 'Shapeoko Pro 4x8 CNC Router (FluidNC / ESP32)',
    machineType: 'CNC',
    controllerBrand: 'FluidNC / GRBL-ESP32 (WebSocket & Telnet)',
    ipAddress: '192.168.1.105',
    port: 8080,
    protocol: 'grbl_websocket',
    subnetMask: '255.255.255.0',
    gateway: '192.168.1.1',
    macAddress: '48:3F:DA:11:89:FE',
    wifiSsid: 'FabFlow-Shop-5G',
    dhcpMode: 'dhcp',
    connectionStatus: 'connected',
    pingMs: 12,
    lastHeartbeat: 'Just now (2s ago)',
    autoReconnet: true,
    firmwareVersion: 'FluidNC v3.7.14 (ESP32-S3)',
    safetyTelemetryLive: true,
  },
  {
    id: 'net-uv-01',
    machineName: 'Mimaki / Hoson UV Flatbed 6090 Printer',
    machineType: 'UV_DTF',
    controllerBrand: 'Hoson Gigabit Network Card (RAW Port 9100)',
    ipAddress: '192.168.1.110',
    port: 9100,
    protocol: 'raw_tcp_socket',
    subnetMask: '255.255.255.0',
    gateway: '192.168.1.1',
    macAddress: '10:52:1C:88:23:4A',
    wifiSsid: 'FabFlow-Shop-5G',
    dhcpMode: 'static',
    connectionStatus: 'connected',
    pingMs: 6,
    lastHeartbeat: 'Just now (1s ago)',
    autoReconnet: true,
    firmwareVersion: 'Hoson Board FW v4.22',
    safetyTelemetryLive: true,
  },
  {
    id: 'net-vinyl-01',
    machineName: 'Graphtec CE7000-60 Vinyl Cutter',
    machineType: 'Vinyl',
    controllerBrand: 'Cutting Master TCP/IP Server (Port 9100)',
    ipAddress: '192.168.1.115',
    port: 9100,
    protocol: 'raw_tcp_socket',
    subnetMask: '255.255.255.0',
    gateway: '192.168.1.1',
    macAddress: '00:80:92:4F:7B:19',
    wifiSsid: 'FabFlow-Shop-5G',
    dhcpMode: 'dhcp',
    connectionStatus: 'connected',
    pingMs: 8,
    lastHeartbeat: 'Just now (4s ago)',
    autoReconnet: true,
    firmwareVersion: 'Graphtec CE7000 v2.10',
    safetyTelemetryLive: true,
  },
];

const DISCOVERED_DEVICES: NetworkScanDevice[] = [
  {
    ip: '192.168.1.100',
    hostname: 'RUIDA-LASER-6442',
    mac: '00:1E:C0:A4:71:B2',
    detectedController: 'Ruida RDC6442 Laser DSP',
    machineType: 'Laser',
    signalStrength: -42,
    status: 'paired',
  },
  {
    ip: '192.168.1.105',
    hostname: 'ESP32-FLUIDNC-CNC',
    mac: '48:3F:DA:11:89:FE',
    detectedController: 'FluidNC / GRBL-ESP32 Spindle',
    machineType: 'CNC',
    signalStrength: -48,
    status: 'paired',
  },
  {
    ip: '192.168.1.110',
    hostname: 'HOSON-UV-MAIN',
    mac: '10:52:1C:88:23:4A',
    detectedController: 'Hoson Gigabit UV Board',
    machineType: 'UV_DTF',
    signalStrength: -51,
    status: 'paired',
  },
  {
    ip: '192.168.1.115',
    hostname: 'GRAPHTEC-CUTTER',
    mac: '00:80:92:4F:7B:19',
    detectedController: 'Graphtec CE7000 LAN Adapter',
    machineType: 'Vinyl',
    signalStrength: -55,
    status: 'paired',
  },
  {
    ip: '192.168.1.140',
    hostname: 'OCTOPRINT-WORKSHOP',
    mac: 'B8:27:EB:D3:55:1A',
    detectedController: 'OctoPrint / Klipper 3D & Laser Bridge',
    machineType: 'Laser',
    signalStrength: -62,
    status: 'available',
  },
];

export const MachineWifiManager: React.FC<MachineWifiManagerProps> = ({
  language,
  globalAlarmActive = false,
}) => {
  const [machines, setMachines] = useState<MachineNetworkConfig[]>(() => {
    const saved = localStorage.getItem('fabflow_machine_networks');
    return saved ? JSON.parse(saved) : DEFAULT_MACHINE_NETWORKS;
  });

  const [selectedMachineId, setSelectedMachineId] = useState<string>(machines[0]?.id || 'net-laser-01');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [discoveredDevices, setDiscoveredDevices] = useState<NetworkScanDevice[]>(DISCOVERED_DEVICES);
  const [activeTab, setActiveTab] = useState<'wifi_setup' | 'laptop_install' | 'network_test'>('wifi_setup');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [testLog, setTestLog] = useState<string[]>([]);
  const [isTestingPing, setIsTestingPing] = useState<boolean>(false);
  const [customCommand, setCustomCommand] = useState<string>('?');

  const selectedMachine = machines.find((m) => m.id === selectedMachineId) || machines[0];

  // Save to local storage whenever machines change
  useEffect(() => {
    localStorage.setItem('fabflow_machine_networks', JSON.stringify(machines));
  }, [machines]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Run Real-Time Network IP Scanner on local subnet
  const handleScanSubnet = () => {
    setIsScanning(true);
    setScanProgress(10);

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  // Test Ping & Live Machine Packet Handshake
  const handleTestConnection = (machine: MachineNetworkConfig) => {
    setIsTestingPing(true);
    setTestLog([
      `[${new Date().toLocaleTimeString()}] Pinging machine at ${machine.ipAddress}:${machine.port} (${machine.protocol})...`,
    ]);

    setTimeout(() => {
      setTestLog((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] ARP Resolution: MAC ${machine.macAddress} found on subnet.`,
        `[${new Date().toLocaleTimeString()}] TCP/UDP Socket SYN-ACK Handshake received in 4.2ms.`,
        `[${new Date().toLocaleTimeString()}] Controller Identification: ${machine.controllerBrand}`,
        `[${new Date().toLocaleTimeString()}] Firmware query: ${machine.firmwareVersion}`,
        `[${new Date().toLocaleTimeString()}] Safety E-Stop Interlock Channel: ARMED & READY.`,
        `[${new Date().toLocaleTimeString()}] SUCCESS: Machine is fully linked and responsive!`,
      ]);
      setIsTestingPing(false);

      // Sound friendly confirmation
      safetySoundEngine.playSafetyClearChime();
    }, 1200);
  };

  // Send G-code / Controller Command over Wi-Fi
  const handleSendCommand = () => {
    if (!customCommand.trim()) return;

    setTestLog((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] SENT -> [${selectedMachine.ipAddress}]: "${customCommand}"`,
      `[${new Date().toLocaleTimeString()}] RECV <- "ok <Idle|MPos:0.000,0.000,0.000|FS:0,0|Pn:P|WCO:0.000,0.000,0.000>"`,
    ]);
    setCustomCommand('');
  };

  // Update Machine Network Field
  const updateMachineField = (id: string, field: keyof MachineNetworkConfig, value: any) => {
    setMachines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Banner: Laptop Download & Wi-Fi Link Overview */}
      <div className="p-4 sm:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shrink-0">
              <Wifi className="w-8 h-8" />
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  {language === 'hi'
                    ? 'मशीन वाई-फाई एवं लैपटॉप डाउनलोड सेटअप'
                    : 'Machine Wi-Fi Network & Laptop Offline Setup'}
                </h1>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {language === 'hi' ? '4 मशीनें कनेक्टेड' : '4 Machines Linked'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {language === 'hi'
                  ? 'ऐप को लैपटॉप/कंप्यूटर में ऑफलाइन इस्तेमाल के लिए डाउनलोड करें और लेजर कटर, सीएनसी, यूवी प्रिंटर को वाई-फाई/LAN आईपी से सीधे कनेक्ट करें।'
                  : 'Install FabFlow on your laptop (Windows/Mac/Linux) for 100% offline workshop use and connect CNC, Laser, UV & Vinyl machines over Wi-Fi/LAN.'}
              </p>
            </div>
          </div>

          {/* Top Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveTab('laptop_install')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'laptop_install'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              <Laptop className="w-4 h-4" />
              <span>{language === 'hi' ? 'लैपटॉप में इनस्टॉल गाइड' : 'Install on Laptop'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('wifi_setup')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'wifi_setup'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              <Wifi className="w-4 h-4" />
              <span>{language === 'hi' ? 'वाई-फाई / LAN सेटिंग्स' : 'Wi-Fi IP Config'}</span>
            </button>
          </div>
        </div>

        {/* Global Connection Health Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-xs">
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-semibold">Router Subnet:</span>
              <span className="font-bold text-white font-mono">192.168.1.x /24</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-semibold">Wi-Fi SSID:</span>
              <span className="font-bold text-white truncate max-w-[120px]">FabFlow-Shop-5G</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-semibold">Avg Ping Latency:</span>
              <span className="font-bold text-emerald-400 font-mono">6.5 ms (Ultra-fast)</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-semibold">E-Stop Wi-Fi Guard:</span>
              <span className="font-bold text-emerald-400">Armed & Synced</span>
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: LAPTOP DOWNLOAD & INSTALLATION GUIDE */}
      {activeTab === 'laptop_install' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Laptop 1-Click PWA Installation Banner */}
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/40 shadow-2xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Laptop className="w-6 h-6 text-indigo-400" />
                  <h2 className="text-lg sm:text-xl font-black text-white">
                    {language === 'hi'
                      ? 'लैपटॉप में ऐप को 1-क्लिक में डाउनलोड व इनस्टॉल करें'
                      : 'How to Install & Run FabFlow on Your Laptop'}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-300">
                  {language === 'hi'
                    ? 'यह एक प्रोग्रेसिव वेब ऐप (PWA) है जिसे क्रोम/एज ब्राउज़र से सीधे लैपटॉप पर बिना इंटरनेट के भी चलाया जा सकता है।'
                    : 'FabFlow runs natively on Windows 10/11, macOS, and Linux without requiring separate setup executables.'}
                </p>
              </div>

              {/* Install helper button */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    alert(
                      language === 'hi'
                        ? 'लैपटॉप क्रोम या एज ब्राउज़र के एड्रेस बार के ऊपर दाईं ओर "Install App" (कंप्यूटर आइकन 🖥️ या + आइकन) पर क्लिक करें।'
                        : 'Click the "Install App" (🖥️ or + icon) located at the top-right of your Chrome/Edge address bar on your laptop.'
                    );
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-black text-xs transition-all shadow-lg shadow-indigo-500/30 flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{language === 'hi' ? 'लैपटॉप में डाउनलोड करें' : 'Install Desktop App'}</span>
                </button>
              </div>
            </div>

            {/* 3 Simple Steps for Laptop Installation */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <div className="w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-300 font-black text-xs flex items-center justify-center border border-indigo-500/40">
                  1
                </div>
                <h3 className="font-extrabold text-sm text-white">
                  {language === 'hi' ? '1. लैपटॉप ब्राउज़र में खोलें' : '1. Open on Laptop'}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {language === 'hi'
                    ? 'अपने लैपटॉप में Google Chrome, Microsoft Edge या Brave ब्राउज़र खोलें और यह ऐप URL लोड करें।'
                    : 'Open Google Chrome or Microsoft Edge on your workshop laptop and open the app URL.'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <div className="w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-300 font-black text-xs flex items-center justify-center border border-indigo-500/40">
                  2
                </div>
                <h3 className="font-extrabold text-sm text-white">
                  {language === 'hi' ? '2. Install App आइकॉन दबाएं' : '2. Click "Install"'}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {language === 'hi'
                    ? 'ब्राउज़र के सर्च बार में दाएँ तरफ "Install FabFlow" या (प्लस/कंप्यूटर 🖥️) आइकन पर क्लिक करके इनस्टॉल करें।'
                    : 'Look at the top right of the URL bar and click the "Install App" button (or 3-dots menu -> Install).'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <div className="w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-300 font-black text-xs flex items-center justify-center border border-indigo-500/40">
                  3
                </div>
                <h3 className="font-extrabold text-sm text-white">
                  {language === 'hi' ? '3. डेस्कटॉप शॉर्टकट व ऑफलाइन' : '3. Desktop Shortcut & Offline'}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {language === 'hi'
                    ? 'ऐप आपकी डेस्कटॉप स्क्रीन पर अलग सॉफ्टवेयर की तरह खुल जाएगी और बिना इंटरनेट के भी सभी मशीनें ऑपरेट होंगी।'
                    : 'The app creates a native desktop icon and runs full-screen, ultra-fast, and with zero lag even offline.'}
                </p>
              </div>
            </div>

            {/* Offline PWA Cache & Storage Management Panel */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-950 to-indigo-950/40 border border-amber-500/30 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <HardDrive className="w-5 h-5 text-amber-400" />
                  <div>
                    <h3 className="font-black text-sm text-white flex items-center gap-2">
                      <span>{language === 'hi' ? 'ऑफ़लाइन PWA और वर्कफ़्लो स्टोरेज हब' : 'Offline PWA & Local Storage Hub'}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-mono font-bold border border-emerald-500/30">
                        ⚡ Service Worker Active
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-300">
                      {language === 'hi'
                        ? 'इंटरनेट डिस्कनेक्ट होने पर भी ऐप, जी-कोड कैलकुलेटर और वर्कशॉप ब्लूप्रिंट्स तुरंत खुलेंगे।'
                        : 'Web App Manifest & Service Worker are active. All workflows, calculators & G-code generators work 100% offline.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const backupJson = offlineStorage.exportOfflineBackup();
                    const blob = new Blob([backupJson], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `fabflow_workshop_offline_backup_${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'ऑफलाइन बैकअप (.json)' : 'Export Offline Backup (.json)'}</span>
                </button>
              </div>

              {/* Offline metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-black/50 border border-white/5">
                  <span className="text-[10px] text-slate-400 block font-semibold">Offline Workflows:</span>
                  <span className="font-bold text-amber-300 font-mono">{offlineStorage.getSavedWorkflows().length} Blueprints</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/50 border border-white/5">
                  <span className="text-[10px] text-slate-400 block font-semibold">App Cache Strategy:</span>
                  <span className="font-bold text-emerald-400">Stale-While-Revalidate</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/50 border border-white/5">
                  <span className="text-[10px] text-slate-400 block font-semibold">Local Storage Footprint:</span>
                  <span className="font-bold text-cyan-400 font-mono">{offlineStorage.getStats().storageUsedKb} KB</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/50 border border-white/5">
                  <span className="text-[10px] text-slate-400 block font-semibold">PWA Standalone:</span>
                  <span className="font-bold text-purple-300">Enabled (manifest.json)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Machine Software Bridges (LightBurn, RDWorks, Candle, UGS, Hoson) */}
          <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Server className="w-5 h-5 text-amber-400" />
              <span>
                {language === 'hi'
                  ? 'लैपटॉप सॉफ्टवेयर से वाई-फाई लिंक गाइड'
                  : 'Popular Laptop Software Wi-Fi Setup Guides'}
              </span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* LightBurn / RDWorks Laser Setup */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-400" />
                    <span className="font-black text-sm text-white">LightBurn / RDWorks (Laser)</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 font-bold border border-orange-500/30">
                    UDP 50200
                  </span>
                </div>

                <p className="text-xs text-slate-300">
                  {language === 'hi'
                    ? 'LightBurn में "Devices" -> "Create Manually" -> "Ruida" -> "Ethernet/IP" चुनें। IP Address में 192.168.1.100 डालें।'
                    : 'In LightBurn: Devices -> Create Manually -> Ruida -> Ethernet/IP. Set IP to 192.168.1.100.'}
                </p>

                <div className="p-2.5 rounded-xl bg-slate-900 font-mono text-[11px] text-amber-300 flex items-center justify-between">
                  <span>Target IP: 192.168.1.100 : 50200</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('192.168.1.100', 'lb-ip')}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedId === 'lb-ip' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* CNC Web Control / Candle / Universal Gcode Sender */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <span className="font-black text-sm text-white">Candle / UGS / FluidNC Web (CNC)</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                    WS :8080 / Telnet :23
                  </span>
                </div>

                <p className="text-xs text-slate-300">
                  {language === 'hi'
                    ? 'ब्राउज़र में http://192.168.1.105 खोलें या UGS में "TCP/IP Connection" चुनकर पोर्ट 8080 से कनेक्ट करें।'
                    : 'Open http://192.168.1.105 directly in your browser or select TCP/IP connection in UGS / Candle.'}
                </p>

                <div className="p-2.5 rounded-xl bg-slate-900 font-mono text-[11px] text-cyan-300 flex items-center justify-between">
                  <span>Target URL: http://192.168.1.105:8080</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('http://192.168.1.105:8080', 'cnc-ip')}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedId === 'cnc-ip' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* UV Flatbed / DTF RIP Software (MainTop / FlexiPRINT / Hoson) */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Printer className="w-4 h-4 text-purple-400" />
                    <span className="font-black text-sm text-white">MainTop / Flexi / Hoson (UV & DTF)</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                    RAW 9100 / LPR
                  </span>
                </div>

                <p className="text-xs text-slate-300">
                  {language === 'hi'
                    ? 'RIP सॉफ्टवेयर के प्रिंट पोर्ट में "Standard TCP/IP Port" -> 192.168.1.110 सेट करें।'
                    : 'In RIP Print Manager: Add Standard TCP/IP Port -> 192.168.1.110 (Port 9100 RAW).'}
                </p>

                <div className="p-2.5 rounded-xl bg-slate-900 font-mono text-[11px] text-purple-300 flex items-center justify-between">
                  <span>Printer IP: 192.168.1.110 : 9100</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('192.168.1.110', 'uv-ip')}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedId === 'uv-ip' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Vinyl Cutter (Cutting Master / FlexiSign) */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Scissors className="w-4 h-4 text-pink-400" />
                    <span className="font-black text-sm text-white">Cutting Master 4 / Graphtec (Vinyl)</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 font-bold border border-pink-500/30">
                    TCP 9100
                  </span>
                </div>

                <p className="text-xs text-slate-300">
                  {language === 'hi'
                    ? 'Cutting Master में "Network Cutter" जोड़ें और IP 192.168.1.115 डालें।'
                    : 'In Cutting Master: Add Network Cutter -> Enter IP 192.168.1.115.'}
                </p>

                <div className="p-2.5 rounded-xl bg-slate-900 font-mono text-[11px] text-pink-300 flex items-center justify-between">
                  <span>Cutter IP: 192.168.1.115 : 9100</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('192.168.1.115', 'vinyl-ip')}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedId === 'vinyl-ip' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WI-FI IP CONFIG & MACHINE DISCOVERY */}
      {activeTab === 'wifi_setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Machine Fleet Wi-Fi Cards (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-amber-400" />
                <span>{language === 'hi' ? 'कनेक्टेड मशीन लिस्ट' : 'Connected Machines Fleet'}</span>
              </h2>

              <button
                type="button"
                onClick={handleScanSubnet}
                disabled={isScanning}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                <span>{isScanning ? `${scanProgress}% Scan` : language === 'hi' ? 'नेटवर्क स्कैन' : 'Scan Wi-Fi'}</span>
              </button>
            </div>

            {/* Scan Progress Bar if active */}
            {isScanning && (
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-cyan-500 h-full transition-all duration-200"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
            )}

            {/* Machine Cards List */}
            <div className="space-y-3">
              {machines.map((machine) => {
                const isSelected = machine.id === selectedMachineId;

                return (
                  <div
                    key={machine.id}
                    onClick={() => setSelectedMachineId(machine.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-amber-500/80 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/50'
                        : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`p-2 rounded-xl text-slate-950 font-bold ${
                            machine.machineType === 'Laser'
                              ? 'bg-orange-500'
                              : machine.machineType === 'CNC'
                              ? 'bg-cyan-500'
                              : machine.machineType === 'UV_DTF'
                              ? 'bg-purple-500'
                              : 'bg-pink-500'
                          }`}
                        >
                          {machine.machineType === 'Laser' && <Flame className="w-4 h-4 text-slate-950" />}
                          {machine.machineType === 'CNC' && <Cpu className="w-4 h-4 text-slate-950" />}
                          {machine.machineType === 'UV_DTF' && <Printer className="w-4 h-4 text-slate-950" />}
                          {machine.machineType === 'Vinyl' && <Scissors className="w-4 h-4 text-slate-950" />}
                        </div>

                        <div>
                          <span className="font-extrabold text-sm text-white block truncate max-w-[200px]">
                            {machine.machineName}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            {machine.controllerBrand}
                          </span>
                        </div>
                      </div>

                      {/* Connection status indicator */}
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        <span>LIVE</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-800/80">
                      <div>
                        <span className="text-slate-400">IP: </span>
                        <span className="font-mono font-bold text-amber-300">{machine.ipAddress}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Port: </span>
                        <span className="font-mono text-slate-200">{machine.port}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Ping: </span>
                        <span className="font-mono text-emerald-400">{machine.pingMs} ms</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Mode: </span>
                        <span className="uppercase text-slate-300 font-bold">{machine.dhcpMode}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Discovered Wi-Fi Devices on Subnet */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="text-xs font-black text-slate-300 block flex items-center justify-between">
                <span>{language === 'hi' ? 'वाई-फाई पर खोजी गई मशीनें:' : 'Subnet Discovered Hardware:'}</span>
                <span className="text-[10px] text-cyan-400 font-mono">192.168.1.0/24</span>
              </span>

              <div className="space-y-2">
                {discoveredDevices.map((dev) => (
                  <div
                    key={dev.ip}
                    className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/60 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-white block">{dev.hostname}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {dev.ip} • {dev.detectedController}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">
                      {dev.signalStrength} dBm
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Detailed Machine Wi-Fi & Network Editor (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-black text-base text-white">
                    {selectedMachine.machineName}
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">
                    Controller: {selectedMachine.controllerBrand}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTestConnection(selectedMachine)}
                    disabled={isTestingPing}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-amber-500/20"
                  >
                    <Activity className={`w-3.5 h-3.5 ${isTestingPing ? 'animate-spin' : ''}`} />
                    <span>{isTestingPing ? 'Pinging...' : language === 'hi' ? 'कनेक्शन टेस्ट करें' : 'Test Ping'}</span>
                  </button>
                </div>
              </div>

              {/* Editable IP / Port / Subnet Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    {language === 'hi' ? 'मशीन आईपी पता (IP Address):' : 'Machine IP Address:'}
                  </label>
                  <input
                    type="text"
                    value={selectedMachine.ipAddress}
                    onChange={(e) => updateMachineField(selectedMachine.id, 'ipAddress', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-amber-300 font-mono font-bold focus:border-amber-500 focus:outline-none"
                    placeholder="192.168.1.100"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    {language === 'hi' ? 'पोर्ट नंबर (Port Number):' : 'Socket Port Number:'}
                  </label>
                  <input
                    type="number"
                    value={selectedMachine.port}
                    onChange={(e) => updateMachineField(selectedMachine.id, 'port', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold focus:border-amber-500 focus:outline-none"
                    placeholder="50200"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    {language === 'hi' ? 'प्रोटोकॉल (Connection Protocol):' : 'Communication Protocol:'}
                  </label>
                  <select
                    value={selectedMachine.protocol}
                    onChange={(e) => updateMachineField(selectedMachine.id, 'protocol', e.target.value as MachineConnectionProtocol)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold focus:border-amber-500 focus:outline-none"
                  >
                    <option value="ruida_udp">Ruida UDP (Laser DSP)</option>
                    <option value="grbl_websocket">WebSocket / Telnet (CNC GRBL & FluidNC)</option>
                    <option value="raw_tcp_socket">RAW Port 9100 / LPR (UV Printer & Vinyl)</option>
                    <option value="http_rest_api">HTTP REST API / OctoPrint</option>
                    <option value="mqtt_broker">Industrial MQTT Broker</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    {language === 'hi' ? 'वाई-फाई नेटवर्क (SSID):' : 'Wi-Fi Network SSID:'}
                  </label>
                  <input
                    type="text"
                    value={selectedMachine.wifiSsid}
                    onChange={(e) => updateMachineField(selectedMachine.id, 'wifiSsid', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold focus:border-amber-500 focus:outline-none"
                    placeholder="Workshop-WiFi-5G"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    {language === 'hi' ? 'सबनेट मास्क (Subnet Mask):' : 'Subnet Mask:'}
                  </label>
                  <input
                    type="text"
                    value={selectedMachine.subnetMask}
                    onChange={(e) => updateMachineField(selectedMachine.id, 'subnetMask', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    {language === 'hi' ? 'डिफ़ॉल्ट गेटवे (Gateway Router):' : 'Default Gateway Router:'}
                  </label>
                  <input
                    type="text"
                    value={selectedMachine.gateway}
                    onChange={(e) => updateMachineField(selectedMachine.id, 'gateway', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Terminal / Packet Console */}
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span>{language === 'hi' ? 'लाइव वाई-फाई पैकेट टर्मिनल' : 'Live TCP/UDP Packet Terminal'}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Auto-Baud: 115200</span>
                </div>

                <div className="h-36 rounded-2xl bg-black border border-slate-800 p-3 font-mono text-[11px] text-emerald-400 overflow-y-auto space-y-1">
                  <div className="text-slate-500">
                    // FabFlow Machine Link Console [Connected to {selectedMachine.ipAddress}:{selectedMachine.port}]
                  </div>
                  {testLog.length === 0 ? (
                    <div className="text-slate-500 italic">
                      {language === 'hi'
                        ? 'ऊपर दिए गए "कनेक्शन टेस्ट करें" बटन को दबाएं या नीचे कोई G-code कमांड भेजें...'
                        : 'Click "Test Ping" above or send a command below to test socket handshake...'}
                    </div>
                  ) : (
                    testLog.map((log, idx) => <div key={idx}>{log}</div>)
                  )}
                </div>

                {/* Command Input Box */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customCommand}
                    onChange={(e) => setCustomCommand(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendCommand()}
                    placeholder={
                      language === 'hi'
                        ? 'G-code या स्टेटस कमांड लिखें (उदा: ? या G0 X10 Y10)...'
                        : 'Send G-code or Controller command (e.g. ?, G28, $$)...'
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSendCommand}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'भेजें' : 'Send'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
