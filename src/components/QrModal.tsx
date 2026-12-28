import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, X } from 'lucide-react';
import { useLang } from '../i18n.tsx';

export const SHARED_APP_URL =
  'https://ais-pre-5bazaylxamywckhqof4oxb-852246768083.europe-west2.run.app';

interface QrModalProps {
  open: boolean;
  onClose: () => void;
  url?: string;
}

export function QrModal({ open, onClose, url = SHARED_APP_URL }: QrModalProps) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const [pngUrl, setPngUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;

    void QRCode.toDataURL(url, {
      errorCorrectionLevel: 'H',
      margin: 3,
      width: 1024,
      color: {
        dark: '#070D12',
        light: '#FFFFFF',
      },
    }).then((dataUrl) => {
      if (active) setPngUrl(dataUrl);
    });

    void QRCode.toString(url, {
      type: 'svg',
      errorCorrectionLevel: 'H',
      margin: 3,
      color: {
        dark: '#070D12',
        light: '#FFFFFF',
      },
    }).then((svg) => {
      if (active) setSvgMarkup(svg);
    });

    return () => {
      active = false;
    };
  }, [open, url]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownloadPng = () => {
    if (!pngUrl) return;
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = 'saglik-turisti-qr.png';
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = 'saglik-turisti-qr.svg';
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070D12]/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-white/[0.12] dark:bg-[#0B151D]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="qr-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-white"
              >
                {isEn ? 'Project QR Code' : 'Proje QR Kodu'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEn ? 'Download to add to slides' : 'Canva sunumuna eklemek için indir'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Kapat'}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex justify-center rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.1]">
          {pngUrl ? (
            <img
              src={pngUrl}
              alt={isEn ? 'Health Tourist Travel Assistant QR code' : 'Sağlık Turisti Seyahat Asistanı QR kodu'}
              className="h-56 w-56 object-contain"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center text-xs text-slate-400">
              {isEn ? 'Generating QR code...' : 'QR kodu hazırlanıyor...'}
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-slate-600 dark:text-slate-300">
            {url}
          </span>
          <button
            type="button"
            onClick={() => void handleCopy()}
            title={isEn ? 'Copy link' : 'Bağlantıyı kopyala'}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/10 dark:text-emerald-400"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? (isEn ? 'Copied' : 'Kopyalandı') : isEn ? 'Copy' : 'Kopyala'}</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!pngUrl}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? 'Download PNG' : 'PNG İndir'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            disabled={!svgMarkup}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 disabled:opacity-50 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-slate-100 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? 'Download SVG' : 'SVG İndir'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
