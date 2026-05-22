/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface CurrencyBarProps {
  coins: number;
  gems: number;
  trophies: number;
  brawlerName?: string;
  badgeContent?: string;
  avatarUrl?: string;
  onTabChange?: (tab: string) => void;
  onResetStats?: () => void;
}

export default function CurrencyBar({
  coins,
  gems,
  trophies,
  brawlerName = 'PLAYER_X',
  badgeContent = 'LV.42',
  avatarUrl = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCz4V56kMqCm63SrXxjJVUuELBQ7AeknW5lXn2ZuWdCieIjM4HI4LJJHvZhuqLFGRClXBlBL7sd-OIXHp-lnWbUMOXLlUZdKtd-zOlQX7CjbIIdJ117RMi4vxXHuixCj-8BwdHVysShYdA2qLQI8bFrpY35hv_kCmhuET9mzIDs5vLVxbU1r_ZsmDgPdKbyQwiXuO0itmMV1Y-SITAS1OzijvC3412ywoQ0tgd-JS4tzWNxRqkTV21ZjD3bAuZYVnugwSUyb1O7S8c',
  onTabChange,
  onResetStats
}: CurrencyBarProps) {
  return (
    <header className="w-full sticky top-0 z-50 bg-[#1e1e32] border-b-4 border-[#4e4632] shadow-[0_6px_0_0_rgba(0,0,0,0.35)] flex justify-between items-center px-4 py-2">
      {/* Profile Header */}
      <div 
        className="flex items-center gap-3 active:scale-95 transition-transform cursor-pointer"
        onClick={() => onTabChange && onTabChange('LOBBY')}
      >
        <div className="w-11 h-11 rounded-xl bg-[#0094fd] border-2 border-black p-0.5 shadow-[0_4px_0_0_rgba(0,0,0,1)] relative">
          <img 
            alt="Player Profile avatar" 
            className="w-full h-full rounded-lg object-cover" 
            src={avatarUrl}
            referrerPolicy="no-referrer"
          />
          <div className="absolute -bottom-2 -right-2 bg-[#b50e1f] text-white font-anybody font-extrabold text-[10px] px-1 rounded border border-black shadow">
            {badgeContent}
          </div>
        </div>
        <div className="hidden xs:block text-left">
          <h1 className="font-anybody text-sm font-black text-white hover:text-[#ffcc00] tracking-tight uppercase">
            {brawlerName}
          </h1>
          <p className="text-[10px] text-[#secondary] font-semibold tracking-widest text-[#a1c9ff]">
            BATTLE CLASH
          </p>
        </div>
      </div>

      {/* Reactive Currencies Hub */}
      <div className="flex items-center gap-2 xs:gap-3 bg-black/40 px-3 py-1.5 rounded-full border border-[#4e4632]">
        {/* Gems */}
        <div className="flex items-center gap-1.5 select-none" title="Gems">
          <span className="text-sm xs:text-base">💎</span>
          <motion.span 
            key={gems}
            initial={{ scale: 1.3, color: '#ffb4ab' }}
            animate={{ scale: 1, color: '#ffe08b' }}
            transition={{ duration: 0.25 }}
            className="font-anybody font-extrabold text-[#ffe08b] text-[12px] md:text-sm"
          >
            {gems.toLocaleString()}
          </motion.span>
        </div>

        <div className="w-px h-3.5 bg-[#4e4632]" />

        {/* Coins */}
        <div className="flex items-center gap-1.5 select-none" title="Coins">
          <span className="text-sm xs:text-base">🪙</span>
          <motion.span 
            key={coins}
            initial={{ scale: 1.3, color: '#ffcc00' }}
            animate={{ scale: 1, color: '#e2e0fc' }}
            transition={{ duration: 0.25 }}
            className="font-anybody font-extrabold text-[#e2e0fc] text-[12px] md:text-sm"
          >
            {coins.toLocaleString()}
          </motion.span>
        </div>

        <div className="w-px h-3.5 bg-[#4e4632]" />

        {/* Trophies */}
        <div className="flex items-center gap-1.5 select-none" title="Trophies">
          <span className="text-sm xs:text-base">🏆</span>
          <span className="font-anybody font-extrabold text-[#ffedc3] text-[12px] md:text-sm">
            {trophies.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Social / Info buttons */}
      <div className="flex gap-1.5">
        <button 
          onClick={() => onTabChange && onTabChange('SHOP')}
          className="w-9 h-9 flex items-center justify-center bg-[#333348] border-2 border-black rounded-lg chunky-shadow active:translate-y-1 active:shadow-none transition-all hover:brightness-110"
          title="In Game Shop"
        >
          <Sparkles className="w-4 h-4 text-yellow-300 fill-yellow-300" />
        </button>
        {onResetStats && (
          <button 
            onClick={onResetStats}
            className="hidden xs:flex w-9 h-9 items-center justify-center bg-[#b50e1f] border-2 border-black rounded-lg chunky-shadow active:translate-y-1 active:shadow-none transition-all hover:brightness-110"
            title="Reset simulated gold/gems to default"
          >
            <span className="text-[10px] text-white font-anybody font-black">RESET</span>
          </button>
        )}
      </div>
    </header>
  );
}
