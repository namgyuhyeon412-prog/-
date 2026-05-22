/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ShoppingBag, Gift, Coins, AlertCircle } from 'lucide-react';

interface ShopTabProps {
  coins: number;
  gems: number;
  unlockedSkins: string[];
  onAddGems: (amount: number) => void;
  onAddCoins: (amount: number) => void;
  onBuySkin: (skinId: string, cost: number) => void;
  onOpenChest: (costCoins: number, costGems: number, title: string) => void;
}

export default function ShopTab({
  coins,
  gems,
  unlockedSkins,
  onAddGems,
  onAddCoins,
  onBuySkin,
  onOpenChest
}: ShopTabProps) {
  const [filter, setFilter] = useState<string>('ALL');
  const [purchaseNotice, setPurchaseNotice] = useState<string | null>(null);
  const [showError, setShowError] = useState<string | null>(null);

  const hasNeonOverlord = unlockedSkins.includes('neon-overlord');

  const triggerNotice = (msg: string) => {
    setPurchaseNotice(msg);
    setTimeout(() => setPurchaseNotice(null), 3500);
  };

  const triggerError = (msg: string) => {
    setShowError(msg);
    setTimeout(() => setShowError(null), 3000);
  };

  const handleBuyNeonOverlord = () => {
    if (hasNeonOverlord) {
      triggerNotice("Already owned! Select this skin variant for Striker X anytime!");
      return;
    }
    if (gems < 450) {
      triggerError("NOT ENOUGH GEMS! Buy more Gems or double-tap Gem Packs below!");
      return;
    }
    onBuySkin('neon-overlord', 450);
    triggerNotice("👑 UNLOCKED LEGENDARY 'NEON OVERLORD' SKIN FOR STRIKER X!");
  };

  const handleGemPurchase = (amount: number, label: string) => {
    onAddGems(amount);
    triggerNotice(`⚡ PURCHASED ${label}! Added +${amount} Gems to your account!`);
  };

  const handleCoinPurchase = (amount: number, label: string) => {
    onAddCoins(amount);
    triggerNotice(`🪙 PURCHASED ${label}! Added +${amount} Coins to your wallet!`);
  };

  const handleBuyWarChest = () => {
    if (coins < 15000) {
      triggerError("INSUFFICIENT COINS! Need 15,000 Coins for the epic War Chest.");
      return;
    }
    onOpenChest(15000, 0, 'WAR CHEST');
  };

  const handleBuyCommonCrate = () => {
    if (coins < 2500) {
      triggerError("NOT ENOUGH COINS! Need 2,500 Coins for the Common Crate.");
      return;
    }
    onOpenChest(2500, 0, 'COMMON CRATE');
  };

  const handleBuyEpicCache = () => {
    if (gems < 150) {
      triggerError("NOT ENOUGH GEMS! Need 150 Gems for the Epic Cache.");
      return;
    }
    onOpenChest(0, 150, 'EPIC CACHE');
  };

  const filterTabs = [
    { id: 'ALL', label: 'ALL ITEMS' },
    { id: 'SKINS', label: 'SKINS' },
    { id: 'BOXES', label: 'BOXES' },
    { id: 'CURRENCY', label: 'CURRENCY' }
  ];

  return (
    <div className="flex-grow w-full h-full flex flex-col p-4 bg-[#111125] overflow-y-auto pb-24 scrollbar-hide select-none relative">
      
      {/* Dynamic Popups or Notifications */}
      <AnimatePresence>
        {purchaseNotice && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-16 left-4 right-4 z-50 bg-[#0094fd] border-4 border-black p-3.5 rounded-xl text-center shadow-2xl"
          >
            <p className="font-anybody text-xs font-black text-white italic tracking-wide">
              {purchaseNotice}
            </p>
          </motion.div>
        )}
        {showError && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-16 left-4 right-4 z-50 bg-[#b50e1f] border-4 border-black p-3 rounded-xl text-center shadow-2xl"
          >
            <p className="font-anybody text-xs font-black text-white italic tracking-wide flex items-center justify-center gap-1.5">
              <AlertCircle className="w-4 h-4" /> {showError}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Categories Selectors Carousel */}
      <section className="mb-4">
        <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide">
          {filterTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-5 py-2 rounded-full font-anybody text-[11px] font-black border-b-4 whitespace-nowrap active:translate-y-0.5 active:border-b-0 transition-all select-none cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#0094fd] text-white border-[#004880]'
                  : 'bg-[#333348] text-[#d2c5ab] border-black hover:brightness-110'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Daily Deal: Neon Overlord Skin */}
      {(filter === 'ALL' || filter === 'SKINS') && (
        <section className="mb-6">
          <div className="flex justify-between items-end mb-2.5">
            <h2 className="font-anybody text-sm font-black text-[#ffcc00] uppercase tracking-tighter italic">DAILY STAR DEAL</h2>
            <span className="bg-[#ffc4bf] text-[#b50e1f] font-anybody text-[10px] font-black px-2 py-0.5 rounded-lg rotate-[2deg] shadow">
              EXPIRES IN 04:22:10
            </span>
          </div>

          <div className="relative bg-[#0094fd] rounded-2xl p-5 border-4 border-[#004880] chunky-shadow overflow-hidden group">
            <div className="absolute top-2 right-2 bg-[#b50e1f] text-white font-anybody font-extrabold text-[12px] px-3 py-1.5 rotate-[12deg] z-10 border-2 border-black/80 shadow">
              -50% OFF
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
              <div className="text-center md:text-left">
                <span className="bg-[#ffcc00] text-[#3d2f00] font-anybody text-[9px] font-black px-2 py-0.5 rounded-md uppercase mb-1 inline-block">
                  LEGENDARY SKIN
                </span>
                <h3 className="font-anybody text-lg font-black text-[#002b4f] leading-none mb-1">
                  NEON OVERLORD
                </h3>
                <p className="text-[10px] text-white font-bold opacity-90 leading-normal max-w-xs">
                  Striker X dark suit variant featuring purple neon outlines and dual plasma blasters.
                </p>
              </div>

              {/* Character Image */}
              <div className="w-36 h-36 flex items-center justify-center transform group-hover:scale-105 transition-transform pointer-events-none">
                <img 
                  alt="Neon Overlord" 
                  className="max-h-full max-w-full object-contain filter drop-shadow-[0_8px_8px_rgba(0,0,0,0.5)] bg-slate-900/40 rounded-full p-2" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAbtInjRPjXl3da1gH_ivPEvmrSF8BjVgv2Y_1lHXoOJA4uefcEnfJitKgdJTXMelwPK_KTSp7M9900ERcoNiLlhxHxPQLfOmgzSiOvmdWTNBjY-DIeKzAa8jSJZmJABnOOMNNzFtKPdAFL4RddlCReVwH1aGAOpNZg3Zoejkyr1UujdhUtDT3jszZRu9gvQPyYLKLTfyhh63sNUjVOwiAusIeGai1jUS4aON7pwrx-8dVEOn2ly61BHdGRA0y-vGqIhcfoq-GfIBE"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Purchase button */}
              <button 
                onClick={handleBuyNeonOverlord}
                className="w-full md:w-auto bg-[#ffcc00] text-[#3d2f00] font-anybody text-sm font-black py-3 px-6 rounded-xl border-2 border-black border-b-8 shadow-md active:translate-y-1.5 active:border-b-2 transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
              >
                {hasNeonOverlord ? (
                  "OWNED ✅"
                ) : (
                  <>
                    <span>💎 450</span>
                    <span className="line-through opacity-50 text-[10px] ml-1">900</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Featured Coin & Gem Chest Bundles */}
      {(filter === 'ALL' || filter === 'BOXES') && (
        <section className="mb-6 space-y-4">
          <h2 className="font-anybody text-sm font-black text-[#ffcc00] uppercase tracking-tighter italic">MYSTIC CRATE REWARDS</h2>
          <div className="grid grid-cols-1 gap-4">
            
            {/* Gem Stash Bundle */}
            <div className="bg-[#28283d] rounded-2xl p-4 border-4 border-[#4e4632] chunky-shadow flex gap-4 items-center">
              <div className="w-20 h-20 bg-[#0c0c1f] rounded-xl flex items-center justify-center border border-[#4e4632] shrink-0 pointer-events-none">
                <img 
                  alt="Gems Pile stash" 
                  className="w-16 h-16 object-contain" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuD82m_o-xvzmGHM6Gk0mJinRqB-iuSLeR3xgxS1t_4aBCkO2QYl6ht4CIReHVW7T89YNNBS93xHKGuq7URcnRAkw2rPcfTY_NrFkyxAVz3dzZHe-RdW9CDMY0IcXf29CMml0_LoGkENGVRdGSjfQrYM6H5l0SmrotNFR5FzmKDi4ijzsx6EVahKcKxF8zaLFQHE6Zh1r4H8xa04Z19xnkdSCEyG4S7AO9T3JEDE8uN0Fb9Cj463zl-vOfVFvj2wjrgy5P_ZiGi3sio"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-grow">
                <h3 className="font-anybody text-[#ffe08b] text-sm font-black uppercase leading-none mb-1">MEGA GEMS STASH</h3>
                <p className="text-[10px] text-[#d2c5ab] mb-2 leading-none">Instant simulated currency inject credits</p>
                <button 
                  onClick={() => handleGemPurchase(1500, 'MEGA GEM STASH')}
                  className="bg-[#0094fd] text-white font-anybody text-[11px] font-bold py-2 px-4 rounded-lg border-b-4 border-[#004880] active:translate-y-1 active:border-b-0 transition-all cursor-pointer"
                >
                  ADD +1,500 GEMS FREE
                </button>
              </div>
            </div>

            {/* War Chest Bundle */}
            <div className="bg-[#28283d] rounded-2xl p-4 border-4 border-[#4e4632] chunky-shadow flex gap-4 items-center">
              <div className="w-20 h-20 bg-[#0c0c1f] rounded-xl flex items-center justify-center border border-[#4e4632] shrink-0 pointer-events-none">
                <img 
                  alt="Epic war loot chest" 
                  className="w-16 h-16 object-contain" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDhgO4n7WqzwCaBB2u7Lkc2pnud3iK9ZY3x6QTwhh4xO_WewkfqVl69wjIQFnIkdY-5UiFfOTDTQeMOGe5u8c8sLPGpuHm2TiB8AxMnZwojbldZ2ohDX3dLQPsIdDFL4wvIAO8q7kgx5sFoM1YKXgE0YVmw0fQ9QtIpbTJ040tYgHQHwgTuUDswC6WQuNsqQ_-t5jbqmrbfEXgKjSP8RV1F8UM_JeHlCSuSYDuNbDWSOjNFoOBdG0JoV8MGpK65fkJB4FNAgFOzY0g"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-grow">
                <h3 className="font-anybody text-[#0094fd] text-sm font-black uppercase leading-none mb-1">WAR CHEST</h3>
                <p className="text-[10px] text-[#d2c5ab] mb-2 leading-none">Unlock randomized drops containing heavy loot!</p>
                <button 
                  onClick={handleBuyWarChest}
                  className="bg-[#ffcc00] text-[#3d2f00] font-anybody text-[11px] font-black py-2 px-4 rounded-lg border-b-4 border-yellow-700 active:translate-y-1 active:border-b-0 transition-all cursor-pointer"
                >
                  🪙 15,000
                </button>
              </div>
            </div>

          </div>
        </section>
      )}

      {/* Loot Boxes segment */}
      {(filter === 'ALL' || filter === 'BOXES') && (
        <section className="mb-6 space-y-4">
          <h2 className="font-anybody text-sm font-black text-[#ffcc00] uppercase tracking-tighter italic">LOOT BOXES</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Common Crate */}
            <div className="bg-[#28283d] rounded-2xl p-4 border-4 border-[#4e4632] chunky-shadow flex justify-between items-center group overflow-hidden">
              <div className="text-left shrink-0">
                <h4 className="font-anybody text-sm font-black text-[#ffcc00] mb-0.5">COMMON CRATE</h4>
                <p className="text-[10px] text-[#d2c5ab] mb-2 leading-none">Contains Skins or Scraps</p>
                <button 
                  onClick={handleBuyCommonCrate}
                  className="bg-[#0094fd] text-white font-anybody text-[11px] font-black py-2 px-4 rounded-xl border-b-4 border-[#004880] active:translate-y-0.5 active:border-b-0 transition-all cursor-pointer"
                >
                  🪙 2,500
                </button>
              </div>
              <div className="w-20 h-20 transform group-hover:scale-110 transition-transform pointer-events-none">
                <img 
                  alt="Crate Box" 
                  className="w-full h-full object-contain" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCiK2dY6pdFjx8KX0YN8VGnIWQ-0HugM7pH0KR0WZZz4EOEGc9AVowwS-waVX8ECyxd4ihAQ3eObKmSM0HmaRshr1rroWr6tbLmAVcbYHFjWYWyW8qqsJpmdY57p0WrFnsU3sMeQqj0K0BM0bvkpSU2ZWTAawx_7AVgyWRqldoPILzLFTlOgfE4cVjsYSnbhTUSehmkUkZtnOaENxqZCOqJgv4uGcRhGwFeiuSy97lOPtYws6vCiTcQ1nbS3gs1dNM6xPFo934--BQ"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Epic Cache */}
            <div className="bg-[#28283d] rounded-2xl p-4 border-4 border-[#4e4632] chunky-shadow flex justify-between items-center group overflow-hidden">
              <div className="text-left shrink-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <h4 className="font-anybody text-sm font-black text-[#ffcc00]">EPIC CACHE</h4>
                  <span className="bg-[#b50e1f] text-white text-[8px] font-bold px-1 rounded uppercase">HOT</span>
                </div>
                <p className="text-[10px] text-[#d2c5ab] mb-2 leading-none">Guaranteed high drops</p>
                <button 
                  onClick={handleBuyEpicCache}
                  className="bg-[#ffcc00] text-[#3d2f00] font-anybody text-[11px] font-black py-2 px-4 rounded-xl border-b-4 border-yellow-700 active:translate-y-0.5 active:border-b-0 transition-all cursor-pointer"
                >
                  💎 150
                </button>
              </div>
              <div className="w-20 h-20 transform group-hover:scale-110 transition-transform pointer-events-none">
                <img 
                  alt="Epic cache Box" 
                  className="w-full h-full object-contain" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDfYX_VukDi2ZuhSp8_tg_l_vKL2vPRWJdReJlGmrnid_kSU24fEwUdxThFP2Jm1vAyYwVvjEf6Zb5cLBlkcyMgHeAOzv07Aaj3syJCZunYcHhIbwrftdlTwMlQFI17n5sOo7SFh2HbiO8tTXrLQLXG1It13krwd-LcV5PAvxP5J1Dhvz7SwQEJOCzxEyVY6vnoQnhMkyXHlChuczb9dD8NObvs4G1ineOZjmfXVqH-0gxkvUZkgFaV9NaCWVIllwDVXPhkGYuDdEQ"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

          </div>
        </section>
      )}

      {/* Currency Resource Packs Segment */}
      {(filter === 'ALL' || filter === 'CURRENCY') && (
        <section className="mb-6 space-y-4">
          <h2 className="font-anybody text-sm font-black text-[#ffcc00] uppercase tracking-tighter italic">RESOURCE PACKS</h2>
          <div className="grid grid-cols-2 gap-4">
            
            {/* Coins pack 1 */}
            <div 
              onClick={() => handleCoinPurchase(5000, '5,000 COINS')}
              className="bg-[#1e1e32] rounded-xl p-4 border-2 border-[#4e4632] chunky-shadow text-center cursor-pointer hover:bg-[#28283d] transition-all flex flex-col items-center"
            >
              <span className="text-4xl mb-2">🪙</span>
              <span className="font-anybody text-xs font-black text-[#d2c5ab] mb-3">5,000 COINS</span>
              <button className="w-full bg-[#ffcc00] text-[#3d2f00] font-anybody text-xs font-black py-1.5 rounded-lg">
                $0.99
              </button>
            </div>

            {/* Coins pack 2 */}
            <div 
              onClick={() => handleCoinPurchase(25000, '25,000 COINS')}
              className="bg-[#1e1e32] rounded-xl p-4 border-2 border-[#4e4632] chunky-shadow text-center cursor-pointer hover:bg-[#28283d] transition-all flex flex-col items-center relative"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#b50e1f] text-white text-[8px] font-black px-2 py-0.5 rounded-full border border-black shadow">
                POPULAR
              </div>
              <span className="text-4xl mb-2">💰</span>
              <span className="font-anybody text-xs font-black text-[#d2c5ab] mb-3">25,000 COINS</span>
              <button className="w-full bg-[#ffcc00] text-[#3d2f00] font-anybody text-xs font-black py-1.5 rounded-lg">
                $3.99
              </button>
            </div>

            {/* Gems pack 1 */}
            <div 
              onClick={() => handleGemPurchase(500, '500 GEMS')}
              className="bg-[#1e1e32] rounded-xl p-4 border-2 border-[#4e4632] chunky-shadow text-center cursor-pointer hover:bg-[#28283d] transition-all flex flex-col items-center"
            >
              <span className="text-4xl mb-2">💎</span>
              <span className="font-anybody text-xs font-black text-[#d2c5ab] mb-3">500 GEMS</span>
              <button className="w-full bg-[#0094fd] text-white font-anybody text-xs font-black py-1.5 rounded-lg">
                $1.99
              </button>
            </div>

            {/* Gems pack 2 */}
            <div 
              onClick={() => handleGemPurchase(2500, '2,500 GEMS')}
              className="bg-[#1e1e32] rounded-xl p-4 border-2 border-[#4e4632] chunky-shadow text-center cursor-pointer hover:bg-[#28283d] transition-all flex flex-col items-center relative"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#ffcc00] text-black text-[8px] font-black px-2 py-0.5 rounded-full border border-black shadow">
                BEST VALUE
              </div>
              <span className="text-4xl mb-2">✨</span>
              <span className="font-anybody text-xs font-black text-[#d2c5ab] mb-3">2,500 GEMS</span>
              <button className="w-full bg-[#0094fd] text-white font-anybody text-xs font-black py-1.5 rounded-lg">
                $9.99
              </button>
            </div>

          </div>
        </section>
      )}

    </div>
  );
}
