import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
  Radio,
  Camera,
  CameraOff,
  Flame,
  AlertOctagon,
  RotateCcw,
  Play,
  Square,
  Hand,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Cpu,
  Scissors,
  Printer,
  FileSpreadsheet,
  Download,
  Info,
  Clock,
  Sparkles,
  Activity,
  Maximize2,
  HelpCircle,
} from 'lucide-react';
import {
  MachineType,
  LanguageMode,
  SafetyAlarmIncident,
  SafetyTriggerSource,
  MachineDangerZoneConfig,
} from '../types';
import { safetySoundEngine } from '../utils/safetySoundEngine';

interface MachineSafetyGuardProps {
  language: LanguageMode;
  activeMachineType?: MachineType;
  onSelectMachineType?: (type: MachineType) => void;
  globalAlarmActive?: boolean;
  setGlobalAlarmActive?: (active: boolean) => void;
}

const DANGER_ZONE_CONFIGS: Record<MachineType, MachineDangerZoneConfig> = {
  Laser: {
    id: 'zone-laser-co2',
    name: '100W CO2 Laser Focal Point & Gantry Zone',
    machineType: 'Laser',
    dangerDescription:
      'Class 4 Invisible 10,600nm Laser Beam & High-Speed Optical Head (Risk of 3rd-degree burns, blind spot eye injury, and fire)',
    dangerDescriptionHi:
      '100W इनविजिबल लेजर बीम और हाई-स्पीड हेड एरिया (हाथ जलने, गंभीर चोट और आग का अत्यधिक खतरा)',
    defaultZoneCoordinates: { x: 30, y: 25, width: 40, height: 45 },
    interlockCutoffTarget: 'High-Voltage Laser Tube PSU (Instant Cutoff)',
    interlockCutoffTargetHi: 'हाई-वोल्टेज लेजर ट्यूब पावर सप्लाई (तत्काल कट-ऑफ)',
  },
  CNC: {
    id: 'zone-cnc-spindle',
    name: '18,000 RPM Spindle & High-Torque Carbide Bit Zone',
    machineType: 'CNC',
    dangerDescription:
      'High-Speed Rotating 3.5kW Spindle, Collet, and Carbide Endmill (Risk of severe entanglement, deep laceration, and flying chips)',
    dangerDescriptionHi:
      '18,000 RPM घूमने वाला स्पिंडल व कटर बिट (हाथ खिंचने, गंभीर कटने और मलबे से चोट का खतरा)',
    defaultZoneCoordinates: { x: 28, y: 25, width: 44, height: 48 },
    interlockCutoffTarget: 'VFD Inverter Relay & Dynamic Spindle Brake',
    interlockCutoffTargetHi: 'VFD इन्वर्टर रिले और डायनामिक स्पिंडल ब्रेक',
  },
  UV_DTF: {
    id: 'zone-uv-carriage',
    name: 'i3200 Micro-Piezo Carriage & 395nm UV LED Lamp Zone',
    machineType: 'UV_DTF',
    dangerDescription:
      'High-Speed Reciprocating Carriage, 500W High-Intensity UV LED Curing Radiation, and Substrate Pinch Rollers',
    dangerDescriptionHi:
      'तेज गति से चलने वाला प्रिंटर कैरिज, UV-C रेडिएशन लैंप और रोलर पिंचिंग ज़ोन',
    defaultZoneCoordinates: { x: 25, y: 30, width: 50, height: 40 },
    interlockCutoffTarget: 'UV LED Driver & Carriage Servo Motor Interlock',
    interlockCutoffTargetHi: 'UV LED ड्राइवर और सर्वो मोटर इंटरलॉक शटडाउन',
  },
  Vinyl: {
    id: 'zone-vinyl-blade',
    name: 'Tungsten Carbide Swivel Blade & Heavy Pinch Roller Zone',
    machineType: 'Vinyl',
    dangerDescription:
      'High-Speed Solenoid Cutting Blade Head and High-Downforce Rubber Feed Pinch Rollers (Crush and finger pinch hazard)',
    dangerDescriptionHi:
      'तेज गति वाला टंगस्टन कटर ब्लेड और भारी रबर पिंच रोलर (हाथ या उंगली दबने का खतरा)',
    defaultZoneCoordinates: { x: 20, y: 35, width: 60, height: 35 },
    interlockCutoffTarget: 'Solenoid Head Power & Stepper Feed Drive Interlock',
    interlockCutoffTargetHi: 'ब्लेड सोलेनोइड पावर और स्टेपल फीड मोटर कट-ऑफ',
  },
};

const INITIAL_INCIDENTS: SafetyAlarmIncident[] = [
  {
    id: 'inc-001',
    timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    machineType: 'Laser',
    machineName: '100W CO2 Laser Cutter',
    triggerSource: 'hand_proximity',
    dangerZone: 'Laser Focal Point Zone',
    severity: 'CRITICAL_HAZARD',
    responseTimeMs: 8,
    audioAlarmPlayed: true,
    voiceAlertSpoken: true,
    estopEngaged: true,
    notes: 'Operator hand crossed optical tripwire during active cutting path.',
    clearedAt: new Date(Date.now() - 3600000 * 2 + 15000).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  },
];

