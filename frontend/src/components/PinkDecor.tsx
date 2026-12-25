import { AnimatePresence, motion } from 'framer-motion';

export function RibbonBow({ className = 'w-12 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 76" fill="none" className={className} aria-hidden="true">
      {/* Left flowing ribbon tail */}
      <path
        d="M54 44 C44 55, 34 64, 24 72 L36 69 L41 75 C49 64, 55 54, 60 46 Z"
        fill="#FF85B8"
        stroke="#C93F76"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Right flowing ribbon tail */}
      <path
        d="M66 44 C76 55, 86 64, 96 72 L84 69 L79 75 C71 64, 65 54, 60 46 Z"
        fill="#FF85B8"
        stroke="#C93F76"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Left bow loop */}
      <path
        d="M56 36 C42 10, 10 12, 12 36 C14 55, 42 54, 56 41 Z"
        fill="url(#pinkBowGrad)"
        stroke="#C93F76"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Right bow loop */}
      <path
        d="M64 36 C78 10, 110 12, 108 36 C106 55, 78 54, 64 41 Z"
        fill="url(#pinkBowGrad)"
        stroke="#C93F76"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Inner creases */}
      <path d="M51 37 C38 30, 27 32, 23 37" stroke="#E0528B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M69 37 C82 30, 93 32, 97 37" stroke="#E0528B" strokeWidth="2.2" strokeLinecap="round" />
      {/* Gloss highlights */}
      <ellipse cx="32" cy="24" rx="8" ry="3.5" transform="rotate(-15 32 24)" fill="#FFFFFF" fillOpacity="0.65" />
      <ellipse cx="88" cy="24" rx="8" ry="3.5" transform="rotate(15 88 24)" fill="#FFFFFF" fillOpacity="0.65" />
      {/* Center pearl-pink knot */}
      <rect
        x="51"
        y="27"
        width="18"
        height="22"
        rx="9"
        fill="#FF6CA7"
        stroke="#C93F76"
        strokeWidth="2.8"
      />
      <circle cx="60" cy="36" r="3.5" fill="#FFF2F8" />
      <defs>
        <linearGradient id="pinkBowGrad" x1="12" y1="14" x2="108" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFC0DC" />
          <stop offset="0.5" stopColor="#FF88BB" />
          <stop offset="1" stopColor="#FF6AA6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const PETALS = [
  { id: 1, icon: '🌸', left: '6%', duration: 15, delay: 0, size: 16 },
  { id: 2, icon: '🩷', left: '22%', duration: 19, delay: 3, size: 13 },
  { id: 3, icon: '🎀', left: '42%', duration: 22, delay: 6, size: 15 },
  { id: 4, icon: '🌹', left: '65%', duration: 17, delay: 2, size: 14 },
  { id: 5, icon: '✨', left: '82%', duration: 14, delay: 4, size: 13 },
  { id: 6, icon: '🩷', left: '92%', duration: 20, delay: 8, size: 15 },
];

export function FloatingPetals() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
      {PETALS.map((p) => (
        <span
          key={p.id}
          className="ambient-petal select-none"
          style={{
            left: p.left,
            fontSize: `${p.size}px`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          {p.icon}
        </span>
      ))}
    </div>
  );
}

export interface BurstEvent {
  id: number;
  label?: string;
}

const BURST_PARTICLES = ['🩷', '🎀', '🌹', '✨', '🌸', '💖', '🩷', '✨'];

export function HeartBurst({ bursts }: { bursts: BurstEvent[] }) {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
      <AnimatePresence>
        {bursts.map((b) => (
          <div key={b.id} className="relative">
            {BURST_PARTICLES.map((emoji, idx) => {
              const angle = (idx / BURST_PARTICLES.length) * Math.PI * 2;
              const dist = 70 + (idx % 3) * 26;
              return (
                <motion.span
                  key={idx}
                  initial={{ opacity: 1, scale: 0.4, x: 0, y: 0 }}
                  animate={{
                    opacity: 0,
                    scale: 1.35,
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist - 40,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.95, ease: 'easeOut' }}
                  className="absolute text-2xl select-none"
                >
                  {emoji}
                </motion.span>
              );
            })}
            {b.label && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.85 }}
                animate={{ opacity: 1, y: -42, scale: 1 }}
                exit={{ opacity: 0, y: -70 }}
                transition={{ duration: 1.1 }}
                className="px-4 py-1.5 rounded-full bg-white/95 border-2 border-pink-300 shadow-lg text-sm font-bold text-[#d83a76] whitespace-nowrap -translate-x-1/2"
              >
                {b.label}
              </motion.div>
            )}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function LaceDivider() {
  return (
    <div className="flex items-center justify-center gap-2 my-3 opacity-80 select-none">
      <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-pink-300 to-pink-300" />
      <span className="text-xs tracking-widest text-pink-400">✿ 🎀 ✿</span>
      <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-pink-300 to-pink-300" />
    </div>
  );
}
