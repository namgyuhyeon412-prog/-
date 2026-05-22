/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpCircle, ShieldCheck, Zap, Coins, Bolt, Lock, Check } from 'lucide-react';
import { Brawler } from '../types';

interface HeroesTabProps {
  brawlers: Brawler[];
  activeBrawlerId: string;
  coins: number;
  gems: number;
  onSelectBrawler: (id: string) => void;
  onUpgradeBrawler: (id: string, cost: number) => void;
  onUnlockBrawler: (id: string, coinsCost: number, gemsCost: number) => void;
}

export default function HeroesTab({
  brawlers,
  activeBrawlerId,
  coins,
  gems,
  onSelectBrawler,
  onUpgradeBrawler,
  onUnlockBrawler
}: HeroesTabProps) {
  // Local state to track which brawler is currently being inspected in detail
  const [inspectedId, setInspectedId] = useState<string>(activeBrawlerId);
  const [showUpgradeSuccess, setShowUpgradeSuccess] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const currentBrawler = brawlers.find(b => b.id === inspectedId) || brawlers[0];

  const handleUpgrade = () => {
    const upgradeCost = currentBrawler.level * 800; // Scaled upgrade cost
    if (coins < upgradeCost) {
      setErrorBanner('INSUFFICIENT COINS! Play battles or buy them in the Shop!');
      setTimeout(() => setErrorBanner(null), 3000);
      return;
    }

    onUpgradeBrawler(currentBrawler.id, upgradeCost);
    setShowUpgradeSuccess(true);
    setTimeout(() => {
      setShowUpgradeSuccess(false);
    }, 1200);
  };

  const handleUnlock = () => {
    const coinCost = 15000;
    const gemCost = 300;

    if (coins < coinCost && gems < gemCost) {
      setErrorBanner('NOT ENOUGH CURRENCY! Need 15k Coins or 300 Gems to unlock!');
      setTimeout(() => setErrorBanner(null), 3000);
      return;
    }

    // Try unlocking with Coins first if available, else Gems
    if (coins >= coinCost) {
      onUnlockBrawler(currentBrawler.id, coinCost, 0);
    } else {
      onUnlockBrawler(currentBrawler.id, 0, gemCost);
    }
  };

  const isCurrentActive = currentBrawler.id === activeBrawlerId;

  return (
    <div className="flex-grow w-full h-full flex flex-col p-4 bg-[#111125] overflow-y-auto pb-24 scrollbar-hide select-none">
      
      {/* Insufficient Currency Warning Banner */}
      <AnimatePresence>
        {errorBanner && (
          <motion.div 
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            className="fixed top-16 left-4 right-4 z-50 bg-[#b50e1f] border-4 border-black p-3 rounded-xl shadow-2xl text-center"
          >
            <p className="font-anybody text-xs font-black text-white italic tracking-wide">
              ⚠️ {errorBanner}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Selection Details (Top Half Showcase Card) */}
      <section className="relative bg-[#1a1a2e] rounded-3xl p-5 border-4 border-[#4e4632] shadow-[0_8px_0_0_rgba(0,0,0,0.4)] overflow-hidden">
        {/* Upgrade Success Burst Glow */}
        <AnimatePresence>
          {showUpgradeSuccess && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-yellow-400/20 glow-platform mix-blend-screen pointer-events-none z-20 flex flex-col items-center justify-center"
            >
              <div className="bg-[#ffcc00] border-4 border-black px-4 py-2 rounded-xl rotate-[-4deg] shadow-lg">
                <span className="font-anybody text-base font-black text-black">LEVEL UP! ⚡</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative z-10 flex flex-col items-center">
          {/* Splash Artwork */}
          <div className="w-44 h-56 relative mb-4 flex items-center justify-center">
            <motion.img 
              key={currentBrawler.id}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="max-h-full max-w-full object-contain filter drop-shadow-[0_12px_0_rgba(0,0,0,0.5)]" 
              src={currentBrawler.splashUrl}
              referrerPolicy="no-referrer"
            />
            
            {/* Level Label Badge overlay */}
            {currentBrawler.unlocked && (
              <div className="absolute top-0 right-0 bg-[#ffc4bf] text-[#68000b] px-2.5 py-0.5 rounded-lg border-2 border-black rotate-6 font-anybody text-[10px] font-black shadow-md">
                LVL {currentBrawler.level}
              </div>
            )}
          </div>

          <h2 className="font-anybody text-xl font-black text-[#ffcc00] tracking-tighter uppercase drop-shadow-[0_2px_0_black] mb-2">
            {currentBrawler.name}
          </h2>
          
          <p className="text-xs text-[#d2c5ab] font-medium text-center max-w-sm mb-4 leading-tight italic">
            "{currentBrawler.description}"
          </p>

          {/* Stat Bars Grid */}
          <div className="w-full space-y-2.5 mb-5 px-1 bg-black/30 p-3 rounded-2xl border border-[#4e4632]/50">
            {/* Attack Stat */}
            <div>
              <div className="flex justify-between items-center font-anybody text-[10px] uppercase font-bold text-[#ffcd00] tracking-wider mb-0.5">
                <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5" /> ATTACK POWER</span>
                <span>{currentBrawler.stats.attack}/100</span>
              </div>
              <div className="h-4 w-full bg-[#0c0c1f] rounded-full border border-black overflow-hidden relative">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${currentBrawler.stats.attack}%` }}
                  className="h-full bg-[#ffcc00] progress-3d rounded-full" 
                />
              </div>
            </div>

            {/* Defense Stat */}
            <div>
              <div className="flex justify-between items-center font-anybody text-[10px] uppercase font-bold text-[#a1c9ff] tracking-wider mb-0.5">
                <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> DEFENSE ARMOR</span>
                <span>{currentBrawler.stats.defense}/100</span>
              </div>
              <div className="h-4 w-full bg-[#0c0c1f] rounded-full border border-black overflow-hidden relative">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${currentBrawler.stats.defense}%` }}
                  className="h-full bg-[#0094fd] progress-3d rounded-full" 
                />
              </div>
            </div>

            {/* Utility Stat */}
            <div>
              <div className="flex justify-between items-center font-anybody text-[10px] uppercase font-bold text-[#ffdad7] tracking-wider mb-0.5">
                <span className="flex items-center gap-1"><Bolt className="w-3.5 h-3.5" /> ULT FREQUENCY</span>
                <span>{currentBrawler.stats.utility}/100</span>
              </div>
              <div className="h-4 w-full bg-[#0c0c1f] rounded-full border border-black overflow-hidden relative">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${currentBrawler.stats.utility}%` }}
                  className="h-full bg-[#ffeae8] progress-3d rounded-full" 
                />
              </div>
            </div>
          </div>

          {/* Action Buttons: Unlock, Choose Brawler, or Upgrade */}
          {currentBrawler.unlocked ? (
            <div className="w-full grid grid-cols-2 gap-3.5">
              {/* Select Hero Active toggle */}
              <button 
                onClick={() => onSelectBrawler(currentBrawler.id)}
                disabled={isCurrentActive}
                className={`p-3.5 rounded-2xl chunky-border border-2 border-black flex items-center justify-center gap-2 font-anybody text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  isCurrentActive 
                    ? 'bg-[#1a1a2e] text-[#a1c9ff] opacity-80 cursor-default shadow-none pointer-events-none'
                    : 'bg-[#0094fd] text-white chunky-shadow-secondary active:translate-y-1 active:shadow-none hover:brightness-115'
                }`}
              >
                {isCurrentActive ? (
                  <>
                    <Check className="w-4 h-4 text-[#76FF03]" /> ACTIVE HERO
                  </>
                ) : (
                  'SELECT HERO'
                )}
              </button>

              {/* Upgrade Button */}
              <button 
                onClick={handleUpgrade}
                className="bg-gradient-to-b from-[#ffcc00] to-[#ffedc3] text-[#3d2f00] p-3 rounded-2xl border-2 border-black chunky-shadow active:translate-y-1 active:shadow-none transition-all flex flex-col items-center justify-center cursor-pointer hover:brightness-110"
              >
                <span className="font-anybody text-xs font-black uppercase tracking-wide leading-none">UPGRADE</span>
                <span className="font-sans text-[10px] font-bold opacity-80 leading-normal flex items-center gap-1 mt-0.5">
                  <Coins className="w-3 h-3" /> {(currentBrawler.level * 800).toLocaleString()} Coins
                </span>
              </button>
            </div>
          ) : (
            /* locked Unlock Button */
            <button 
              onClick={handleUnlock}
              className="w-full bg-[#b50e1f] text-white p-4 rounded-2xl border-2 border-black chunky-shadow chunky-shadow-red active:translate-y-1 active:shadow-none transition-all flex justify-between items-center cursor-pointer hover:brightness-110"
            >
              <div className="flex flex-col items-start leading-tight">
                <span className="font-anybody text-xs font-extrabold uppercase flex items-center gap-1.5 leading-none">
                  <Lock className="w-3.5 h-3.5" /> UNLOCK CHARACTER
                </span>
                <span className="text-[10px] font-medium opacity-80 mt-0.5">Tap to Instant Recruit</span>
              </div>
              <div className="flex items-center gap-2 font-anybody text-xs font-black">
                <span>15,000 🪙</span>
                <span className="opacity-50 text-[10px]">or</span>
                <span>300 💎</span>
              </div>
            </button>
          )}

        </div>
      </section>

      {/* Grid List Segment (Bottom Half Grid) */}
      <section className="space-y-3 mt-5">
        <div className="flex justify-between items-center">
          <h3 className="font-anybody text-[11px] font-black text-[#d2c5ab] uppercase tracking-wider">
            BRAWLERS IN DECK ({brawlers.filter(b => b.unlocked).length} / {brawlers.length})
          </h3>
          <span className="text-[10px] text-[#secondary] font-anybody font-extrabold text-[#0094fd] uppercase">
            SIMULATION DECKS
          </span>
        </div>

        {/* Brawlers Cards Display Grid */}
        <div className="grid grid-cols-3 gap-3.5">
          {brawlers.map((brawler) => {
            const isSelectedCard = inspectedId === brawler.id;
            const isActiveInGame = brawler.id === activeBrawlerId;

            return (
              <div 
                key={brawler.id}
                onClick={() => setInspectedId(brawler.id)}
                className={`relative aspect-square rounded-2xl border-2 p-1 flex items-center justify-center cursor-pointer hover:scale-105 transition-all select-none ${
                  isSelectedCard 
                    ? 'bg-[#ffeae8] border-[#ffcc00] ring-4 ring-[#ffcc00] ring-offset-4 ring-offset-[#111125]' 
                    : 'bg-[#1e1e32] border-black chunky-shadow'
                }`}
              >
                {/* Active check indicator glow */}
                {isActiveInGame && (
                  <div className="absolute top-1 left-1 bg-[#0094fd] p-0.5 rounded-md border border-black z-20">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </div>
                )}

                {/* Card artwork */}
                <div className={`w-full h-full flex items-center justify-center overflow-hidden p-1 ${!brawler.unlocked ? 'grayscale contrast-125 brightness-50' : ''}`}>
                  <img 
                    alt={brawler.name}
                    className="max-h-full max-w-full object-contain" 
                    src={brawler.cardUrl}
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Level Tag Label or locked status indicator icon */}
                <div className="absolute bottom-1 right-1 bg-black/75 px-1.5 py-0.5 rounded border border-black text-[9px] font-anybody font-black">
                  {brawler.unlocked ? (
                    <span className="text-[#ffcc00]">L{brawler.level}</span>
                  ) : (
                    <Lock className="w-2.5 h-2.5 text-red-500" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
