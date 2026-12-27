interface AmbientBackdropProps {
  chaosLevel: number;
}

const AROMA_MOTES = [
  { left: '8%', top: '18%', size: 10, delay: '0s', duration: '9s', color: 'rgba(255, 176, 32, 0.34)' },
  { left: '19%', top: '72%', size: 7, delay: '1.8s', duration: '11s', color: 'rgba(255, 122, 61, 0.28)' },
  { left: '28%', top: '34%', size: 6, delay: '3.2s', duration: '10s', color: 'rgba(165, 60, 0, 0.16)' },
  { left: '42%', top: '82%', size: 12, delay: '0.6s', duration: '13s', color: 'rgba(253, 175, 30, 0.26)' },
  { left: '56%', top: '24%', size: 8, delay: '2.4s', duration: '12s', color: 'rgba(206, 147, 216, 0.38)' },
  { left: '64%', top: '64%', size: 9, delay: '4.1s', duration: '10.5s', color: 'rgba(255, 122, 61, 0.24)' },
  { left: '74%', top: '16%', size: 11, delay: '1.1s', duration: '14s', color: 'rgba(255, 176, 32, 0.30)' },
  { left: '83%', top: '48%', size: 7, delay: '3.5s', duration: '9.5s', color: 'rgba(255, 77, 46, 0.22)' },
  { left: '91%', top: '78%', size: 10, delay: '2.0s', duration: '12.5s', color: 'rgba(206, 147, 216, 0.32)' },
  { left: '14%', top: '52%', size: 6, delay: '5.0s', duration: '11.5s', color: 'rgba(255, 176, 32, 0.25)' },
];

export function AmbientBackdrop({ chaosLevel }: AmbientBackdropProps) {
  const isChaotic = chaosLevel >= 2;

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Drifting Spice & Lavender Gradient Orbs */}
      <div
        className={`absolute -top-32 -left-24 w-[42vw] h-[42vw] min-w-[320px] min-h-[320px] rounded-full blur-3xl animate-orb-one ${
          isChaotic ? 'opacity-55' : 'opacity-40'
        }`}
        style={{
          background: 'radial-gradient(circle, rgba(255, 176, 32, 0.55) 0%, rgba(255, 122, 61, 0.22) 55%, transparent 75%)',
        }}
      />
      <div
        className={`absolute -top-20 -right-28 w-[44vw] h-[44vw] min-w-[340px] min-h-[340px] rounded-full blur-3xl animate-orb-two ${
          isChaotic ? 'opacity-55' : 'opacity-38'
        }`}
        style={{
          background: isChaotic
            ? 'radial-gradient(circle, rgba(255, 77, 46, 0.55) 0%, rgba(186, 27, 0, 0.24) 55%, transparent 75%)'
            : 'radial-gradient(circle, rgba(255, 122, 61, 0.45) 0%, rgba(255, 77, 46, 0.16) 55%, transparent 75%)',
        }}
      />
      <div
        className="absolute bottom-[-18vh] left-[18%] w-[46vw] h-[46vw] min-w-[340px] min-h-[340px] rounded-full blur-3xl opacity-45 animate-orb-three"
        style={{
          background: 'radial-gradient(circle, rgba(206, 147, 216, 0.5) 0%, rgba(235, 222, 244, 0.3) 55%, transparent 75%)',
        }}
      />
      <div
        className="absolute bottom-[-10vh] right-[-10vw] w-[38vw] h-[38vw] min-w-[280px] min-h-[280px] rounded-full blur-3xl opacity-35 animate-orb-one"
        style={{
          background: 'radial-gradient(circle, rgba(253, 175, 30, 0.45) 0%, rgba(255, 122, 61, 0.18) 55%, transparent 75%)',
          animationDelay: '-5s',
        }}
      />

      {/* Full-viewport Flavour Wave Ribbons echoing Hero section */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.14]"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 1440 900"
      >
        <defs>
          <linearGradient id="bgWaveWarm" x1="0" x2="1440" y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffb020" />
            <stop offset="50%" stopColor="#ff7a3d" />
            <stop offset="100%" stopColor="#ff4d2e" />
          </linearGradient>
          <linearGradient id="bgWavePlum" x1="0" x2="1440" y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ce93d8" />
            <stop offset="50%" stopColor="#ffb020" />
            <stop offset="100%" stopColor="#ff7a3d" />
          </linearGradient>
        </defs>
        <path
          className="animate-wave-dash-slow"
          d="M-60 210 Q 320 90 720 230 T 1500 180"
          stroke="url(#bgWaveWarm)"
          strokeWidth="3"
        />
        <path
          className="animate-wave-dash-slow"
          d="M-60 470 Q 380 590 760 430 T 1500 490"
          stroke="url(#bgWavePlum)"
          strokeWidth="2.5"
          style={{ animationDirection: 'reverse' }}
        />
        <path
          className="animate-wave-dash-slow"
          d="M-60 730 Q 360 610 780 750 T 1500 690"
          stroke="url(#bgWaveWarm)"
          strokeWidth="2.5"
        />
      </svg>

      {/* Soft Rising Aroma / Saffron Motes */}
      {AROMA_MOTES.map((m, idx) => (
        <span
          key={idx}
          className="absolute rounded-full animate-aroma-drift"
          style={{
            left: m.left,
            top: m.top,
            width: `${m.size}px`,
            height: `${m.size}px`,
            background: m.color,
            animationDelay: m.delay,
            animationDuration: m.duration,
          }}
        />
      ))}
    </div>
  );
}
