import { motion } from 'framer-motion';
import { ACCESSORY_BADGE } from '../types';

interface Props {
  petType: 'BUNNY' | 'KITTY';
  mood: 'happy' | 'cozy';
  petName: string;
  accessory: string;
  size?: 'sm' | 'md' | 'lg';
  onPet?: () => void;
}

export function MascotStage({
  petType,
  mood,
  petName,
  accessory,
  size = 'lg',
  onPet,
}: Props) {
  const imgSrc =
    petType === 'KITTY'
      ? mood === 'cozy'
        ? '/assets/kitty-cozy.webp'
        : '/assets/kitty-happy.webp'
      : mood === 'cozy'
        ? '/assets/bunny-cozy.webp'
        : '/assets/bunny-happy.webp';

  const dims =
    size === 'sm' ? 'w-20 h-20' : size === 'md' ? 'w-28 h-28' : 'w-36 h-36';
  const badge = ACCESSORY_BADGE[accessory] || ACCESSORY_BADGE['pink-bow'];

  return (
    <motion.button
      type="button"
      onClick={onPet}
      whileTap={{ scale: 0.9, rotate: -3 }}
      animate={{ y: [0, -5, 0] }}
      transition={{ y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } }}
      className="relative inline-flex items-center justify-center focus:outline-none group"
      aria-label={`Погладить ${petName}`}
    >
      {/* Soft pastel rose halo */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-200/80 via-rose-100/70 to-pink-300/70 blur-md scale-105" />

      {/* Circular pastel frame seamlessly matching #FFF5F8 */}
      <div
        className={`relative ${dims} rounded-full overflow-hidden border-[3px] border-white shadow-[0_10px_25px_-6px_rgba(232,74,131,0.35)] bg-[#FFF5F8]`}
      >
        <img
          src={imgSrc}
          alt={petName}
          className="w-full h-full object-cover scale-105 select-none pointer-events-none"
          draggable={false}
        />
      </div>

      {/* Equipped boutique accessory badge */}
      <motion.span
        animate={{ rotate: [-6, 6, -6] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-1 -right-1 w-9 h-9 rounded-full bg-white border-2 border-pink-300 shadow-md flex items-center justify-center text-lg select-none"
        title={badge.label}
      >
        {badge.emoji}
      </motion.span>

      {onPet && (
        <span className="absolute -bottom-2 px-2.5 py-0.5 rounded-full bg-white/95 border border-pink-200 text-[11px] font-bold text-[#d83a76] shadow-sm">
          погладить 🩷
        </span>
      )}
    </motion.button>
  );
}
