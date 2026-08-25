import React, { useState, useEffect, useRef } from 'react';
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
  Download,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  X,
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
  const [isAllModulesSheetOpen, setIsAllModulesSheetOpen] = useState(false);
  const mobileNavRef = useRef<HTMLDivElement>(null);
  const desktopNavRef = useRef<HTMLDivElement>(null);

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

  // Auto-scroll the active tab into the center of the mobile navigation bar
  useEffect(() => {
    if (mobileNavRef.current) {
      const activeEl = mobileNavRef.current.querySelector<HTMLElement>(`#mobile-tab-${activeTab}`);
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
    if (desktopNavRef.current) {
      const activeEl = desktopNavRef.current.querySelector<HTMLElement>(`#nav-tab-${activeTab}`);
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [activeTab]);

  const tabs = [
    {
      id: 'workflow',
      label: language === 'hi' ? '5-मिनट ऑटोमेशन' : language === 'hinglish' ? '5-Min AI Workflow' : '5-Min AI Workflow',
      shortLabel: language === 'hi' ? 'AI ऑटोमेशन' : 'AI Studio',
      description: 'Instant job intake, AI speeds, toolpaths & full blueprint generation',
      icon: Sparkles,
      badge: 'AI Core',
      color: 'from-amber-500 to-orange-500',
    },
    {
      id: 'setupguide',
      label: language === 'hi' ? 'मशीन सेटअप गाइड' : language === 'hinglish' ? 'Machine Physical Setup' : 'Machine Setup',
      shortLabel: language === 'hi' ? 'सेटअप गाइड' : 'Setup Guide',
      description: 'Physical clamping, nozzle spacing, focal spacer & origin homing',
      icon: Compass,
      badge: 'Real-Life',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'machinelab',
      label: language === 'hi' ? 'मशीन सेटिंग्स लैब' : language === 'hinglish' ? 'Machine Settings Lab' : 'Speeds & Feeds',
      shortLabel: language === 'hi' ? 'स्पीड व फीड' : 'Speeds/Feeds',
      description: 'RPM, feedrate, laser power, pass depth & knife offset calculator',
      icon: Calculator,
      color: 'from-emerald-500 to-teal-500',
    },
    {
      id: 'nesting',
      label: language === 'hi' ? 'बैच नेस्टिंग व कॉस्टिंग' : language === 'hinglish' ? 'Batch Nesting & Yield' : 'Batch Nesting',
      shortLabel: language === 'hi' ? 'नेस्टिंग' : 'Nesting',
      description: '2D sheet yield optimizer, spacing, margin & material waste saver',
      icon: Grid3X3,
      color: 'from-purple-500 to-pink-500',
    },
    {
      id: 'simulator',
      label: language === 'hi' ? 'लाइव टूलपाथ सिमुलेटर' : language === 'hinglish' ? '2D Bed Simulator' : 'Bed Simulator',
      shortLabel: language === 'hi' ? '2D सिम्युलेटर' : '2D Bed',
      description: 'Live interactive canvas preview of machine head & cutting paths',
      icon: MonitorPlay,
      color: 'from-cyan-500 to-blue-600',
    },
    {
      id: 'diagnostics',
      label: language === 'hi' ? 'मशीन डॉक्टर / फिक्स' : language === 'hinglish' ? 'Quality & Fix Doctor' : 'Diagnostics',
      shortLabel: language === 'hi' ? 'क्वालिटी फिक्स' : 'Dr. Fix',
      description: 'Troubleshoot burrs, burn marks, chattering, banding & vinyl lifting',
      icon: Stethoscope,
      color: 'from-rose-500 to-orange-500',
    },
    {
      id: 'vault',
      label: language === 'hi' ? 'मटीरियल प्रेसेट्स' : language === 'hinglish' ? 'Materials Vault' : 'Presets Vault',
      shortLabel: language === 'hi' ? 'मटीरियल्स' : 'Materials',
      description: 'Acrylic, Wood, ACP, Brass, Vinyl, DTF & Foam Board library',
      icon: BookOpen,
      color: 'from-amber-400 to-yellow-500',
    },
    {
      id: 'inventory',
      label: language === 'hi' ? 'इन्वेंट्री व स्टॉक' : language === 'hinglish' ? 'Stock & Inventory' : 'Stock & Alerts',
      shortLabel: language === 'hi' ? 'इन्वेंट्री' : 'Inventory',
      description: 'Track sheet count, vinyl rolls, bits & auto low-stock warnings',
      icon: Boxes,
      badge: 'Alerts',
      color: 'from-emerald-400 to-amber-500',
    },
    {
      id: 'maintenance',
      label: language === 'hi' ? 'मशीन मेंटेनेंस शेड्यूलर' : language === 'hinglish' ? 'Machine Maintenance Scheduler' : 'Maintenance Scheduler',
      shortLabel: language === 'hi' ? 'मेंटेनेंस' : 'PM Hub',
      description: 'Rail greasing, lens cleaning, chiller flush & cutter blade swap',
      icon: Wrench,
      badge: 'PM Alerts',
      color: 'from-orange-500 to-amber-500',
    },
    {
      id: 'safety',
      label: language === 'hi' ? 'मानव सुरक्षा अलार्म' : language === 'hinglish' ? 'Hand Safety & Alarm' : 'Safety Interlock & Alarm',
      shortLabel: language === 'hi' ? 'सुरक्षा गार्ड' : 'Safety Guard',
      description: 'Optical human hand detection, acoustic siren & emergency E-stop cutoff',
      icon: ShieldAlert,
      badge: globalAlarmActive ? '🚨 ALARM' : 'Safety Siren',
      color: globalAlarmActive ? 'from-red-600 to-rose-600' : 'from-rose-500 to-red-500',
    },
    {
      id: 'wifi_link',
      label: language === 'hi' ? 'लैपटॉप व वाई-फाई सेटिंग्स' : language === 'hinglish' ? 'Laptop & Wi-Fi Settings' : 'Laptop & Machine Wi-Fi',
      shortLabel: language === 'hi' ? 'वाई-फाई व लैपटॉप' : 'Wi-Fi & Laptop',
      description: 'Connect workshop PC, LAN IP sync & download offline standalone package',
      icon: Wifi,
      badge: 'LAN / IP',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'analytics',
      label: language === 'hi' ? 'बिज़नेस एनालिटिक्स' : language === 'hinglish' ? 'Business Analytics' : 'Business Analytics',
      shortLabel: language === 'hi' ? 'एनालिटिक्स' : 'Analytics',
      description: 'Daily revenue projection, cost breakdown & machine ROI metrics',
      icon: TrendingUp,
      badge: 'Profit ROI',
      color: 'from-emerald-500 to-cyan-500',
    },
  ];

  const scrollMobileNav = (direction: 'left' | 'right') => {
    if (mobileNavRef.current) {
      const scrollAmount = direction === 'left' ? -180 : 180;
      mobileNavRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <header id="main-header" className="sticky top-0 z-50 select-none">
      {/* iOS Top Status Bar with Dynamic Island */}
      <div className="bg-black/95 backdrop-blur-2xl border-b border-white/10 text-slate-100 px-3 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* iOS Clock & Connection */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs font-semibold text-slate-300 shrink-0">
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
            className={`transition-all duration-300 ease-out cursor-pointer rounded-full border shadow-2xl px-2.5 sm:px-3.5 py-1 sm:py-1.5 flex items-center gap-1.5 sm:gap-2 text-xs ${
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
                <span className="font-black text-red-200 tracking-tight flex items-center gap-1 text-[11px] sm:text-xs">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>🚨 DANGER: HAND DETECTED!</span>
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  <span className="font-bold text-white tracking-tight flex items-center gap-1 text-[11px] sm:text-xs">
                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
                    <span>FabFlow</span>
                  </span>
                </div>
                <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                  ⚡ 0ms
                </span>
              </>
            )}
          </div>

          {/* iOS Right Status Icons (Offline/Online PWA indicator, Turbo Switch, WiFi, Battery) */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-300 shrink-0">
            {/* PWA Offline / Online Readiness Pill */}
            <div
              className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                isOnline
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-amber-500/20 border-amber-500/50 text-amber-300 animate-pulse'
              }`}
            >
              {isOnline ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="hidden sm:inline">PWA Ready</span>
                </>
              ) : (
                <>
                  <HardDrive className="w-3 h-3 text-amber-400" />
                  <span>Offline</span>
                </>
              )}
            </div>

            {setTurboSpeed && (
              <button
                type="button"
                onClick={() => setTurboSpeed(!turboSpeed)}
                className={`ios-button flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold border transition-all cursor-pointer ${
                  turboSpeed
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-sm'
                    : 'bg-slate-800/80 border-slate-700 text-slate-400'
                }`}
                title="Toggle Instant 0ms Fast Processing Cache"
              >
                <Zap className={`w-3 h-3 ${turboSpeed ? 'text-amber-400 fill-amber-400' : ''}`} />
                <span className="hidden md:inline">Turbo</span>
              </button>
            )}

            <div className="flex items-center gap-1 text-slate-400">
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
              )}
              <BatteryCharging className="w-4 h-4 text-emerald-400" />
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
      <div className="bg-neutral-950/90 backdrop-blur-2xl border-b border-white/10 text-slate-100 shadow-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand & Subtitle */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center shadow-lg shadow-orange-500/20 text-white font-black text-lg sm:text-xl tracking-tight border border-white/20">
              FF
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-sm sm:text-base md:text-lg text-white tracking-tight truncate">
                  FabFlow Studio
                </h1>
                <span className="text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold tracking-wide shrink-0">
                  iOS
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-400 truncate hidden xs:block">
                CNC • Laser • Vinyl • UV/DTF
              </p>
            </div>
          </div>

          {/* Machine Badges Status (Desktop) */}
          <div className="hidden xl:flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-neutral-900/80 border border-white/10 text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>CNC</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-neutral-900/80 border border-white/10 text-slate-300">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Laser</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-neutral-900/80 border border-white/10 text-slate-300">
              <Scissors className="w-3.5 h-3.5 text-amber-400" />
              <span>Vinyl</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-neutral-900/80 border border-white/10 text-slate-300">
              <Printer className="w-3.5 h-3.5 text-purple-400" />
              <span>UV / DTF</span>
            </div>
          </div>

          {/* Actions & iOS Segmented Language Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* All Hubs Quick Menu Button */}
            <button
              type="button"
              id="all-hubs-menu-btn"
              onClick={() => setIsAllModulesSheetOpen(true)}
              className="ios-button flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-neutral-900 border border-white/15 hover:border-amber-500/50 text-slate-300 hover:text-white text-xs font-semibold shadow-sm cursor-pointer"
              title="View All 12 Machine Hubs & Tools"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Hubs ({tabs.length})</span>
            </button>

            {/* Install App Button */}
            <button
              type="button"
              id="install-app-header-btn"
              onClick={() => setIsInstallModalOpen(true)}
              className="ios-button flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/25 transition-all cursor-pointer animate-pulse shrink-0"
              title="Install FabFlow to Home Screen"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden xs:inline">{language === 'hi' ? 'इंस्टॉल' : 'Install'}</span>
            </button>

            {/* Language Switcher */}
            <div className="flex items-center bg-neutral-900/90 border border-white/15 rounded-xl p-0.5 text-xs shadow-inner">
              {(
                [
                  { id: 'hinglish', label: 'Hing' },
                  { id: 'hi', label: 'हिंदी' },
                  { id: 'en', label: 'EN' },
                ] as const
              ).map((lang) => {
                const isSelected = language === lang.id;
                return (
                  <button
                    key={lang.id}
                    id={`lang-${lang.id}-btn`}
                    onClick={() => setLanguage(lang.id)}
                    className={`ios-button px-2 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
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

        {/* Desktop Top Segmented Pill Bar (Smooth Horizontal Scroll with Auto Center) */}
        <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
          <nav
            ref={desktopNavRef}
            className="flex space-x-1.5 overflow-x-auto py-1 scrollbar-none scroll-smooth touch-pan-x"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`ios-button flex items-center gap-2 px-3 py-1.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 font-bold'
                      : 'text-slate-300 hover:bg-neutral-900/80 hover:text-white border border-transparent hover:border-white/10'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider ${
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

      {/* iOS Mobile Floating Bottom Navigation Bar (100% Smooth Horizontal Swipe & Scroll) */}
      <div className="md:hidden fixed bottom-2.5 left-2 right-2 z-50">
        <div className="relative bg-neutral-950/95 backdrop-blur-3xl border border-white/20 rounded-3xl p-1 shadow-2xl shadow-black/90 ring-1 ring-white/10 flex items-center">
          {/* Scroll Left Arrow Nudge */}
          <button
            type="button"
            onClick={() => scrollMobileNav('left')}
            className="p-1 text-slate-400 hover:text-white active:scale-90 transition-transform cursor-pointer shrink-0 bg-neutral-900/80 rounded-full border border-white/10 mr-0.5"
            aria-label="Scroll Tabs Left"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {/* Smooth Horizontal Scrollable Tabs Container */}
          <div
            ref={mobileNavRef}
            className="flex-1 flex items-center gap-1.5 overflow-x-auto scrollbar-none scroll-smooth touch-pan-x px-1 py-0.5"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`mobile-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`ios-button shrink-0 min-w-[68px] sm:min-w-[76px] flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition-all cursor-pointer relative ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/30 ring-1 ring-white/40'
                      : 'text-slate-300 hover:text-white bg-neutral-900/60 border border-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                  <span className="text-[9.5px] font-bold tracking-tight leading-tight whitespace-nowrap">
                    {tab.shortLabel}
                  </span>
                  {tab.badge && !isActive && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-neutral-950 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Scroll Right Arrow Nudge */}
          <button
            type="button"
            onClick={() => scrollMobileNav('right')}
            className="p-1 text-slate-400 hover:text-white active:scale-90 transition-transform cursor-pointer shrink-0 bg-neutral-900/80 rounded-full border border-white/10 ml-0.5"
            aria-label="Scroll Tabs Right"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {/* Quick Hubs Grid Icon */}
          <button
            type="button"
            onClick={() => setIsAllModulesSheetOpen(true)}
            className="p-2 ml-1 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/40 active:scale-95 transition-transform cursor-pointer shrink-0"
            title="All Hubs"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick All Modules Bottom Sheet Modal (Lists all 12 modules clearly) */}
      {isAllModulesSheetOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
          <div className="bg-neutral-900 border border-white/20 rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <LayoutGrid className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">
                    {language === 'hi' ? 'सभी 12 टूल्स और हब' : 'All 12 Machine Hubs & Tools'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {language === 'hi' ? 'किसी भी टूल को तुरंत खोलने के लिए टैप करें' : 'Tap any module to jump instantly'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAllModulesSheetOpen(false)}
                className="p-1.5 rounded-full bg-neutral-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isCurrent = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsAllModulesSheetOpen(false);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                      isCurrent
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                        : 'bg-neutral-950/80 border-white/10 hover:border-amber-500/40 text-slate-200 hover:bg-neutral-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-xl ${isCurrent ? 'bg-slate-950 text-amber-400' : 'bg-neutral-900 text-amber-400 border border-white/10'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {tab.badge && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${isCurrent ? 'bg-slate-950 text-amber-300' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
                          {tab.badge}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className={`font-bold text-xs block ${isCurrent ? 'text-slate-950 font-black' : 'text-white'}`}>
                        {tab.label}
                      </span>
                      <span className={`text-[10px] line-clamp-2 mt-0.5 ${isCurrent ? 'text-slate-900' : 'text-slate-400'}`}>
                        {tab.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Install App Popup Modal */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        language={language}
      />
    </header>
  );
};

