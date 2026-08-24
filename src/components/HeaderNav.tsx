import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Flame,
  Scissors,
  Printer,
  Sparkles,
  Calculator,
  Grid3X3,
  Stethoscope,
  BookOpen,
  MonitorPlay,
  Languages,
  Compass,
  Zap,
  Radio,
  Wifi,
  BatteryCharging,
  Smartphone,
  Gauge,
  Boxes,
  TrendingUp,
  Wrench,
  ShieldAlert,
  ShieldCheck,
  WifiOff,
  HardDrive,
  CloudCheck,
  Download,
} from 'lucide-react';
import { LanguageMode } from '../types';
import { InstallAppModal } from './InstallAppModal';

interface HeaderNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: LanguageMode;
  setLanguage: (lang: LanguageMode) => void;
  turboSpeed?: boolean;
  setTurboSpeed?: (val: boolean) => void;
  globalAlarmActive?: boolean;
  isOnline?: boolean;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  turboSpeed = true,
  setTurboSpeed,
  globalAlarmActive = false,
  isOnline = true,
}) => {
  const [isDynamicIslandExpanded, setIsDynamicIslandExpanded] = useState(false);
  const [clockTime, setClockTime] = useState<string>('9:41');
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setClockTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  const tabs = [
    {
      id: 'workflow',
      label: language === 'hi' ? '5-मिनट ऑटोमेशन' : language === 'hinglish' ? '5-Min AI Workflow' : '5-Min AI Workflow',
      shortLabel: 'AI Studio',
      icon: Sparkles,
      badge: 'AI Core',
      color: 'from-amber-500 to-orange-500',
    },
    {
      id: 'setupguide',
      label: language === 'hi' ? 'मशीन सेटअप गाइड' : language === 'hinglish' ? 'Machine Physical Setup' : 'Machine Setup',
      shortLabel: 'Setup Guide',
      icon: Compass,
      badge: 'Real-Life',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'machinelab',
      label: language === 'hi' ? 'मशीन सेटिंग्स लैब' : language === 'hinglish' ? 'Machine Settings Lab' : 'Speeds & Feeds',
      shortLabel: 'Speeds/Feeds',
      icon: Calculator,
      color: 'from-emerald-500 to-teal-500',
    },
    {
      id: 'nesting',
      label: language === 'hi' ? 'बैच नेस्टिंग व कॉस्टिंग' : language === 'hinglish' ? 'Batch Nesting & Yield' : 'Batch Nesting',
      shortLabel: 'Nesting',
      icon: Grid3X3,
      color: 'from-purple-500 to-pink-500',
    },
    {
      id: 'simulator',
      label: language === 'hi' ? 'लाइव टूलपाथ सिमुलेटर' : language === 'hinglish' ? '2D Bed Simulator' : 'Bed Simulator',
      shortLabel: '2D Bed',
      icon: MonitorPlay,
      color: 'from-cyan-500 to-blue-600',
    },
    {
      id: 'diagnostics',
      label: language === 'hi' ? 'मशीन डॉक्टर / फिक्स' : language === 'hinglish' ? 'Quality & Fix Doctor' : 'Diagnostics',
      shortLabel: 'Dr. Fix',
      icon: Stethoscope,
      color: 'from-rose-500 to-orange-500',
    },
    {
      id: 'vault',
      label: language === 'hi' ? 'मटीरियल प्रेसेट्स' : language === 'hinglish' ? 'Materials Vault' : 'Presets Vault',
      shortLabel: 'Materials',
      icon: BookOpen,
      color: 'from-amber-400 to-yellow-500',
    },
    {
      id: 'inventory',
      label: language === 'hi' ? 'इन्वेंट्री व स्टॉक' : language === 'hinglish' ? 'Stock & Inventory' : 'Stock & Alerts',
      shortLabel: 'Inventory',
      icon: Boxes,
      badge: 'Alerts',
      color: 'from-emerald-400 to-amber-500',
    },
    {
      id: 'maintenance',
      label: language === 'hi' ? 'मशीन मेंटेनेंस शेड्यूलर' : language === 'hinglish' ? 'Machine Maintenance Scheduler' : 'Maintenance Scheduler',
      shortLabel: 'PM Hub',
      icon: Wrench,
      badge: 'PM Alerts',
      color: 'from-orange-500 to-amber-500',
    },
    {
      id: 'safety',
      label: language === 'hi' ? 'मानव सुरक्षा अलार्म' : language === 'hinglish' ? 'Hand Safety & Alarm' : 'Safety Interlock & Alarm',
      shortLabel: 'Safety Guard',
      icon: ShieldAlert,
      badge: globalAlarmActive ? '🚨 ALARM' : 'Acoustic Siren',
      color: globalAlarmActive ? 'from-red-600 to-rose-600' : 'from-rose-500 to-red-500',
    },
    {
      id: 'wifi_link',
      label: language === 'hi' ? 'लैपटॉप व वाई-फाई सेटिंग्स' : language === 'hinglish' ? 'Laptop & Wi-Fi Settings' : 'Laptop & Machine Wi-Fi',
      shortLabel: 'Wi-Fi & Laptop',
      icon: Wifi,
      badge: 'LAN / IP',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'analytics',
      label: language === 'hi' ? 'बिज़नेस एनालिटिक्स' : language === 'hinglish' ? 'Business Analytics' : 'Business Analytics',
      shortLabel: 'Analytics',
      icon: TrendingUp,
      badge: 'Profit ROI',
      color: 'from-emerald-500 to-cyan-500',
    },
  ];

  return (
    <header id="main-header" className="sticky top-0 z-50 select-none">
      {/* iOS Top Status Bar with Dynamic Island */}
      <div className="bg-black/90 backdrop-blur-2xl border-b border-white/10 text-slate-100 px-4 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* iOS Clock & Connection */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span className="tracking-tight text-white font-bold">{clockTime}</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              120Hz ProMotion
            </span>
          </div>

          {/* Interactive Apple Dynamic Island */}
          <div
            onClick={() => {
              if (globalAlarmActive) {
                setActiveTab('safety');
              } else {
                setIsDynamicIslandExpanded(!isDynamicIslandExpanded);
              }
            }}
            className={`transition-all duration-300 ease-out cursor-pointer rounded-full border shadow-2xl px-3.5 py-1.5 flex items-center gap-2 text-xs ${
              globalAlarmActive
                ? 'bg-red-950/90 border-red-500 ring-2 ring-red-500/60 animate-pulse'
                : isDynamicIslandExpanded
                ? 'ring-2 ring-amber-500/40 bg-neutral-900 border-white/15'
                : 'bg-neutral-900/95 border-white/15 hover:border-amber-500/50'
            }`}
            title={globalAlarmActive ? '🚨 DANGER: Tap to Open Safety Guard & Reset' : 'iOS Dynamic Island - Tap for Machine Engine Status'}
          >
            {globalAlarmActive ? (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                <span className="font-black text-red-200 tracking-tight flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                  <span>🚨 DANGER: HAND DETECTED!</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500 text-slate-950 font-black">
                  RESET E-STOP
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="font-bold text-white tracking-tight flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>FabFlow Engine</span>
                  </span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                  ⚡ 0ms Turbo
                </span>
                <div className="hidden md:flex items-center gap-1 text-[10px] text-slate-400">
                  <span>Laser • CNC • Vinyl • UV</span>
                </div>
              </>
            )}
          </div>

          {/* iOS Right Status Icons (Offline/Online PWA indicator, Turbo Switch, WiFi, Battery) */}
          <div className="flex items-center gap-2 text-xs text-slate-300">
            {/* PWA Offline / Online Readiness Pill */}
            <div
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                isOnline
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-amber-500/20 border-amber-500/50 text-amber-300 animate-pulse'
              }`}
              title={
                isOnline
                  ? 'PWA Service Worker: App Shell & Blueprints cached for offline workshop use.'
                  : 'Offline Mode: All workflows, calculators & G-code generators running locally.'
              }
            >
              {isOnline ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="hidden md:inline">Offline Ready (PWA)</span>
                </>
              ) : (
                <>
                  <HardDrive className="w-3 h-3 text-amber-400" />
                  <span>Offline Active</span>
                </>
              )}
            </div>

            {setTurboSpeed && (
              <button
                type="button"
                onClick={() => setTurboSpeed(!turboSpeed)}
                className={`ios-button flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                  turboSpeed
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-sm'
                    : 'bg-slate-800/80 border-slate-700 text-slate-400'
                }`}
                title="Toggle Instant 0ms Fast Processing Cache"
              >
                <Zap className={`w-3 h-3 ${turboSpeed ? 'text-amber-400 fill-amber-400' : ''}`} />
                <span className="hidden sm:inline">Turbo</span>
              </button>
            )}

            <div className="flex items-center gap-1 text-slate-400">
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
              )}
              <BatteryCharging className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] font-medium text-slate-300">100%</span>
            </div>
          </div>
        </div>

        {/* Dynamic Island Expandable Tray */}
        {isDynamicIslandExpanded && (
          <div className="max-w-xl mx-auto mt-2 p-3 rounded-2xl bg-neutral-900/95 border border-amber-500/30 backdrop-blur-3xl shadow-2xl animate-fadeIn text-xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-amber-400" />
                <span>iPhone Hardware & Processing Acceleration</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">⚡ 0ms Zero-Latency Active</span>
            </div>
            
            {/* Install App Quick Action in Dynamic Island */}
            <button
              type="button"
              onClick={() => setIsInstallModalOpen(true)}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>📲 Install FabFlow to Home Screen (PWA Offline)</span>
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="p-2 rounded-xl bg-black/50 border border-white/5 text-center">
                <span className="text-slate-400 block text-[10px]">Speeds Engine</span>
                <span className="font-bold text-cyan-400">Instant (0ms)</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-white/5 text-center">
                <span className="text-slate-400 block text-[10px]">Nesting Yield</span>
                <span className="font-bold text-emerald-400">Cached Grid</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-white/5 text-center">
                <span className="text-slate-400 block text-[10px]">G-Code Render</span>
                <span className="font-bold text-amber-400">60 FPS Smooth</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-white/5 text-center">
                <span className="text-slate-400 block text-[10px]">Haptic Feedback</span>
                <span className="font-bold text-purple-400">iOS Native</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Glass Header Bar */}
      <div className="bg-neutral-950/80 backdrop-blur-2xl border-b border-white/10 text-slate-100 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          {/* Brand & Subtitle */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="h-10 w-10 shrink-0 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center shadow-lg shadow-orange-500/20 text-white font-black text-xl tracking-tight border border-white/20">
              FF
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg text-white tracking-tight flex items-center gap-1.5">
                  FabFlow Studio
                  <span className="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold tracking-wide">
                    iOS Edition
                  </span>
                </h1>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400">
                {language === 'hi'
                  ? 'CNC राउटर, लेजर कटर, विनाइल प्लॉटर व UV/DTF प्रिंटर ऑटोमेशन'
                  : language === 'hinglish'
                  ? 'CNC Router • Laser Cutter • Vinyl Plotter • UV/DTF Print Hub'
                  : 'Digital Fabrication & Machine Automation Hub'}
              </p>
            </div>
          </div>

          {/* Machine Badges Status */}
          <div className="hidden lg:flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900/80 border border-white/10 text-slate-300 shadow-sm">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>CNC Router</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900/80 border border-white/10 text-slate-300 shadow-sm">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Laser Cutting</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900/80 border border-white/10 text-slate-300 shadow-sm">
              <Scissors className="w-3.5 h-3.5 text-amber-400" />
              <span>Vinyl Plotter</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900/80 border border-white/10 text-slate-300 shadow-sm">
              <Printer className="w-3.5 h-3.5 text-purple-400" />
              <span>UV / DTF Print</span>
            </div>
          </div>

          {/* Actions & iOS Segmented Language Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Install App Button */}
            <button
              type="button"
              id="install-app-header-btn"
              onClick={() => setIsInstallModalOpen(true)}
              className="ios-button flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/25 transition-all cursor-pointer animate-pulse"
              title="Install FabFlow to Home Screen"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{language === 'hi' ? 'ऐप इंस्टॉल करें' : 'Install App'}</span>
            </button>

            <div className="flex items-center bg-neutral-900/90 border border-white/15 rounded-2xl p-1 text-xs shadow-inner">
              <Languages className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
              {(
                [
                  { id: 'hinglish', label: 'Hinglish' },
                  { id: 'hi', label: 'हिंदी' },
                  { id: 'en', label: 'English' },
                ] as const
              ).map((lang) => {
                const isSelected = language === lang.id;
                return (
                  <button
                    key={lang.id}
                    id={`lang-${lang.id}-btn`}
                    onClick={() => setLanguage(lang.id)}
                    className={`ios-button px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Desktop Top Segmented Pill Bar */}
        <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
          <nav className="flex space-x-1.5 overflow-x-auto py-1 scrollbar-none">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`ios-button flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 font-bold'
                      : 'text-slate-300 hover:bg-neutral-900/80 hover:text-white border border-transparent hover:border-white/10'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        isActive
                          ? 'bg-slate-950 text-amber-400'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* iOS Mobile Floating Bottom Navigation Bar (Ultra Ergonomic for iPhone/Mobile) */}
      <div className="md:hidden fixed bottom-3 left-3 right-3 z-50">
        <div className="bg-neutral-950/90 backdrop-blur-3xl border border-white/20 rounded-3xl p-1.5 shadow-2xl shadow-black/80 flex items-center justify-between gap-1 ring-1 ring-white/10">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`mobile-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`ios-button flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all cursor-pointer relative ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20 scale-105'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                <span className="text-[9px] tracking-tight leading-tight truncate w-full text-center">
                  {tab.shortLabel}
                </span>
                {tab.badge && !isActive && (
                  <span className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Install App Popup Modal */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        language={language}
      />
    </header>
  );
};
