import React, { useState } from 'react';
import {
  Stethoscope,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Search,
  Zap,
} from 'lucide-react';
import { DiagnosticIssue, LanguageMode, MachineType } from '../types';
import { DIAGNOSTIC_DATABASE } from '../data/materialsDatabase';

interface TroubleshootDoctorProps {
  language: LanguageMode;
}

export const TroubleshootDoctor: React.FC<TroubleshootDoctorProps> = ({
  language,
}) => {
  const [selectedIssue, setSelectedIssue] = useState<DiagnosticIssue>(DIAGNOSTIC_DATABASE[0]);
  const [filterMachine, setFilterMachine] = useState<MachineType | 'ALL'>('ALL');
  const [customQuery, setCustomQuery] = useState('');
  const [aiDiagnosing, setAiDiagnosing] = useState(false);
  const [aiResult, setAiResult] = useState<any | null>(null);

  const filteredIssues = DIAGNOSTIC_DATABASE.filter(
    (i) => filterMachine === 'ALL' || i.machine === filterMachine
  );

  const handleCustomAiDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;

    setAiDiagnosing(true);
    try {
      const res = await fetch('/api/gemini/troubleshoot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          machine: filterMachine === 'ALL' ? 'Fabrication Machine' : filterMachine,
          issue: customQuery,
          material: 'Workshop Substrate',
          currentSettings: {},
        }),
      });
      const data = await res.json();
      if (data.data) {
        setAiResult(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiDiagnosing(false);
    }
  };

  return (
    <div id="troubleshoot-doctor-section" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Defect Diagnosis & Immediate Parameters Doctor</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {language === 'hi'
              ? 'मशीन डॉक्टर — कटिंग व प्रिंटिंग समस्या निवारण'
              : language === 'hinglish'
              ? 'Machine Doctor — Defect Troubleshooting & Instant Parameter Fixes'
              : 'Machine Diagnostics & Defect Doctor'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {language === 'hi'
              ? 'लेजर में जलने के निशान, CNC बिट टूटना, विनाइल उखड़ना या DTF पील होने जैसी समस्याओं का 1-क्लिक समाधान पाएँ।'
              : language === 'hinglish'
              ? 'Defects diagnose karein aur exact machine parameters fix karein taaki scrap waste zero ho sake.'
              : 'Instantly diagnose fabrication defects across CNC, Laser, Vinyl, and UV/DTF machines with deterministic parameter fixes.'}
          </p>
        </div>

        {/* Machine Filter Pills */}
        <div className="flex items-center bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-semibold gap-1">
          {['ALL', 'Laser', 'CNC', 'Vinyl', 'UV_DTF'].map((m) => (
            <button
              key={m}
              onClick={() => setFilterMachine(m as any)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterMachine === m
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* AI Custom Symptom Diagnosis Bar */}
      <form onSubmit={handleCustomAiDoctor} className="bg-slate-950/90 border border-slate-800 p-4 rounded-xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>
            {language === 'hi'
              ? 'AI डॉक्टर से कस्टम समस्या पूछें'
              : language === 'hinglish'
              ? 'Ask AI Doctor Any Custom Defect / Symptom'
              : 'Ask AI Defect Doctor'}
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'उदाहरण: ऐक्रेलिक काटते वक्त किनारा पिघल कर चिपक रहा है और बहुत धुआँ निकल रहा है...'
                : language === 'hinglish'
                ? 'e.g. Laser cut acrylic smells like burning and leaves sticky burr on bottom, or DTF ink bleeding...'
                : 'Describe defect symptoms (e.g. Endmill bit vibrating, UV ink banding, laser scorch marks)...'
            }
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={aiDiagnosing}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md shrink-0"
          >
            {aiDiagnosing ? (
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Stethoscope className="w-4 h-4" />
            )}
            <span>{language === 'hi' ? 'डायग्नोस करें' : 'Diagnose & Fix'}</span>
          </button>
        </div>

        {/* AI Result Card */}
        {aiResult && (
          <div className="mt-3 p-4 bg-slate-900 rounded-xl border border-amber-500/40 space-y-3">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>AI Diagnostic Fix Identified</span>
            </div>
            <div className="text-xs text-slate-200">
              <strong className="text-rose-400">Root Cause:</strong> {aiResult.rootCause}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {aiResult.immediateFixes?.map((fix: any, idx: number) => (
                <div key={idx} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                  <div className="font-bold text-amber-400">{fix.parameter}: {fix.recommendedValue}</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">{fix.reason}</div>
                </div>
              ))}
            </div>
            <div className="text-xs text-emerald-300 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20">
              <strong>Action:</strong> {aiResult.preventativeAction}
            </div>
          </div>
        )}
      </form>

      {/* Database of Verified Defect Solutions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Issue List */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Verified Defect Presets ({filteredIssues.length})
          </div>
          {filteredIssues.map((issue) => {
            const isSelected = selectedIssue.id === issue.id;
            return (
              <div
                key={issue.id}
                onClick={() => setSelectedIssue(issue)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-500 text-slate-100 shadow-md'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-amber-400">
                    {issue.machine}
                  </span>
                  {isSelected && <ArrowRight className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div className="font-bold text-xs sm:text-sm mt-1.5 text-white">
                  {language === 'hi' ? issue.titleHi : issue.title}
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{issue.symptom}</p>
              </div>
            );
          })}
        </div>

        {/* Selected Issue Deep Dive */}
        <div className="lg:col-span-2 space-y-4 bg-slate-950 p-4 sm:p-6 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {selectedIssue.machine} Defect Analysis
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                {language === 'hi' ? selectedIssue.titleHi : selectedIssue.title}
              </h3>
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Identified Symptoms
            </span>
            <p className="text-xs text-rose-300 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20 mt-1">
              ⚠️ {selectedIssue.symptom}
            </p>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Probable Root Causes
            </span>
            <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
              {selectedIssue.likelyCauses.map((c, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-rose-400">•</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              Instant Corrective Parameter Adjustments
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-2">
              {selectedIssue.recommendedParameters.map((p, idx) => (
                <div key={idx} className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs">
                  <span className="text-slate-400 text-[10px] uppercase font-medium">{p.param}</span>
                  <div className="text-sm font-black text-amber-400 mt-0.5">{p.val}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Action Plan to Fix Now
            </span>
            <ul className="mt-1.5 space-y-1.5 text-xs text-slate-200">
              {selectedIssue.quickFixes.map((f, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
