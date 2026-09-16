import React, { useState } from 'react';
import { Download, Check, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  // If already installed and running standalone, show subtle verified badge or nothing
  if (isInstalled || justInstalled) {
    if (compact) return null;
    return (
      <span
        id="pwa-installed-badge"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-950 text-emerald-300 border border-emerald-800/60"
      >
        <Check className="w-3 h-3 text-emerald-400" />
        <span className="hidden sm:inline">Installed on Android</span>
        <span className="sm:hidden">Installed</span>
      </span>
    );
  }

  const handleInstallClick = async () => {
    const success = await install();
    if (success) {
      setJustInstalled(true);
    }
  };

  if (isInstallable) {
    return (
      <button
        id="pwa-install-btn"
        onClick={handleInstallClick}
        title="Install to Android Home Screen"
        className={`inline-flex items-center gap-2 font-medium transition-all active:scale-95 shadow-sm ${
          compact
            ? 'p-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950'
            : 'px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs sm:text-sm font-semibold'
        }`}
      >
        <Smartphone className="w-4 h-4 text-stone-950 shrink-0" />
        <span>{compact ? 'Install' : isAndroid ? 'Install on Android' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          id="pwa-ios-install-btn"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700 transition ${
            compact ? 'p-2 text-xs' : 'px-3 py-1.5 text-xs font-medium'
          }`}
        >
          <Download className="w-3.5 h-3.5 text-stone-400" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div
            id="ios-install-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-sm rounded-2xl bg-stone-900 border border-stone-800 p-6 shadow-2xl text-stone-100">
              <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                <h3 className="text-base font-semibold text-stone-100 flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-amber-400" />
                  Install on Phone
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3 text-sm text-stone-300">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-stone-800 border border-stone-700 flex items-center justify-center shrink-0 text-xs font-bold text-amber-400">
                    1
                  </div>
                  <p>
                    Tap the <strong>Share</strong> button at the bottom of Safari or browser menu.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-stone-800 border border-stone-700 flex items-center justify-center shrink-0 text-xs font-bold text-amber-400">
                    2
                  </div>
                  <p>
                    Select <strong>Add to Home Screen</strong>.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-stone-800 border border-stone-700 flex items-center justify-center shrink-0 text-xs font-bold text-amber-400">
                    3
                  </div>
                  <p>
                    Open from your home screen for full offline gym usage without browser bars!
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 transition"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
