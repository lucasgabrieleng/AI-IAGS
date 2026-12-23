import React, { useState } from 'react';
import darkCanvasImg from '../assets/images/cyber_ot_canvas_dark_1797985107319.jpg';
import lightCanvasImg from '../assets/images/cyber_ot_canvas_light_1797985108198.jpg';
import darkHeroImg from '../assets/images/cyber_ot_hero_dark_1797985109033.jpg';
import lightHeroImg from '../assets/images/cyber_ot_hero_light_1797985108906.jpg';

interface CyberOtBackdropProps {
  isDark: boolean;
}

/**
 * Full-viewport modern Cyber OT atmospheric canvas backdrop for IAGS v2.0.
 * Displays luminous cyan/teal industrial SCADA topology in Dark mode and crisp
 * Swiss architectural SCADA/PLC isometric blueprint in Light mode, calibrated
 * with a balanced contrast scrim behind frosted glass surfaces.
 */
export const CyberOtBackdrop: React.FC<CyberOtBackdropProps> = ({ isDark }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Base ambient gradient underneath */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDark
            ? 'bg-[radial-gradient(ellipse_at_top,_rgba(6,182,212,0.16),_rgba(3,9,19,1)_68%)]'
            : 'bg-[radial-gradient(ellipse_at_top,_rgba(15,118,110,0.08),_rgba(241,245,249,1)_68%)]'
        }`}
      />

      {!imgFailed && (
        <img
          src={isDark ? darkCanvasImg : lightCanvasImg}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
            isDark ? 'opacity-55' : 'opacity-65'
          }`}
        />
      )}

      {/* Balanced edge scrim preserving crisp artwork visibility while protecting UI legibility */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDark
            ? 'bg-gradient-to-b from-[#040b16]/48 via-[#050d1a]/58 to-[#030712]/78'
            : 'bg-gradient-to-b from-slate-50/42 via-slate-100/52 to-slate-100/72'
        }`}
      />
    </div>
  );
};

interface CyberOtHeroFrameProps {
  isDark: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Widescreen Cyber OT command centerpiece frame used for Dashboard & Manual heroes.
 * Displays the isometric shielded OT network (Dark) or architectural PLC optical
 * sculpture (Light) clearly on the right while maintaining strong text contrast on the left.
 */
export const CyberOtHeroFrame: React.FC<CyberOtHeroFrameProps> = ({
  isDark,
  children,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-300/80 bg-white/90 shadow-sm dark:border-cyan-500/25 dark:bg-[#081322]/90 ${className}`}
    >
      {!imgFailed && (
        <img
          src={isDark ? darkHeroImg : lightHeroImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-right select-none transition-opacity duration-300 ${
            isDark ? 'opacity-90' : 'opacity-95'
          }`}
        />
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isDark
            ? 'bg-gradient-to-r from-[#050d1a]/96 via-[#081526]/82 to-[#061322]/32'
            : 'bg-gradient-to-r from-white/95 via-white/82 to-white/25'
        }`}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
