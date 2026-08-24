import React, { useState, useEffect } from 'react';
import {
  Download,
  Share2,
  CheckCircle2,
  Smartphone,
  Sparkles,
  X,
  ExternalLink,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { LanguageMode } from '../types';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: LanguageMode;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    // Listen for standard PWA install prompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if already in standalone / installed mode
    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true
    ) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleNativeInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    } else {
      // Fallback instructions / alert
      alert(
        language === 'hi'
          ? 'अपने ब्राउज़र के 3 डॉट्स (⋮) पर क्लिक करें और "Add to Home screen / Install App" चुनें।'
          : 'Tap the 3 dots (⋮) or Share button in your browser and select "Add to Home screen" or "Install App".'
      );
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div
      id="install-app-modal-overlay"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="install-app-modal-content"
        className="bg-neutral-950 border border-amber-500/30 rounded-3xl p-6 max-w-md w-full shadow-2xl relative overflow-hidden text-slate-100 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center font-black text-white text-lg shadow-lg shadow-amber-500/20 border border-white/20">
              FF
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {language === 'hi' ? 'ऐप इंस्टॉल करें' : 'Install FabFlow App'}
              </h3>
              <p className="text-xs text-slate-400">
                {language === 'hi'
                  ? 'अपने फोन या कंप्यूटर की होम स्क्रीन पर जोड़ें'
                  : 'Add to Mobile / Desktop Home Screen'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pitch / Benefits */}
        <div className="space-y-2.5 text-xs text-slate-300">
          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/5">
            <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block">1-Tap Direct Launch:</span>
              <span>बिना ब्राउज़र खोले सीधे होम स्क्रीन से फुल-स्क्रीन ऐप की तरह चलाएं।</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block">100% Offline PWA Ready:</span>
              <span>इंटरनेट बंद होने पर भी लेज़र, CNC और नेस्टिंग कैलकुलेटर चालू रहेगा।</span>
            </div>
          </div>
        </div>

        {/* 2 Simple Steps for Chrome / Android / iPhone */}
        <div className="p-3.5 rounded-2xl bg-black/60 border border-white/10 space-y-2 text-xs">
          <span className="font-bold text-amber-300 flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-amber-400" />
            <span>इंस्टॉल करने का आसान तरीका (How to Install):</span>
          </span>

          <ol className="space-y-1.5 text-slate-300 text-[11px] list-decimal list-inside">
            <li>
              नीचे <strong>"Install Now / Add to Home"</strong> बटन दबाएं।
            </li>
            <li>
              अगर बटन से न हो, तो ब्राउज़र के <strong>3 डॉट्स (⋮)</strong> पर क्लिक करके <strong>"Add to Home screen"</strong> चुनें।
            </li>
          </ol>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={handleNativeInstall}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-sm transition-all shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>
              {isInstalled
                ? 'App Already Installed'
                : language === 'hi'
                ? 'होम स्क्रीन पर इंस्टॉल करें (Install Now)'
                : 'Install to Home Screen'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full py-2.5 px-4 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-slate-300 hover:text-white font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">App Link Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-slate-400" />
                <span>Copy App Share Link (क्लाइंट को भेजने के लिए)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
