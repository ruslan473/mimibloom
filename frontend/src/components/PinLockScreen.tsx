import { useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import { RibbonBow } from './PinkDecor';

interface Props {
  displayName: string;
  onUnlock: () => void;
}

export function PinLockScreen({ displayName, onUnlock }: Props) {
  const [pin, setPin] = useState('');
  const [shake, setShake] = useState(false);
  const [checking, setChecking] = useState(false);

  const pressDigit = async (digit: string) => {
    if (checking || pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      setChecking(true);
      try {
        const res = await api.verifyPin(next);
        if (res.valid) {
          onUnlock();
        } else {
          setShake(true);
          setTimeout(() => {
            setShake(false);
            setPin('');
          }, 420);
        }
      } catch {
        setPin('');
      } finally {
        setChecking(false);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 theme-strawberry-milk flex flex-col items-center justify-center px-6"
      style={{ paddingTop: 'var(--safe-top)', paddingBottom: 'var(--safe-bottom)' }}
    >
      <RibbonBow className="w-16 h-10 mb-3" />
      <h2 className="text-xl font-bold text-[#d83a76]">Секретный дневничок</h2>
      <p className="text-sm text-[#8f6376] mt-1 mb-6">Привет, {displayName}! Введи свой розовый PIN 🩷</p>

      <motion.div
        animate={shake ? { x: [-10, 10, -8, 8, 0] } : {}}
        transition={{ duration: 0.35 }}
        className="flex gap-4 mb-8 text-3xl"
      >
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="transition-transform duration-150 scale-105">
            {pin.length > i ? '🩷' : '🤍'}
          </span>
        ))}
      </motion.div>

      <div className="grid grid-cols-3 gap-4 max-w-[260px] w-full">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '🎀', '0', '⌫'].map((key) => {
          if (key === '🎀') {
            return (
              <div key={key} className="h-16 flex items-center justify-center text-2xl opacity-70 select-none">
                🎀
              </div>
            );
          }
          if (key === '⌫') {
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPin((p) => p.slice(0, -1))}
                className="h-16 rounded-full pill-soft text-xl font-bold flex items-center justify-center"
              >
                ⌫
              </button>
            );
          }
          return (
            <button
              key={key}
              type="button"
              onClick={() => pressDigit(key)}
              className="h-16 rounded-full pill-soft text-2xl font-extrabold text-[#c9326b] flex items-center justify-center"
            >
              {key}
            </button>
          );
        })}
      </div>
    </div>
  );
}
