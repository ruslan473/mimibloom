import { useEffect, useState } from 'react';
import { api } from '../api';
import type { CompanionDto, ShopItem } from '../types';
import { MascotStage } from './MascotStage';
import { RibbonBow } from './PinkDecor';

interface Props {
  companion: CompanionDto;
  mascotMood: 'happy' | 'cozy';
  onUpdated: () => Promise<void>;
  onBurst: (label?: string) => void;
  onToast: (msg: string) => void;
}

export function BoutiqueTab({ companion, mascotMood, onUpdated, onBurst, onToast }: Props) {
  const [items, setItems] = useState<ShopItem[]>([]);
  const [petName, setPetName] = useState(companion.petName);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setPetName(companion.petName);
  }, [companion.petName]);

  useEffect(() => {
    api.getShop().then(setItems);
  }, []);

  const switchPet = async (petType: 'BUNNY' | 'KITTY') => {
    setBusyId(petType);
    try {
      await api.updateCompanion({ petType });
      onBurst(petType === 'KITTY' ? 'Мяу! 🐱' : 'Прыг-скок! 🐰');
      await onUpdated();
    } finally {
      setBusyId(null);
    }
  };

  const savePetName = async () => {
    if (!petName.trim()) return;
    await api.updateCompanion({ petName: petName.trim() });
    onToast(`Теперь её зовут ${petName.trim()} 🎀`);
    await onUpdated();
  };

  const handleSelect = async (item: ShopItem) => {
    setBusyId(item.id);
    try {
      const unlockedBefore = companion.unlockedItems.includes(item.id);
      await api.selectShopItem(item.id);
      onBurst(unlockedBefore ? `${item.emoji} Надето!` : `${item.emoji} Куплено!`);
      onToast(
        unlockedBefore
          ? `Выбрано: ${item.nameRu} 🎀`
          : `Поздравляем с обновкой: ${item.nameRu}! 🌹`
      );
      await onUpdated();
    } catch (e) {
      onToast((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const accessories = items.filter((i) => i.category === 'ACCESSORY');
  const themes = items.filter((i) => i.category === 'THEME');

  return (
    <div className="space-y-4">
      {/* Mascot Dressing Stage */}
      <div className="lace-card p-5 pt-6 text-center relative mt-3">
        <div className="flex justify-center -mt-11 mb-2">
          <RibbonBow className="w-16 h-10 drop-shadow" />
        </div>

        <h2 className="text-lg font-bold text-[#d83a76]">Бутик бантиков и роз 🎀</h2>
        <p className="text-xs font-semibold text-[#946477] mb-4">
          Твои сердечки: <span className="text-[#e84a83] font-extrabold">🩷 {companion.heartsBalance}</span>
        </p>

        <div className="flex justify-center my-2">
          <MascotStage
            petType={companion.petType}
            mood={mascotMood}
            petName={companion.petName}
            accessory={companion.equippedAccessory}
            size="lg"
          />
        </div>

        {/* Bunny / Kitty switcher */}
        <div className="grid grid-cols-2 gap-2.5 mt-5">
          <button
            type="button"
            disabled={busyId !== null}
            onClick={() => switchPet('BUNNY')}
            className={`py-2.5 rounded-full font-extrabold text-xs transition-all ${
              companion.petType === 'BUNNY' ? 'pill-pink' : 'pill-soft text-[#c9326b]'
            }`}
          >
            🐰 Зайка
          </button>
          <button
            type="button"
            disabled={busyId !== null}
            onClick={() => switchPet('KITTY')}
            className={`py-2.5 rounded-full font-extrabold text-xs transition-all ${
              companion.petType === 'KITTY' ? 'pill-pink' : 'pill-soft text-[#c9326b]'
            }`}
          >
            🐱 Котик
          </button>
        </div>

        {/* Pet rename */}
        <div className="flex gap-2 mt-3">
          <input
            type="text"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            maxLength={30}
            className="flex-1 rounded-full border-2 border-pink-200 bg-white px-4 py-2 text-xs font-bold text-[#5a3444] focus:border-pink-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={savePetName}
            className="px-4 py-2 rounded-full pill-soft text-xs font-extrabold text-[#c9326b]"
          >
            Назвать 🩷
          </button>
        </div>
      </div>

      {/* Accessories Shop */}
      <div className="pink-card p-4 space-y-2.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e]">
          Украшения для маскота 👑
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {accessories.map((item) => {
            const unlocked = companion.unlockedItems.includes(item.id);
            const equipped = companion.equippedAccessory === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={busyId === item.id}
                onClick={() => handleSelect(item)}
                className={`p-3 rounded-2xl border-2 text-left transition-all active:scale-95 ${
                  equipped
                    ? 'border-[#ff6aa6] bg-pink-100/90 shadow-sm'
                    : 'border-pink-200 bg-white/90'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-2xl">{item.emoji}</span>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white border border-pink-200 text-[#d83a76]">
                    {equipped ? 'Надето ✓' : unlocked ? 'Надеть' : `🩷 ${item.priceHearts}`}
                  </span>
                </div>
                <div className="text-xs font-extrabold text-[#5a3444] leading-tight">
                  {item.nameRu}
                </div>
                <div className="text-[10px] text-[#8f6376] mt-0.5">{item.descriptionRu}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pink Themes Shop */}
      <div className="pink-card p-4 space-y-2.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e]">
          Розовые обои дневничка 🌷
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {themes.map((item) => {
            const unlocked = companion.unlockedItems.includes(item.id);
            const equipped = companion.equippedTheme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={busyId === item.id}
                onClick={() => handleSelect(item)}
                className={`p-3 rounded-2xl border-2 text-left transition-all active:scale-95 ${
                  equipped
                    ? 'border-[#ff6aa6] bg-pink-100/90 shadow-sm'
                    : 'border-pink-200 bg-white/90'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-2xl">{item.emoji}</span>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white border border-pink-200 text-[#d83a76]">
                    {equipped ? 'Активна ✓' : unlocked ? 'Выбрать' : `🩷 ${item.priceHearts}`}
                  </span>
                </div>
                <div className="text-xs font-extrabold text-[#5a3444] leading-tight">
                  {item.nameRu}
                </div>
                <div className="text-[10px] text-[#8f6376] mt-0.5">{item.descriptionRu}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
