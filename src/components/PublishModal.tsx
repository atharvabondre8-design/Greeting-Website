import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Share2,
  QrCode,
  ExternalLink,
  X,
  Heart,
  Sparkles,
  Globe,
  Download
} from 'lucide-react';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  shareUrl: string;
  recipientName: string;
  occasionName: string;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  isOpen,
  onClose,
  shareUrl,
  recipientName,
  occasionName
}) => {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showQrCode, setShowQrCode] = useState(false);

  useEffect(() => {
    if (isOpen) {
      try {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#f43f5e', '#fb7185', '#fde047', '#a855f7', '#ffffff']
        });
      } catch {
        // Ignore in headless environments
      }

      if (shareUrl) {
        QRCode.toDataURL(shareUrl, {
          width: 300,
          margin: 2,
          color: {
            dark: '#1e1b4b',
            light: '#fff1f2'
          }
        })
          .then((url) => setQrDataUrl(url))
          .catch((err) => console.error('QR code error:', err));
      }
    }
  }, [isOpen, shareUrl]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${occasionName || 'Special Celebration'} — ${recipientName || ''}`,
          text: `I created a personalized celebration website specially for ${recipientName || 'you'}!`,
          url: shareUrl
        });
      } catch {
        handleCopy();
      }
    } else {
      handleCopy();
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${(recipientName || 'Celebration').replace(/[^a-zA-Z0-9_-]/g, '_')}_QR.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl">
      <div className="glass-modal max-w-xl w-full rounded-3xl p-6 sm:p-8 border border-amber-300/40 shadow-2xl text-rose-100 relative overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-white/10 text-rose-200 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-4 mb-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-pink-500 p-0.5 shadow-xl flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
              <Heart className="w-8 h-8 text-rose-300 fill-rose-500" />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-emerald-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Published & Live</span>
          </div>

          <h2 className="font-serif-romantic text-2xl sm:text-3xl font-bold text-white leading-snug">
            Your {occasionName || 'celebration'} website is live!
          </h2>

          <p className="font-sans-modern text-xs sm:text-sm text-rose-200/90 leading-relaxed max-w-md mx-auto">
            Share this link with {recipientName || 'your guest of honor'}. Visitors see only your clean, published celebration—no login or editing controls will appear.
          </p>
        </div>

        <div className="space-y-3 bg-black/30 rounded-2xl p-4 border border-white/10">
          <label className="text-xs font-sans-modern uppercase tracking-wider text-amber-300 font-semibold flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-rose-400" />
            <span>Public Shareable URL</span>
          </label>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white font-mono focus:outline-none select-all"
            />

            <button
              onClick={handleCopy}
              className={`px-4 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 shrink-0 transition-all shadow-md ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gradient-to-r from-amber-500 to-rose-500 hover:brightness-110 text-white'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-5">
          <button
            onClick={handleNativeShare}
            className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-rose-100 font-semibold text-xs flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4 text-amber-300" />
            <span>Share Link</span>
          </button>

          <button
            onClick={() => setShowQrCode(!showQrCode)}
            className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-rose-100 font-semibold text-xs flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4 text-pink-300" />
            <span>{showQrCode ? 'Hide QR Code' : 'Show QR Code'}</span>
          </button>
        </div>

        {showQrCode && (
          <div className="bg-white/5 rounded-2xl p-4 border border-white/15 mb-5 flex flex-col items-center gap-3">
            {qrDataUrl ? (
              <>
                <div className="p-3 bg-rose-50 rounded-2xl shadow-xl">
                  <img src={qrDataUrl} alt="Celebration QR Code" className="w-44 h-44 rounded-lg" />
                </div>
                <button
                  onClick={handleDownloadQr}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-amber-300" />
                  <span>Download QR Code PNG</span>
                </button>
              </>
            ) : (
              <p className="text-xs text-rose-300">Generating QR Code...</p>
            )}
          </div>
        )}

        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-amber-300 hover:underline flex items-center gap-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Public Link</span>
          </a>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-semibold text-xs shadow-lg hover:brightness-110"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
