import React, { useRef, useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Cpu,
  Flame,
  Scissors,
  Printer,
  Compass,
  Layers,
  ZoomIn,
  ShieldAlert,
  AlertOctagon,
} from 'lucide-react';
import { LanguageMode } from '../types';
import { safetySoundEngine } from '../utils/safetySoundEngine';

interface BedSimulatorCanvasProps {
  language: LanguageMode;
}

export const BedSimulatorCanvas: React.FC<BedSimulatorCanvasProps> = ({
  language,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [machineType, setMachineType] = useState<'laser' | 'cnc' | 'vinyl' | 'uv_dtf'>('laser');
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(2);
  const [progress, setProgress] = useState(0);

  // Machine Bed Dimensions (mm)
  const bedConfig = {
    laser: { name: 'CO2 Laser Bed (600 x 400 mm)', width: 600, height: 400, color: '#f43f5e' },
    cnc: { name: 'CNC Router Bed (300 x 180 mm)', width: 300, height: 180, color: '#3b82f6' },
    vinyl: { name: 'Vinyl Plotter Roll (600 x 300 mm)', width: 600, height: 300, color: '#f59e0b' },
    uv_dtf: { name: 'DTF Film Gang Sheet (330 x 480 mm)', width: 330, height: 480, color: '#a855f7' },
  };

  const activeBed = bedConfig[machineType];

  // Toolpath point generator
  const generateToolpaths = () => {
    const pts: { x: number; y: number; type: 'rapid' | 'cut' | 'engrave'; z: number }[] = [];
    const w = activeBed.width;
    const h = activeBed.height;

    // Home
    pts.push({ x: 0, y: 0, type: 'rapid', z: 10 });

    if (machineType === 'laser') {
      // 2 Parts with raster logo & vector perimeter
      pts.push({ x: 40, y: 40, type: 'rapid', z: 0 });
      // Raster scan in part 1
      for (let y = 60; y <= 100; y += 8) {
        pts.push({ x: 60, y, type: 'engrave', z: 0 });
        pts.push({ x: 140, y, type: 'engrave', z: 0 });
      }
      // Vector Cut 1
      pts.push({ x: 40, y: 40, type: 'rapid', z: 0 });
      pts.push({ x: 160, y: 40, type: 'cut', z: 0 });
      pts.push({ x: 160, y: 140, type: 'cut', z: 0 });
      pts.push({ x: 40, y: 140, type: 'cut', z: 0 });
      pts.push({ x: 40, y: 40, type: 'cut', z: 0 });

      // Vector Cut 2
      pts.push({ x: 200, y: 40, type: 'rapid', z: 0 });
      pts.push({ x: 320, y: 40, type: 'cut', z: 0 });
      pts.push({ x: 320, y: 140, type: 'cut', z: 0 });
      pts.push({ x: 200, y: 140, type: 'cut', z: 0 });
      pts.push({ x: 200, y: 40, type: 'cut', z: 0 });
    } else if (machineType === 'cnc') {
      // Pocketing spiral + 2D Contour
      pts.push({ x: 30, y: 30, type: 'rapid', z: 5 });
      pts.push({ x: 30, y: 30, type: 'cut', z: -1.5 });
      pts.push({ x: 120, y: 30, type: 'cut', z: -1.5 });
      pts.push({ x: 120, y: 100, type: 'cut', z: -1.5 });
      pts.push({ x: 30, y: 100, type: 'cut', z: -1.5 });
      pts.push({ x: 30, y: 30, type: 'cut', z: -1.5 });

      // Inner circular pocket
      for (let a = 0; a <= Math.PI * 4; a += 0.2) {
        const r = 5 + (a / (Math.PI * 4)) * 25;
        pts.push({
          x: 75 + Math.cos(a) * r,
          y: 65 + Math.sin(a) * r,
          type: 'cut',
          z: -1.5,
        });
      }
    } else if (machineType === 'vinyl') {
      // Weeding box + Letters
      pts.push({ x: 20, y: 20, type: 'rapid', z: 0 });
      pts.push({ x: 280, y: 20, type: 'cut', z: 0 });
      pts.push({ x: 280, y: 120, type: 'cut', z: 0 });
      pts.push({ x: 20, y: 120, type: 'cut', z: 0 });
      pts.push({ x: 20, y: 20, type: 'cut', z: 0 });

      // Decal shapes
      pts.push({ x: 50, y: 50, type: 'rapid', z: 0 });
      pts.push({ x: 100, y: 90, type: 'cut', z: 0 });
      pts.push({ x: 150, y: 50, type: 'cut', z: 0 });
      pts.push({ x: 100, y: 70, type: 'cut', z: 0 });
      pts.push({ x: 50, y: 50, type: 'cut', z: 0 });
    } else {
      // UV / DTF Print Head Passes
      for (let y = 30; y <= 200; y += 12) {
        pts.push({ x: 30, y, type: 'engrave', z: 0 });
        pts.push({ x: 260, y, type: 'engrave', z: 0 });
      }
    }

    return pts;
  };

  const toolpaths = generateToolpaths();

  // Animation Loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const render = (time: number) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      if (isPlaying) {
        setProgress((prev) => {
          const next = prev + delta * 0.08 * playbackSpeed;
          return next >= 1 ? 0 : next;
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const cw = canvas.width;
          const ch = canvas.height;

          // Clear Canvas
          ctx.fillStyle = '#020617'; // slate-950
          ctx.fillRect(0, 0, cw, ch);

          // Margins & Scale
          const margin = 40;
          const scaleX = (cw - margin * 2) / activeBed.width;
          const scaleY = (ch - margin * 2) / activeBed.height;
          const scale = Math.min(scaleX, scaleY);

          const bedPixelW = activeBed.width * scale;
          const bedPixelH = activeBed.height * scale;
          const originX = (cw - bedPixelW) / 2;
          const originY = (ch - bedPixelH) / 2;

          // Draw Machine Spoilboard / Bed
          ctx.fillStyle = '#0f172a'; // slate-900
          ctx.strokeStyle = '#334155'; // slate-700
          ctx.lineWidth = 1.5;
          ctx.fillRect(originX, originY, bedPixelW, bedPixelH);
          ctx.strokeRect(originX, originY, bedPixelW, bedPixelH);

          // Draw Grid Lines (every 50mm)
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 0.75;
          for (let gx = 0; gx <= activeBed.width; gx += 50) {
            const x = originX + gx * scale;
            ctx.beginPath();
            ctx.moveTo(x, originY);
            ctx.lineTo(x, originY + bedPixelH);
            ctx.stroke();
          }
          for (let gy = 0; gy <= activeBed.height; gy += 50) {
            const y = originY + gy * scale;
            ctx.beginPath();
            ctx.moveTo(originX, y);
            ctx.lineTo(originX + bedPixelW, y);
            ctx.stroke();
          }

          // Origin Marker (0,0)
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(originX, originY, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#94a3b8';
          ctx.font = '10px monospace';
          ctx.fillText('(0,0) WCS', originX + 8, originY + 12);

          // Draw Toolpaths
          const totalPoints = toolpaths.length;
          const currentPointIndex = Math.min(
            totalPoints - 1,
            Math.floor(progress * totalPoints)
          );

          // Past Trajectory
          ctx.lineWidth = 2;
          for (let i = 1; i <= currentPointIndex; i++) {
            const p0 = toolpaths[i - 1];
            const p1 = toolpaths[i];

            const x0 = originX + p0.x * scale;
            const y0 = originY + p0.y * scale;
            const x1 = originX + p1.x * scale;
            const y1 = originY + p1.y * scale;

            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);

            if (p1.type === 'rapid') {
              ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
              ctx.setLineDash([4, 4]);
            } else if (p1.type === 'cut') {
              ctx.strokeStyle = activeBed.color;
              ctx.setLineDash([]);
            } else {
              ctx.strokeStyle = '#38bdf8';
              ctx.setLineDash([]);
            }
            ctx.stroke();
          }
          ctx.setLineDash([]);

          // Draw Current Tool Head Cursor
          if (currentPointIndex >= 0) {
            const cur = toolpaths[currentPointIndex];
            const hx = originX + cur.x * scale;
            const hy = originY + cur.y * scale;

            // Halo glow
            const radGrad = ctx.createRadialGradient(hx, hy, 2, hx, hy, 16);
            radGrad.addColorStop(0, activeBed.color);
            radGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = radGrad;
            ctx.beginPath();
            ctx.arc(hx, hy, 16, 0, Math.PI * 2);
            ctx.fill();

            // Head Center Ring
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(hx, hy, 5, 0, Math.PI * 2);
            ctx.stroke();

            // Crosshair
            ctx.strokeStyle = 'rgba(255,255,255,0.7)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(hx - 10, hy);
            ctx.lineTo(hx + 10, hy);
            ctx.moveTo(hx, hy - 10);
            ctx.lineTo(hx, hy + 10);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, playbackSpeed, machineType, progress, activeBed, toolpaths]);

  const currentPoint =
    toolpaths[Math.min(toolpaths.length - 1, Math.floor(progress * toolpaths.length))] || {
      x: 0,
      y: 0,
      z: 0,
      type: 'rapid',
    };

  return (
    <div id="bed-simulator-section" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Interactive 2D CNC/Laser/Plotter Visualizer</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {language === 'hi'
              ? 'लाइव मशीन बेड व टूलपाथ सिमुलेटर'
              : language === 'hinglish'
              ? 'Live Machine Bed & Toolpath Motion Simulator'
              : '2D Machine Bed Motion Simulator'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {language === 'hi'
              ? 'मशीन चलाने से पहले टूल का पूरा रास्ता, स्पिंडल मूवमेंट और रैपिड G00/G01 पाथ देखें।'
              : language === 'hinglish'
              ? 'Machine me run karne se pehle pura tool movement, bounds aur rapid traversal verify karein.'
              : 'Inspect G-code toolpaths, rapid repositioning, and cutting bounds in simulated real-time before executing.'}
          </p>
        </div>

        {/* Machine Mode Switch */}
        <div className="flex items-center bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-semibold gap-1">
          <button
            id="sim-tab-laser"
            onClick={() => {
              setMachineType('laser');
              setProgress(0);
            }}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              machineType === 'laser'
                ? 'bg-rose-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Laser (600x400)</span>
          </button>
          <button
            id="sim-tab-cnc"
            onClick={() => {
              setMachineType('cnc');
              setProgress(0);
            }}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              machineType === 'cnc'
                ? 'bg-blue-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>CNC (300x180)</span>
          </button>
          <button
            id="sim-tab-vinyl"
            onClick={() => {
              setMachineType('vinyl');
              setProgress(0);
            }}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              machineType === 'vinyl'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Vinyl Plotter</span>
          </button>
          <button
            id="sim-tab-uv"
            onClick={() => {
              setMachineType('uv_dtf');
              setProgress(0);
            }}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              machineType === 'uv_dtf'
                ? 'bg-purple-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>DTF / UV Bed</span>
          </button>
        </div>
      </div>

      {/* Simulator HUD & Canvas Container */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
        {/* Real-time Coordinate HUD Bar */}
        <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-xl px-3.5 py-1.5 text-xs text-slate-200 font-mono shadow-lg">
            <span className="text-slate-400">X:</span>
            <span className="font-bold text-amber-400">{currentPoint.x.toFixed(1)} mm</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Y:</span>
            <span className="font-bold text-amber-400">{currentPoint.y.toFixed(1)} mm</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Z:</span>
            <span className="font-bold text-emerald-400">{currentPoint.z.toFixed(2)} mm</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Mode:</span>
            <span className="font-bold uppercase text-blue-400">{currentPoint.type}</span>
          </div>

          <div className="bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-300 font-medium shadow-lg">
            {activeBed.name}
          </div>
        </div>

        {/* The Live Canvas */}
        <canvas
          ref={canvasRef}
          width={800}
          height={420}
          className="w-full h-[360px] sm:h-[420px] block cursor-crosshair"
        />

        {/* Bottom Playback Control Bar */}
        <div className="p-3.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          {/* Play/Pause & Reset */}
          <div className="flex items-center gap-2">
            <button
              id="sim-play-pause-btn"
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all shadow-md"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
            <button
              id="sim-reset-btn"
              onClick={() => setProgress(0)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Speed multipliers */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              {[1, 2, 5, 10].map((s) => (
                <button
                  key={s}
                  onClick={() => setPlaybackSpeed(s)}
                  className={`px-2 py-1 rounded font-bold transition-all ${
                    playbackSpeed === s
                      ? 'bg-slate-800 text-amber-400 shadow-sm'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            {/* Quick Emergency Interlock Trip (E-STOP Alarm Button) */}
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                safetySoundEngine.startEmergencySiren(0.85);
                safetySoundEngine.speakVoiceAlert(
                  language === 'hi' ? 'hi' : language === 'hinglish' ? 'hinglish' : 'en',
                  language === 'hi'
                    ? 'सिमुलेटर आपातकालीन स्टॉप! सायरन सक्रिय।'
                    : 'Simulator E-Stop Interlock engaged!'
                );
                setTimeout(() => {
                  safetySoundEngine.stopEmergencySiren();
                }, 2500);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1 shadow-sm"
              title="Trip Emergency Stop & Audio Siren"
            >
              <AlertOctagon className="w-3.5 h-3.5" />
              <span>E-STOP</span>
            </button>
          </div>

          {/* Timeline Scrubber */}
          <div className="flex-1 min-w-[180px] flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.005"
              value={progress}
              onChange={(e) => {
                setIsPlaying(false);
                setProgress(parseFloat(e.target.value));
              }}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <span className="text-xs font-mono text-slate-400 shrink-0 w-12 text-right">
              {Math.round(progress * 100)}%
            </span>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-rose-500 inline-block border-dashed" /> Rapid G00
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-1 bg-amber-400 inline-block" /> Active Cut G01
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
