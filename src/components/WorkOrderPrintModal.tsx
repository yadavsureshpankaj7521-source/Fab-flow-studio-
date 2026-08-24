import React, { useState, useMemo, useRef } from 'react';
import {
  X,
  Printer,
  QrCode,
  Download,
  Copy,
  ExternalLink,
  Smartphone,
  Check,
  CheckCircle2,
  Share2,
  Layers,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { WorkflowPackage, LanguageMode } from '../types';

interface WorkOrderPrintModalProps {
  workflow: WorkflowPackage;
  isOpen: boolean;
  onClose: () => void;
  language: LanguageMode;
  onRedirectToWorkflow?: (workflow: WorkflowPackage) => void;
}

export const WorkOrderPrintModal: React.FC<WorkOrderPrintModalProps> = ({
  workflow,
  isOpen,
  onClose,
  language,
  onRedirectToWorkflow,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [showQrPreviewModal, setShowQrPreviewModal] = useState(false);
  const [qrSize, setQrSize] = useState<'standard' | 'large'>('standard');
  const qrSvgRef = useRef<HTMLDivElement>(null);

  // Derive stable order reference and job identifier for QR deep-link
  const stableOrderRef = useMemo(() => {
    if (workflow.orderRef) return workflow.orderRef;
    const str = `${workflow.jobTitle}_${workflow.difficulty}_${workflow.machinesUsed?.[0]?.machineName || ''}`;
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return `FF-${Math.abs(hash % 900000) + 100000}`;
  }, [workflow.orderRef, workflow.jobTitle, workflow.difficulty, workflow.machinesUsed]);

  const stableJobId = useMemo(() => {
    if (workflow.id) return workflow.id;
    const cleanName = workflow.jobTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .slice(0, 32);
    return `wf_${cleanName || 'job'}_${stableOrderRef.toLowerCase()}`;
  }, [workflow.id, workflow.jobTitle, stableOrderRef]);

  // Construct redirection URL that loads this exact WorkflowPackageView
  const redirectUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    const url = new URL(pathname, origin);
    url.searchParams.set('tab', 'workflow');
    url.searchParams.set('jobId', stableJobId);
    url.searchParams.set('orderRef', stableOrderRef);
    return url.toString();
  }, [stableJobId, stableOrderRef]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  // Copy traveler redirection URL
  const handleCopyLink = () => {
    navigator.clipboard.writeText(redirectUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  // Direct test redirect within current app session
  const handleTestRedirect = () => {
    if (onRedirectToWorkflow) {
      onRedirectToWorkflow(workflow);
    }
    // Update browser URL without full reload
    if (typeof window !== 'undefined' && window.history) {
      window.history.pushState({}, '', redirectUrl);
    }
    onClose();

    // Scroll to WorkflowPackageView
    setTimeout(() => {
      const el = document.getElementById('workflow-package-view');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  };

  // Download QR Code as PNG image for stickers / machine tags
  const handleDownloadQrPng = () => {
    if (!qrSvgRef.current) return;
    const svgElement = qrSvgRef.current.querySelector('svg');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    canvas.width = 600;
    canvas.height = 600;

    img.onload = () => {
      if (ctx) {
        // White background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Draw centered QR
        ctx.drawImage(img, 40, 40, 520, 520);

        const pngUrl = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = `FabFlow_QR_${stableOrderRef}_${workflow.jobTitle.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 20)}.png`;
        downloadLink.href = pngUrl;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div
      id="work-order-modal-overlay"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div
        id="printable-ticket"
        className="bg-white text-slate-900 rounded-3xl max-w-4xl w-full p-5 sm:p-8 shadow-2xl relative my-6 print:m-0 print:p-4 print:shadow-none print:w-full print:max-w-none border border-slate-200"
      >
        {/* Modal Top Control Bar (Hidden in Print) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-slate-900 leading-tight">
                {language === 'hi' ? 'शॉप फ्लोर वर्क ऑर्डर ट्रेवलर' : 'Production Floor Traveler & Digital Work Order'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {language === 'hi'
                  ? 'QR कोड से लैस डिजिटल ट्रेवलर जो मोबाइल पर लाइव वर्कफ़्लो खोलता है'
                  : 'QR-enabled shop traveler with mobile live digital workflow sync'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Copy Direct Traveler Link Button */}
            <button
              id="copy-traveler-link-btn"
              type="button"
              onClick={handleCopyLink}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center gap-1.5 transition-all border border-slate-200 cursor-pointer"
              title="Copy deep-link to this workflow"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-600" />
                  <span>Copy QR Link</span>
                </>
              )}
            </button>

            {/* Test Scan Redirect Button */}
            <button
              id="test-scan-redirect-btn"
              type="button"
              onClick={handleTestRedirect}
              className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Simulate scanning QR code to jump straight to WorkflowPackageView"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Test QR Redirect</span>
            </button>

            {/* Print Button */}
            <button
              id="print-dialog-btn"
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Traveler</span>
            </button>

            {/* Close Button */}
            <button
              id="close-ticket-btn"
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* QR Code Digital Scanner Callout Banner (Interactive on Screen, Compact on Print) */}
        <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-blue-500/5 to-slate-50 border border-amber-500/30 print:hidden flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-white rounded-2xl border border-amber-500/30 shadow-sm shrink-0 flex items-center justify-center">
              <QrCode className="w-7 h-7 text-amber-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xs sm:text-sm text-slate-900">
                  {language === 'hi' ? 'स्मार्टफ़ोन QR स्कैनर इंटीग्रेशन' : 'Operator Mobile QR Code Deep-Link'}
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                  <Smartphone className="w-2.5 h-2.5" />
                  Live Sync
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
                {language === 'hi'
                  ? 'मशीन ऑपरेटर अपने फोन के कैमरे से इस QR कोड को स्कैन करके सीधे इस जॉब के पूरे स्टेप्स, स्पीड/फीड्स और डिजिटल साइन-ऑफ चेकलिस्ट को खोल सकते हैं।'
                  : 'Scan this QR code with any mobile camera at the CNC / Laser / Vinyl station to instantly load this job\'s parameters, vector toolpaths, G-Code & QC checklist.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadQrPng}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Download QR (PNG)</span>
            </button>
            <button
              onClick={handleTestRedirect}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <span>Open Workflow View</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>
        </div>

        {/* Printable Traveler Content */}
        <div className="space-y-6">
          {/* Header Ticket Block with Integrated QR Code */}
          <div className="flex flex-col sm:flex-row justify-between items-start border-b-2 border-slate-900 pb-5 gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black tracking-widest uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  FABFLOW DIGITAL PRODUCTION TRAVELER
                </span>
                <span className="text-[10px] font-bold text-slate-500 font-mono">
                  {workflow.difficulty.toUpperCase()} PRODUCTION
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-950 mt-1.5">
                {workflow.jobTitle}
              </h1>
              <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
                {workflow.summary}
              </p>

              {/* Quick Tags */}
              <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 font-semibold">
                  ⏱ Target Time: <strong className="text-slate-900">{workflow.estimatedAutomatedTime}</strong>
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 font-semibold">
                  ⚡ Traditional Time: <span className="line-through text-slate-400">{workflow.estimatedTraditionalTime}</span>
                </span>
                {workflow.machinesUsed?.[0] && (
                  <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
                    Primary: {workflow.machinesUsed[0].machineName}
                  </span>
                )}
              </div>
            </div>

            {/* QR CODE TRAVELER BADGE (Scannable by phone camera) */}
            <div
              id="traveler-qr-badge-container"
              className="flex flex-row sm:flex-col items-center justify-between sm:justify-center border-2 border-slate-900 rounded-2xl p-3 bg-slate-50 shrink-0 text-center sm:min-w-[145px] gap-3 sm:gap-1.5 shadow-sm"
            >
              <div className="text-left sm:text-center">
                <div className="text-[9px] uppercase font-black tracking-wider text-slate-500">
                  JOB ORDER REF
                </div>
                <div className="text-sm font-mono font-black text-slate-950">
                  {stableOrderRef}
                </div>
              </div>

              {/* Scannable SVG QR Code */}
              <div
                ref={qrSvgRef}
                className="bg-white p-2 rounded-xl border border-slate-300 shadow-inner inline-flex items-center justify-center cursor-pointer hover:border-amber-500 transition-colors group relative"
                onClick={handleTestRedirect}
                title="Click to test redirect or scan with phone camera"
              >
                <QRCodeSVG
                  value={redirectUrl}
                  size={100}
                  level="M"
                  includeMargin={false}
                  fgColor="#000000"
                  bgColor="#ffffff"
                />
                <div className="absolute inset-0 bg-amber-500/10 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity flex items-center justify-center print:hidden">
                  <ExternalLink className="w-5 h-5 text-amber-600 bg-white/90 p-0.5 rounded shadow-sm" />
                </div>
              </div>

              <div className="text-left sm:text-center max-w-[110px]">
                <span className="text-[9px] font-bold text-slate-800 uppercase block tracking-tight leading-tight">
                  📱 SCAN FOR LIVE WORKFLOW
                </span>
                <span className="text-[8px] text-slate-500 block leading-tight font-medium mt-0.5">
                  Direct digital traveler
                </span>
              </div>
            </div>
          </div>

          {/* Machine & Material Parameter Table */}
          <div>
            <div className="flex items-center justify-between border-b border-slate-300 pb-1.5 mb-2.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <span>1. Machine Setup & Tooling Parameters</span>
              </h4>
              <span className="text-[10px] text-slate-500 font-semibold">
                Verify focal height, speeds & kerf offsets
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {workflow.machinesUsed.map((m, idx) => (
                <div key={idx} className="border border-slate-200 rounded-xl p-3 bg-slate-50/80">
                  <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-slate-200">
                    <span className="font-extrabold text-xs text-slate-900">{m.machineName}</span>
                    <span className="text-[10px] font-bold bg-slate-200 px-2 py-0.5 rounded text-slate-800">
                      {m.machineType}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 mb-2 font-medium">
                    <span className="font-bold text-slate-700">Operation:</span> {m.operation}
                  </div>
                  <table className="w-full text-xs">
                    <tbody>
                      {m.keySettings.map((s, sIdx) => (
                        <tr key={sIdx} className="border-b border-slate-200/60 last:border-0">
                          <td className="py-1 text-slate-600 text-[11px] font-medium">{s.parameter}</td>
                          <td className="py-1 font-bold text-slate-900 text-right">
                            {s.value} {s.unit || ''}
                            {s.note && <span className="text-[10px] text-slate-500 font-normal block">{s.note}</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>

          {/* Traveler Sign-off Checklist with Step Verification */}
          <div>
            <div className="flex items-center justify-between border-b border-slate-300 pb-1.5 mb-2.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                2. Production Traveler & Sign-off Steps
              </h4>
              <span className="text-[10px] text-slate-500 font-semibold">
                Sign off each stage before handoff
              </span>
            </div>

            <table className="w-full text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700">
                <tr>
                  <th className="p-2.5 text-left w-12 font-extrabold">Step</th>
                  <th className="p-2.5 text-left font-extrabold">Operation / Critical Action</th>
                  <th className="p-2.5 text-left w-28 font-extrabold">Station</th>
                  <th className="p-2.5 text-center w-16 font-extrabold">Est.</th>
                  <th className="p-2.5 text-center w-24 font-extrabold">Operator</th>
                  <th className="p-2.5 text-center w-20 font-extrabold">QC Pass</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {workflow.workflowSteps.map((step, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="p-2.5 font-black text-slate-900">#{step.stepNumber}</td>
                    <td className="p-2.5">
                      <div className="font-bold text-slate-900 text-xs">{step.title}</div>
                      <div className="text-[10.5px] text-slate-600 mt-0.5 leading-snug">
                        {step.actions[0]}
                      </div>
                      {step.safetyCheck && (
                        <div className="text-[10px] text-amber-700 font-semibold mt-1 flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3 text-amber-600 shrink-0" />
                          <span>{step.safetyCheck}</span>
                        </div>
                      )}
                    </td>
                    <td className="p-2.5 font-mono text-[11px] text-slate-700 font-medium">{step.machine}</td>
                    <td className="p-2.5 text-center font-extrabold text-slate-900">{step.durationMinutes}m</td>
                    <td className="p-2.5 text-center border-l border-slate-200 text-slate-300 font-mono">
                      [ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ]
                    </td>
                    <td className="p-2.5 text-center border-l border-slate-200 text-slate-400 font-mono">
                      [ &nbsp;✓&nbsp; ]
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Batch Nesting & Safety / Supervisor Sign-off Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t-2 border-slate-200 pt-3.5 text-xs">
            <div>
              <div className="font-black text-slate-900 uppercase text-[10px]">Batch Nesting Yield:</div>
              <div className="text-slate-800 text-[11.5px] mt-1 font-semibold">
                {workflow.batchOptimization.recommendedSheetSize}
              </div>
              <div className="text-slate-600 text-[11px]">
                {workflow.batchOptimization.piecesPerSheet} pcs/sheet • <span className="font-bold text-emerald-700">{workflow.batchOptimization.materialUtilizationPct}% Yield</span>
              </div>
            </div>

            <div>
              <div className="font-black text-slate-900 uppercase text-[10px]">Material & Kerf Allowance:</div>
              <div className="text-slate-800 text-[11.5px] mt-1 font-semibold">
                Spacing: {workflow.batchOptimization.recommendedSpacingMm}mm
              </div>
              <div className="text-slate-600 text-[11px]">
                Est. Cost: {workflow.batchOptimization.estimatedMaterialCost}
              </div>
            </div>

            <div className="text-left sm:text-right border-t sm:border-t-0 border-slate-200 pt-2 sm:pt-0">
              <div className="font-black text-slate-900 uppercase text-[10px]">Supervisor Final Inspection:</div>
              <div className="text-slate-500 text-[11px] mt-2">
                Sign: ____________________ Date: _________
              </div>
            </div>
          </div>

          {/* Bottom QR Traveler Scan Note for Workshop Crew */}
          <div className="bg-slate-100 rounded-xl p-2.5 text-center text-[10px] text-slate-600 border border-slate-200 flex items-center justify-center gap-2">
            <QrCode className="w-3.5 h-3.5 text-slate-500" />
            <span>
              <strong>Digital Floor Traveler:</strong> Scan QR code with any mobile camera to view full vector toolpaths, kerf offsets, and interactive checklist in FabFlow Studio.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

