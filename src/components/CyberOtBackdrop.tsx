import React, { useState } from 'react';
import darkBackdropImg from '../assets/images/cyber_ot_backdrop_dark_1797981196113.jpg';
import lightBackdropImg from '../assets/images/cyber_ot_backdrop_light_1797981197095.jpg';

interface CyberOtBackdropProps {
  isDark: boolean;
}

/**
 * Full-viewport thematic Cyber OT schematic backdrop for IAGS v2.0.
 * Uses calibrated contrast scrims so all enterprise cards and tables maintain
 * crisp WCAG AA legibility in both Light and Dark themes.
 */
export const CyberOtBackdrop: React.FC<CyberOtBackdropProps> = ({ isDark }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Fallback architectural grid gradient (always present underneath) */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDark
            ? 'bg-[radial-gradient(ellipse_at_top_right,_rgba(14,116,144,0.18),_rgba(2,6,23,1)_62%)]'
            : 'bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.08),_rgba(241,245,249,1)_62%)]'
        }`}
      />

      {!imgFailed && (
        <img
          src={isDark ? darkBackdropImg : lightBackdropImg}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
            isDark ? 'opacity-70' : 'opacity-80'
          }`}
        />
      )}

      {/* Calibrated contrast scrim to protect foreground typography & data grids */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDark
            ? 'bg-gradient-to-b from-slate-950/45 via-slate-950/58 to-slate-950/76'
            : 'bg-gradient-to-b from-slate-50/42 via-slate-50/55 to-slate-100/70'
        }`}
      />
    </div>
  );
};

interface CyberOtHeroFrameProps {
  isDark: boolean;
  children: React.ReactNode;
}

/**
 * Focused thematic Cyber OT command banner frame used at the top of the v2.0 Dynamic Dashboard.
 */
export const CyberOtHeroFrame: React.FC<CyberOtHeroFrameProps> = ({ isDark, children }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative overflow-hidden border border-slate-200/90 bg-white/95 dark:border-slate-700/80 dark:bg-slate-900/95">
      {!imgFailed && (
        <img
          src={isDark ? darkBackdropImg : lightBackdropImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none ${
            isDark ? 'opacity-80' : 'opacity-90'
          }`}
        />
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isDark
            ? 'bg-gradient-to-r from-slate-950/88 via-slate-900/72 to-slate-950/55'
            : 'bg-gradient-to-r from-white/88 via-white/75 to-slate-50/60'
        }`}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};