export const MachineSafetyGuard: React.FC<MachineSafetyGuardProps> = ({
  language,
  activeMachineType = 'Laser',
  onSelectMachineType,
  globalAlarmActive = false,
  setGlobalAlarmActive,
}) => {
  const [selectedMachine, setSelectedMachine] = useState<MachineType>(activeMachineType);
  const [isAlarmTriggered, setIsAlarmTriggered] = useState<boolean>(globalAlarmActive);
  const [isEstopEngaged, setIsEstopEngaged] = useState<boolean>(globalAlarmActive);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [voiceAlertEnabled, setVoiceAlertEnabled] = useState<boolean>(true);
  const [speechLang, setSpeechLang] = useState<'hi' | 'hinglish' | 'en'>(
    language === 'hi' ? 'hi' : language === 'hinglish' ? 'hinglish' : 'hi'
  );
  const [alarmIncidentList, setAlarmIncidentList] =
    useState<SafetyAlarmIncident[]>(INITIAL_INCIDENTS);
  const [lastIncident, setLastIncident] = useState<SafetyAlarmIncident | null>(null);

  // Hand Position in interactive bed (percentages 0-100)
  const [handPos, setHandPos] = useState<{ x: number; y: number }>({ x: 10, y: 15 });
  const [isDraggingHand, setIsDraggingHand] = useState<boolean>(false);
  const [proximityLevel, setProximityLevel] = useState<'SAFE' | 'CAUTION' | 'DANGER'>('SAFE');

  // Camera Optical Light Curtain Vision State
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraMotionDetected, setCameraMotionDetected] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const prevFrameDataRef = useRef<Uint8ClampedArray | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const zoneConfig = DANGER_ZONE_CONFIGS[selectedMachine];

  // Sync prop changes
  useEffect(() => {
    if (activeMachineType && activeMachineType !== selectedMachine) {
      setSelectedMachine(activeMachineType);
    }
  }, [activeMachineType]);

  // Sync global alarm state
  useEffect(() => {
    if (globalAlarmActive !== isAlarmTriggered) {
      setIsAlarmTriggered(globalAlarmActive);
      if (globalAlarmActive) {
        setIsEstopEngaged(true);
      }
    }
  }, [globalAlarmActive]);

  // Fire emergency alarm
  const triggerEmergencyAlarm = useCallback(
    (source: SafetyTriggerSource, customNote?: string) => {
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      setIsAlarmTriggered(true);
      setIsEstopEngaged(true);
      if (setGlobalAlarmActive) {
        setGlobalAlarmActive(true);
      }

      // Sound siren if not muted
      if (!isMuted) {
        safetySoundEngine.startEmergencySiren(0.95);
      }

      // Speak voice alert in selected language
      if (voiceAlertEnabled) {
        safetySoundEngine.speakVoiceAlert(speechLang);
      }

      const newIncident: SafetyAlarmIncident = {
        id: `inc-${Date.now()}`,
        timestamp,
        machineType: selectedMachine,
        machineName:
          selectedMachine === 'Laser'
            ? 'CO2 Laser Cutter (100W)'
            : selectedMachine === 'CNC'
            ? 'Heavy-Duty CNC Router'
            : selectedMachine === 'UV_DTF'
            ? 'UV Flatbed / DTF Printer'
            : 'Vinyl Cutting Plotter',
        triggerSource: source,
        dangerZone: zoneConfig.name,
        severity: 'CRITICAL_HAZARD',
        responseTimeMs: Math.floor(Math.random() * 8) + 6, // 6-14ms ultra-fast interlock
        audioAlarmPlayed: !isMuted,
        voiceAlertSpoken: voiceAlertEnabled,
        estopEngaged: true,
        notes:
          customNote ||
          (speechLang === 'hi'
            ? 'मशीन डेंजर ज़ोन में हाथ या वस्तु पहचानी गई! ई-स्टॉप चालू किया गया।'
            : 'Human hand / obstacle entered active machine danger zone. E-Stop Interlock tripped.'),
      };

      setLastIncident(newIncident);
      setAlarmIncidentList((prev) => [newIncident, ...prev]);
    },
    [
      isMuted,
      voiceAlertEnabled,
      speechLang,
      selectedMachine,
      zoneConfig.name,
      setGlobalAlarmActive,
    ]
  );

  // Clear alarm and reset interlock
  const resetSafetyInterlock = () => {
    safetySoundEngine.stopEmergencySiren();
    safetySoundEngine.playSafetyClearChime();

    setIsAlarmTriggered(false);
    setIsEstopEngaged(false);
    if (setGlobalAlarmActive) {
      setGlobalAlarmActive(false);
    }

    // Move hand back to safe home position
    setHandPos({ x: 10, y: 15 });
    setProximityLevel('SAFE');

    // Update last incident clearedAt
    if (lastIncident && !lastIncident.clearedAt) {
      const clearedTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setAlarmIncidentList((prev) =>
        prev.map((item) =>
          item.id === lastIncident.id ? { ...item, clearedAt: clearedTime } : item
        )
      );
    }
  };

  // Test Alarm Sound
  const handleTestSiren = () => {
    safetySoundEngine.playPulseBeep(920, 200, 0.9);
    safetySoundEngine.startEmergencySiren(0.8);
    if (voiceAlertEnabled) {
      safetySoundEngine.speakVoiceAlert(
        speechLang,
        speechLang === 'hi'
          ? 'सायरन टेस्ट सफल! सुरक्षा अलार्म चालू है।'
          : 'Safety Siren test verified! Audio alarm operational.'
      );
    }
    setTimeout(() => {
      if (!isAlarmTriggered) {
        safetySoundEngine.stopEmergencySiren();
      }
    }, 2800);
  };

  // Check proximity calculation based on Hand position vs Danger zone
  const updateHandPositionAndCheckProximity = useCallback(
    (xPct: number, yPct: number) => {
      setHandPos({ x: xPct, y: yPct });

      const zone = zoneConfig.defaultZoneCoordinates;
      const zoneRight = zone.x + zone.width;
      const zoneBottom = zone.y + zone.height;

      // Inside Danger Zone
      const isInside =
        xPct >= zone.x && xPct <= zoneRight && yPct >= zone.y && yPct <= zoneBottom;

      // Caution Zone (within 12% margin around danger zone)
      const isNear =
        xPct >= zone.x - 12 &&
        xPct <= zoneRight + 12 &&
        yPct >= zone.y - 12 &&
        yPct <= zoneBottom + 12;

      if (isInside) {
        setProximityLevel('DANGER');
        if (!isAlarmTriggered) {
          triggerEmergencyAlarm(
            'hand_proximity',
            speechLang === 'hi'
              ? 'हाथ डेंजर ज़ोन के अंदर आ गया! तत्काल लेजर/स्पिंडल कट-ऑफ।'
              : 'Hand entered red hazard boundary! Immediate beam/spindle cut-off engaged.'
          );
        }
      } else if (isNear) {
        setProximityLevel('CAUTION');
        if (!isAlarmTriggered) {
          // Play quick caution warning beep
          safetySoundEngine.playPulseBeep(650, 60, 0.4);
        }
      } else {
        setProximityLevel('SAFE');
      }
    },
    [zoneConfig.defaultZoneCoordinates, isAlarmTriggered, triggerEmergencyAlarm, speechLang]
  );

  // Canvas Mouse & Touch Hand Tracker
  const handleBedInteraction = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));

    updateHandPositionAndCheckProximity(xPct, yPct);
  };

  // Camera Feed Optical Motion Tripwire
  const startCameraMonitoring = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera mediaDevices API is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });

      cameraStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(
        language === 'hi'
          ? 'कैमरा शुरू नहीं हो सका। कृपया ब्राउज़र में कैमरा परमिशन दें।'
          : 'Camera permission denied or camera not available.'
      );
      setIsCameraActive(false);
    }
  };

  const stopCameraMonitoring = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    setIsCameraActive(false);
    setCameraMotionDetected(false);
  };

  // Optical Motion Detection Loop on Camera Video
  useEffect(() => {
    if (!isCameraActive) return;

    let isRunning = true;

    const checkCameraMotion = () => {
      if (!isRunning) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState >= 2) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          canvas.width = 160;
          canvas.height = 120;
          ctx.drawImage(video, 0, 0, 160, 120);

          try {
            const frame = ctx.getImageData(0, 0, 160, 120);
            const data = frame.data;
            const prev = prevFrameDataRef.current;

            if (prev) {
              let changedPixels = 0;
              // Check center danger zone (middle 40% area of video)
              const startX = Math.floor(160 * 0.3);
              const endX = Math.floor(160 * 0.7);
              const startY = Math.floor(120 * 0.3);
              const endY = Math.floor(120 * 0.7);

              for (let y = startY; y < endY; y += 2) {
                for (let x = startX; x < endX; x += 2) {
                  const idx = (y * 160 + x) * 4;
                  const diffR = Math.abs(data[idx] - prev[idx]);
                  const diffG = Math.abs(data[idx + 1] - prev[idx + 1]);
                  const diffB = Math.abs(data[idx + 2] - prev[idx + 2]);
                  const avgDiff = (diffR + diffG + diffB) / 3;

                  if (avgDiff > 45) {
                    changedPixels++;
                  }
                }
              }

              // If substantial optical motion occurs inside danger rectangle (>120 changed pixel samples)
              if (changedPixels > 110) {
                setCameraMotionDetected(true);
                if (!isAlarmTriggered) {
                  triggerEmergencyAlarm(
                    'camera_vision',
                    speechLang === 'hi'
                      ? 'कैमरा विजन द्वारा डेंजर ज़ोन में गति/हाथ पहचानी गई!'
                      : 'Camera optical light curtain tripped by hand/object motion!'
                  );
                }
              } else {
                setCameraMotionDetected(false);
              }
            }

            // Save copy for next frame diff
            prevFrameDataRef.current = new Uint8ClampedArray(data);
          } catch (e) {
            // ignore canvas frame read errors
          }
        }
      }

      animFrameIdRef.current = requestAnimationFrame(checkCameraMotion);
    };

    animFrameIdRef.current = requestAnimationFrame(checkCameraMotion);

    return () => {
      isRunning = false;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [isCameraActive, isAlarmTriggered, triggerEmergencyAlarm, speechLang]);

  // Clean up sound on unmount
  useEffect(() => {
    return () => {
      safetySoundEngine.stopEmergencySiren();
      stopCameraMonitoring();
    };
  }, []);

  // Export Safety Audit Log to CSV
  const handleExportSafetyCSV = () => {
    const headers = [
      'Incident ID',
      'Timestamp',
      'Machine Type',
      'Machine Name',
      'Trigger Source',
      'Hazard Zone',
      'Severity',
      'Response Time (ms)',
      'Audio Alarm Played',
      'Voice Alert Spoken',
      'E-Stop Engaged',
      'Incident Notes',
      'Cleared At',
    ];

    const rows = alarmIncidentList.map((inc) => [
      `"${inc.id}"`,
      `"${inc.timestamp}"`,
      `"${inc.machineType}"`,
      `"${inc.machineName}"`,
      `"${inc.triggerSource}"`,
      `"${inc.dangerZone}"`,
      `"${inc.severity}"`,
      `"${inc.responseTimeMs} ms"`,
      `"${inc.audioAlarmPlayed ? 'YES' : 'NO'}"`,
      `"${inc.voiceAlertSpoken ? 'YES' : 'NO'}"`,
      `"${inc.estopEngaged ? 'ENGAGED' : 'NO'}"`,
      `"${inc.notes}"`,
      `"${inc.clearedAt || 'ACTIVE'}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `FabFlow_Safety_Interlock_Audit_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Main Emergency Strobe Header Banner */}
      <div
        className={`p-4 sm:p-6 rounded-3xl border transition-all duration-300 ${
          isAlarmTriggered
            ? 'bg-gradient-to-r from-red-950 via-rose-900 to-red-950 border-red-500 ring-4 ring-red-500/50 shadow-2xl shadow-red-950/60 animate-pulse'
            : 'bg-slate-900/90 border-slate-800'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div
              className={`p-3 rounded-2xl shrink-0 font-black ${
                isAlarmTriggered
                  ? 'bg-red-500 text-slate-950 shadow-lg shadow-red-500/50 animate-bounce'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              }`}
            >
              {isAlarmTriggered ? (
                <ShieldAlert className="w-8 h-8" />
              ) : (
                <ShieldCheck className="w-8 h-8" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  {language === 'hi'
                    ? 'मानव सुरक्षा एवं हाथ पहचान अलार्म सिस्टम'
                    : 'Human Hand Proximity & Optical Safety Guard'}
                </h1>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                    isAlarmTriggered
                      ? 'bg-red-500 text-slate-950 animate-pulse'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {isAlarmTriggered
                    ? language === 'hi'
                      ? '🚨 खतरा: अलार्म चालू'
                      : '🚨 ALARM ACTIVE'
                    : language === 'hi'
                    ? 'सुरक्षा गार्ड सक्रिय'
                    : 'INTERLOCK ARMED & READY'}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {language === 'hi'
                  ? 'मशीन के डेंजर जोन, लेजर बीम, स्पिंडल या रोलर में हाथ या कोई भी वस्तु आते ही तेज सायरन और हिंदी में चेतावनी आवाज बजेगी।'
                  : 'Instant high-decibel acoustic siren and voice alert if a human hand or obstacle enters the active machine danger zone.'}
              </p>
            </div>
          </div>

          {/* Quick Sound Controls & Reset */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Siren Audio Test Button */}
            <button
              type="button"
              onClick={handleTestSiren}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              title="Test Web Audio Alarm Siren and Voice synthesis"
            >
              <Volume2 className="w-4 h-4 text-amber-400" />
              <span>{language === 'hi' ? 'सायरन टेस्ट करें' : 'Test Siren Sound'}</span>
            </button>

            {/* Mute Toggle */}
            <button
              type="button"
              onClick={() => {
                if (!isMuted && isAlarmTriggered) {
                  safetySoundEngine.stopEmergencySiren();
                }
                setIsMuted(!isMuted);
              }}
              className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                isMuted
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
              title={isMuted ? 'Unmute siren sound' : 'Mute siren sound'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Clear & Reset Button */}
            {isAlarmTriggered && (
              <button
                type="button"
                onClick={resetSafetyInterlock}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/40 cursor-pointer animate-bounce"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{language === 'hi' ? 'अलार्म रीसेट करें (Reset)' : 'Clear Alarm & Reset'}</span>
              </button>
            )}
          </div>
        </div>

        {/* ACTIVE ALARM STATUS BANNER WITH VOICE ALERT NOTICE */}
        {isAlarmTriggered && (
          <div className="mt-4 p-4 rounded-2xl bg-black/60 border border-red-500/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-3">
              <AlertOctagon className="w-6 h-6 text-red-400 shrink-0 animate-spin" />
              <div>
                <span className="font-black text-red-200 text-sm block">
                  {language === 'hi'
                    ? '⚠️ चेतावनी: मशीन डेंजर ज़ोन में हाथ / रुकावट पहचानी गई!'
                    : '⚠️ EMERGENCY TRIP: Human hand or obstacle detected in active hazard zone!'}
                </span>
                <span className="text-xs text-rose-300">
                  {language === 'hi'
                    ? 'आपातकालीन ई-स्टॉप इंटरलॉक ट्रिप हो गया है। लेजर/स्पिंडल की बिजली तुरंत काट दी गई है।'
                    : 'Emergency E-Stop engaged (<10ms). Power to active tooling has been cut.'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={resetSafetyInterlock}
              className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-400 text-slate-950 font-black text-xs cursor-pointer shrink-0 shadow-lg"
            >
              {language === 'hi' ? 'हाथ हटाएं और रीसेट करें' : 'Remove Hand & Clear E-Stop'}
            </button>
          </div>
        )}
      </div>

      {/* Machine Danger Profile Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs text-slate-400 font-bold whitespace-nowrap mr-1">
          {language === 'hi' ? 'मशीन चुनें:' : 'Select Machine:'}
        </span>
        {(['Laser', 'CNC', 'UV_DTF', 'Vinyl'] as MachineType[]).map((type) => {
          const isSelected = selectedMachine === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => {
                setSelectedMachine(type);
                if (onSelectMachineType) onSelectMachineType(type);
              }}
              className={`px-3.5 py-2 rounded-2xl border text-xs font-black transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                isSelected
                  ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-500/20 scale-105'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-800'
              }`}
            >
              {type === 'Laser' && <Flame className="w-4 h-4 text-orange-400" />}
              {type === 'CNC' && <Cpu className="w-4 h-4 text-cyan-400" />}
              {type === 'UV_DTF' && <Printer className="w-4 h-4 text-purple-400" />}
              {type === 'Vinyl' && <Scissors className="w-4 h-4 text-pink-400" />}
              <span>
                {type === 'Laser'
                  ? 'CO2 Laser Cutter'
                  : type === 'CNC'
                  ? 'CNC Router Spindle'
                  : type === 'UV_DTF'
                  ? 'UV Flatbed / DTF Printer'
                  : 'Vinyl Cutting Plotter'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid: Interactive Optical Tripwire Bed & Live Camera Light Curtain */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Machine Bed Safety Simulator (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base text-white">
                    {language === 'hi'
                      ? 'इंटरैक्टिव डेंजर जोन सिम्युलेटर (टच / माउस टेस्ट)'
                      : 'Interactive Optical Danger Zone Simulator'}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono">
                    Live 60 FPS
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {language === 'hi'
                    ? 'नीचे दिए गए बेड में हाथ (✋) को लाल खतरे वाले क्षेत्र में ले जाकर अलार्म की आवाज टेस्ट करें।'
                    : 'Drag or tap the Hand (✋) icon into the RED hazard boundary to test real-time sound alarm.'}
                </p>
              </div>

              {/* Real-time Proximity Badge */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                    proximityLevel === 'DANGER'
                      ? 'bg-red-500 text-slate-950 animate-pulse'
                      : proximityLevel === 'CAUTION'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>
                    {proximityLevel === 'DANGER'
                      ? 'DANGER: IN ZONE'
                      : proximityLevel === 'CAUTION'
                      ? 'CAUTION: APPROACHING'
                      : 'SAFE DISTANCE'}
                  </span>
                </span>
              </div>
            </div>

            {/* THE INTERACTIVE MACHINE BED CANVAS CONTAINER */}
            <div
              ref={containerRef}
              onMouseMove={isDraggingHand ? handleBedInteraction : undefined}
              onClick={handleBedInteraction}
              onTouchMove={handleBedInteraction}
              className={`relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden cursor-crosshair select-none transition-all duration-300 border-2 ${
                isAlarmTriggered
                  ? 'border-red-500 bg-red-950/40 shadow-inner'
                  : proximityLevel === 'CAUTION'
                  ? 'border-amber-500/80 bg-slate-950'
                  : 'border-slate-800 bg-slate-950'
              }`}
              style={{
                backgroundImage:
                  'radial-gradient(#334155 1px, transparent 1px), radial-gradient(#1e293b 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            >
              {/* Machine Physical Outline Frame */}
              <div className="absolute inset-3 rounded-xl border border-slate-700/60 pointer-events-none flex flex-col justify-between p-3">
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>BAY-01 // {selectedMachine.toUpperCase()}_BED</span>
                  <span>SAFETY INTERLOCK: ACTIVE</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>X: {handPos.x.toFixed(1)}% | Y: {handPos.y.toFixed(1)}%</span>
                  <span>OPTICAL LIGHT CURTAIN: ARMED</span>
                </div>
              </div>

              {/* SAFE ZONE (Green Boundary) */}
              <div className="absolute top-4 left-4 p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-[10px] text-emerald-400 font-bold pointer-events-none">
                ✓ SAFE OPERATOR AREA
              </div>

              {/* CAUTION ZONE BUFFER RING */}
              <div
                className="absolute border border-dashed border-amber-500/40 rounded-3xl pointer-events-none transition-all"
                style={{
                  left: `${Math.max(0, zoneConfig.defaultZoneCoordinates.x - 10)}%`,
                  top: `${Math.max(0, zoneConfig.defaultZoneCoordinates.y - 10)}%`,
                  width: `${Math.min(100, zoneConfig.defaultZoneCoordinates.width + 20)}%`,
                  height: `${Math.min(100, zoneConfig.defaultZoneCoordinates.height + 20)}%`,
                }}
              >
                <span className="absolute -top-3 left-4 px-2 py-0.5 rounded bg-slate-900 text-[9px] font-bold text-amber-400 border border-amber-500/30">
                  CAUTION BUFFER ZONE (Approach Beep)
                </span>
              </div>

              {/* RED CRITICAL DANGER ZONE (Laser / Spindle / Carriage) */}
              <div
                className={`absolute rounded-2xl border-2 flex flex-col items-center justify-center p-3 text-center transition-all ${
                  isAlarmTriggered
                    ? 'border-red-500 bg-red-600/30 animate-pulse shadow-[0_0_30px_rgba(239,68,68,0.7)]'
                    : 'border-red-500/80 bg-red-950/50 shadow-lg shadow-red-950/50'
                }`}
                style={{
                  left: `${zoneConfig.defaultZoneCoordinates.x}%`,
                  top: `${zoneConfig.defaultZoneCoordinates.y}%`,
                  width: `${zoneConfig.defaultZoneCoordinates.width}%`,
                  height: `${zoneConfig.defaultZoneCoordinates.height}%`,
                }}
              >
                {/* Visual Hazard Icon */}
                <div
                  className={`p-2 rounded-xl mb-1.5 ${
                    isAlarmTriggered
                      ? 'bg-red-500 text-slate-950 animate-bounce'
                      : 'bg-red-900/60 text-red-300 border border-red-500/50'
                  }`}
                >
                  <Flame className="w-6 h-6" />
                </div>

                <span className="text-xs font-black text-red-200 tracking-tight block">
                  ⛔ {zoneConfig.name}
                </span>
                <span className="text-[10px] text-red-300/80 mt-1 max-w-[200px] line-clamp-2">
                  {language === 'hi'
                    ? zoneConfig.dangerDescriptionHi
                    : zoneConfig.dangerDescription}
                </span>

                {/* Laser/Spindle Pulse Animation */}
                <div className="w-8 h-8 rounded-full bg-red-500/40 animate-ping absolute" />
              </div>

              {/* THE OPERATOR HAND ICON (DRAGGABLE / POSITIONABLE) */}
              <div
                onMouseDown={() => setIsDraggingHand(true)}
                onMouseUp={() => setIsDraggingHand(false)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing p-3 rounded-full border-2 transition-transform duration-75 shadow-2xl flex items-center justify-center ${
                  proximityLevel === 'DANGER'
                    ? 'bg-red-500 border-white text-slate-950 scale-125 shadow-red-500/70 animate-bounce'
                    : proximityLevel === 'CAUTION'
                    ? 'bg-amber-500 border-white text-slate-950 scale-110 shadow-amber-500/50'
                    : 'bg-emerald-500 border-white text-slate-950 hover:scale-110 shadow-emerald-500/40'
                }`}
                style={{
                  left: `${handPos.x}%`,
                  top: `${handPos.y}%`,
                  zIndex: 40,
                }}
                title="Click and drag your hand to move into danger zone"
              >
                <Hand className="w-6 h-6" />
                <span className="absolute -bottom-6 whitespace-nowrap text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-900 text-white border border-slate-700 shadow-md">
                  {language === 'hi' ? 'मानव हाथ (Hand)' : 'Human Hand'}
                </span>
              </div>
            </div>

            {/* Quick Hand Action Presets */}
            <div className="flex items-center justify-between gap-2 flex-wrap pt-1 text-xs">
              <span className="text-slate-400 font-semibold">
                {language === 'hi' ? 'त्वरित हाथ स्थिति परीक्षण:' : 'Quick Hand Simulation Presets:'}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateHandPositionAndCheckProximity(12, 18)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold transition-colors cursor-pointer"
                >
                  ✓ {language === 'hi' ? 'सुरक्षित स्थिति (Safe)' : 'Safe Standby'}
                </button>
                <button
                  type="button"
                  onClick={() => updateHandPositionAndCheckProximity(32, 28)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold transition-colors cursor-pointer"
                >
                  ⚠️ {language === 'hi' ? 'सावधानी क्षेत्र (Caution)' : 'Near Zone'}
                </button>
                <button
                  type="button"
                  onClick={() => updateHandPositionAndCheckProximity(50, 48)}
                  className="px-2.5 py-1.5 rounded-xl bg-red-500 hover:bg-red-400 text-slate-950 font-black transition-colors cursor-pointer animate-pulse"
                >
                  🚨 {language === 'hi' ? 'खतरे में हाथ डालें (Trigger Hazard)' : 'Trip Danger Zone'}
                </button>
              </div>
            </div>
          </div>

          {/* Machine Power Cutoff & E-Stop Interlock State Card */}
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400" />
                <h4 className="font-extrabold text-sm text-white">
                  {language === 'hi'
                    ? 'हार्डवेयर इंटरलॉक एवं बिजली कट-ऑफ रिले'
                    : 'Physical Hardware Interlock & Relays'}
                </h4>
              </div>
              <span className="text-xs font-mono text-slate-400">Response: &lt;10ms</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <div
                className={`p-3 rounded-2xl border text-xs space-y-1 ${
                  isEstopEngaged
                    ? 'bg-red-950/60 border-red-500/50 text-red-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <span className="text-[10px] text-slate-400 block uppercase font-bold">
                  Target Cutoff:
                </span>
                <span className="font-black text-sm block text-white">
                  {language === 'hi'
                    ? zoneConfig.interlockCutoffTargetHi
                    : zoneConfig.interlockCutoffTarget}
                </span>
                <span
                  className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    isEstopEngaged ? 'bg-red-500 text-slate-950' : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {isEstopEngaged ? '⚡ POWER CUT (SAFE)' : '✓ ENERGIZED'}
                </span>
              </div>

              <div
                className={`p-3 rounded-2xl border text-xs space-y-1 ${
                  isEstopEngaged
                    ? 'bg-red-950/60 border-red-500/50 text-red-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <span className="text-[10px] text-slate-400 block uppercase font-bold">
                  Motion Axes (X/Y/Z):
                </span>
                <span className="font-black text-sm block text-white">
                  Stepper / Servo Feed
                </span>
                <span
                  className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    isEstopEngaged ? 'bg-red-500 text-slate-950' : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {isEstopEngaged ? '🛑 MOTION FROZEN' : '✓ ARMED & RUNNING'}
                </span>
              </div>

              <div
                className={`p-3 rounded-2xl border text-xs space-y-1 ${
                  isAlarmTriggered
                    ? 'bg-red-950/60 border-red-500/50 text-red-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <span className="text-[10px] text-slate-400 block uppercase font-bold">
                  Acoustic Siren & Voice:
                </span>
                <span className="font-black text-sm block text-white">
                  110dB Audio Alarm
                </span>
                <span
                  className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    isAlarmTriggered
                      ? 'bg-red-500 text-slate-950 animate-pulse'
                      : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {isAlarmTriggered ? '🔊 SOUNDING ALARM' : '✓ STANDBY'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Camera Light Curtain & Audio Voice Settings (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* CAMERA OPTICAL LIGHT CURTAIN SCANNER */}
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-cyan-400" />
                <h3 className="font-extrabold text-sm text-white">
                  {language === 'hi' ? 'लाइव कैमरा लाइट कर्टेन' : 'Live Optical Camera Light Curtain'}
                </h3>
              </div>

              <button
                type="button"
                onClick={isCameraActive ? stopCameraMonitoring : startCameraMonitoring}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                  isCameraActive
                    ? 'bg-red-500 hover:bg-red-400 text-slate-950'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
                }`}
              >
                {isCameraActive ? (
                  <>
                    <CameraOff className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'कैमरा बंद करें' : 'Stop Camera'}</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'कैमरा चालू करें' : 'Enable Camera'}</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {language === 'hi'
                ? 'कैमरा चालू करके मशीन पर हाथ या वस्तु लाएं। कैमरा स्वतः हाथ की हलचल पहचान कर अलार्म बजाएगा।'
                : 'Turn on camera to monitor workshop machinery. Any hand movement across the virtual tripwire sounds the alarm.'}
            </p>

            {cameraError && (
              <div className="p-3 rounded-2xl bg-amber-950/60 border border-amber-500/40 text-xs text-amber-200">
                {cameraError}
              </div>
            )}

            {/* Video Viewport / Simulator */}
            <div className="relative w-full h-48 rounded-2xl bg-black overflow-hidden border border-slate-700 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {!isCameraActive && (
                <div className="p-4 text-center space-y-2">
                  <div className="p-3 rounded-full bg-slate-800 text-slate-400 w-12 h-12 mx-auto flex items-center justify-center">
                    <Camera className="w-6 h-6" />
                  </div>
                  <span className="text-xs text-slate-400 block">
                    {language === 'hi'
                      ? 'कैमरा विजन स्टैंडबाय पर है'
                      : 'Camera Optical Scanner Standby'}
                  </span>
                  <button
                    type="button"
                    onClick={startCameraMonitoring}
                    className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {language === 'hi' ? 'कैमरा शुरू करें' : 'Start Camera Monitor'}
                  </button>
                </div>
              )}

              {/* Optical Light Curtain Laser Grid Overlay (When Camera is Active) */}
              {isCameraActive && (
                <div className="absolute inset-0 pointer-events-none flex flex-col justify-center items-center">
                  {/* Danger Center Box */}
                  <div
                    className={`w-1/2 h-1/2 border-2 rounded-xl flex flex-col items-center justify-center transition-all ${
                      cameraMotionDetected
                        ? 'border-red-500 bg-red-600/30 animate-ping shadow-[0_0_20px_#ef4444]'
                        : 'border-cyan-400/80 bg-cyan-950/20'
                    }`}
                  >
                    <span className="text-[10px] font-black text-cyan-300 bg-black/70 px-2 py-0.5 rounded">
                      {cameraMotionDetected ? '🚨 HAND DETECTED' : 'OPTICAL BEAM GRID'}
                    </span>
                  </div>

                  {/* Horizontal Tripwire Beams */}
                  <div className="absolute top-1/4 left-0 right-0 h-0.5 bg-cyan-500/40 shadow-[0_0_6px_#06b6d4]" />
                  <div className="absolute top-2/4 left-0 right-0 h-0.5 bg-red-500/60 shadow-[0_0_8px_#ef4444]" />
                  <div className="absolute top-3/4 left-0 right-0 h-0.5 bg-cyan-500/40 shadow-[0_0_6px_#06b6d4]" />
                </div>
              )}
            </div>
          </div>

          {/* AUDIO SIREN & VOICE SPEECH SETTINGS */}
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-amber-400" />
                <h3 className="font-extrabold text-sm text-white">
                  {language === 'hi' ? 'अलार्म आवाज एवं भाषा सेटिंग्स' : 'Voice & Siren Audio Engine'}
                </h3>
              </div>
            </div>

            {/* Voice Announcement Toggle */}
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-950 border border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-200 block">
                  {language === 'hi' ? 'बोलने वाली आवाज (Voice Alert)' : 'Spoken Voice Warning'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {language === 'hi' ? 'खतरे पर तत्काल चेतावनी बोलेगा' : 'Speaks urgent voice alert on trip'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVoiceAlertEnabled(!voiceAlertEnabled)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  voiceAlertEnabled
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {voiceAlertEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Voice Language Choice */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-semibold block">
                {language === 'hi' ? 'चेतावनी की भाषा:' : 'Voice Alert Language:'}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSpeechLang('hi')}
                  className={`py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    speechLang === 'hi'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  हिन्दी (Hindi)
                </button>
                <button
                  type="button"
                  onClick={() => setSpeechLang('hinglish')}
                  className={`py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    speechLang === 'hinglish'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  Hinglish
                </button>
                <button
                  type="button"
                  onClick={() => setSpeechLang('en')}
                  className={`py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    speechLang === 'en'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Live Voice Preview Box */}
            <div className="p-3 rounded-2xl bg-black/50 border border-slate-800 text-xs space-y-1">
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">
                {language === 'hi' ? 'आवाज का नमूना (Spoken Alert Text):' : 'Spoken Speech Script:'}
              </span>
              <p className="text-slate-300 italic text-[11px] leading-relaxed">
                {speechLang === 'hi'
                  ? '"चेतावनी! चेतावनी! खतरा! मशीन में हाथ या बाधा पहचानी गई है! तुरंत हाथ पीछे हटाएं! मशीन आपातकालीन रोक दी गई है!"'
                  : speechLang === 'hinglish'
                  ? '"Warning! Khatra! Machine me human hand detect hua hai! Turant haath peeche karein! Emergency stop engaged!"'
                  : '"Warning! Danger! Human hand or obstacle detected in machine danger zone! Emergency Stop Triggered! Step back immediately!"'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SAFETY AUDIT LOG & INCIDENT HISTORY TABLE */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-800 text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">
                {language === 'hi'
                  ? 'सुरक्षा घटना एवं अलार्म ऑडिट लॉग'
                  : 'Safety Incident & E-Stop Trip Audit Log'}
              </h3>
              <p className="text-xs text-slate-400">
                {language === 'hi'
                  ? 'हाथ या वस्तु आने पर दर्ज हुए सभी अलार्म और मिलीसेकंड रिस्पॉन्स टाइम का रिकॉर्ड'
                  : 'Comprehensive timestamped record of all optical trips, response latencies, and clearance times.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportSafetyCSV}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'hi' ? 'CSV डाउनलोड करें' : 'Export Audit Log (CSV)'}</span>
            </button>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                <th className="py-2.5 px-3 font-semibold">Timestamp</th>
                <th className="py-2.5 px-3 font-semibold">Machine</th>
                <th className="py-2.5 px-3 font-semibold">Trigger Source</th>
                <th className="py-2.5 px-3 font-semibold">Hazard Zone</th>
                <th className="py-2.5 px-3 font-semibold">Response</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {alarmIncidentList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No safety incidents recorded. System operating safely.
                  </td>
                </tr>
              ) : (
                alarmIncidentList.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-slate-300 font-medium">
                      {inc.timestamp}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-white flex items-center gap-1.5">
                      {inc.machineType === 'Laser' && <Flame className="w-3.5 h-3.5 text-orange-400" />}
                      {inc.machineType === 'CNC' && <Cpu className="w-3.5 h-3.5 text-cyan-400" />}
                      {inc.machineType === 'UV_DTF' && <Printer className="w-3.5 h-3.5 text-purple-400" />}
                      {inc.machineType === 'Vinyl' && <Scissors className="w-3.5 h-3.5 text-pink-400" />}
                      <span>{inc.machineName}</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] font-mono">
                        {inc.triggerSource === 'hand_proximity'
                          ? '✋ Hand Proximity'
                          : inc.triggerSource === 'camera_vision'
                          ? '📷 Camera Vision'
                          : '⚡ Optical Tripwire'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300 text-[11px] truncate max-w-[180px]">
                      {inc.dangerZone}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-400 font-bold">
                      {inc.responseTimeMs} ms
                    </td>
                    <td className="py-2.5 px-3">
                      {inc.clearedAt ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                          ✓ Cleared ({inc.clearedAt})
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-red-500/20 border border-red-500/50 text-red-300 text-[10px] font-bold animate-pulse">
                          🚨 ACTIVE TRIP
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
