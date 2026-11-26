import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  QrCode,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';

interface MobileTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileTransferModal({ isOpen, onClose }: MobileTransferModalProps) {
  const [copied, setCopied] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [installed, setInstalled] = useState(false);
  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'http://localhost:3000';

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);

    window.addEventListener('appinstalled', () => {
      setInstalled(true);
      setDeferredPrompt(null);
    });

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert(
        'To install on your Redmi Note 13 Pro 5G / Android phone:\n\n1. Open this URL in Chrome on your phone\n2. Tap the ⋮ menu at the top-right\n3. Tap "Add to Home screen" or "Install app"!',
      );
    }
  };

  // Generate a clean QR code image URL using standard public QR API
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    currentUrl,
  )}&bgcolor=FFFFFF&color=18181B&margin=1`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FAF7F2] rounded-[32px] p-6 max-w-sm sm:max-w-md w-full shadow-2xl border border-black/5 relative overflow-hidden">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#EFEBE4] hover:bg-[#E5DFD7] text-[#18181B] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF5252] to-[#FF8C42] text-white flex items-center justify-center shadow-md">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#18181B] tracking-tight">
              Transfer to Mobile
            </h2>
            <p className="text-xs text-[#8E877F] font-medium">
              Optimized for Redmi Note 13 Pro 5G
            </p>
          </div>
        </div>

        {/* QR Code Container */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-black/[0.05] flex flex-col items-center justify-center text-center my-3">
          <div className="relative p-2 bg-white rounded-xl shadow-inner border border-gray-100">
            <img
              src={qrCodeUrl}
              alt="Scan to open on phone"
              className="w-44 h-44 object-contain rounded-lg"
              loading="eager"
            />
          </div>
          <p className="text-xs font-semibold text-[#18181B] mt-3">
            Scan with your Redmi Camera / Google Lens
          </p>
          <p className="text-[11px] text-[#8E877F] mt-0.5 max-w-xs">
            Instantly opens with notch & bezel edge protection (AMOLED 120Hz optimized)
          </p>
        </div>

        {/* Step by step guide */}
        <div className="space-y-2 text-xs text-[#52525B] bg-[#F2ECE3] p-3.5 rounded-2xl mb-4">
          <div className="flex items-start gap-2">
            <span className="w-4 h-4 rounded-full bg-[#18181B] text-white text-[10px] flex items-center justify-center shrink-0 font-bold">
              1
            </span>
            <span>Scan QR code with your phone camera or copy link below.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-4 h-4 rounded-full bg-[#18181B] text-white text-[10px] flex items-center justify-center shrink-0 font-bold">
              2
            </span>
            <span>
              Tap <strong className="text-[#18181B]">⋮ menu</strong> in Chrome →{' '}
              <strong className="text-[#18181B]">"Install app"</strong> or{' '}
              <strong className="text-[#18181B]">"Add to Home screen"</strong>.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-4 h-4 rounded-full bg-[#FF6A3D] text-white text-[10px] flex items-center justify-center shrink-0 font-bold">
              ✓
            </span>
            <span>
              Runs fullscreen like a native app with zero address bar and full bezel safe areas!
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-[#FF6A3D] to-[#FF8C42] hover:opacity-95 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98]"
            >
              <Download className="w-4 h-4" />
              <span>Install Directly (PWA)</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="w-full py-3 px-4 rounded-full bg-[#18181B] hover:bg-black text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy App URL</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
