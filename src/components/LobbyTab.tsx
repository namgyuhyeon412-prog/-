/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Trophy, Mail, Ticket, ClipboardList, Play, Swords } from 'lucide-react';
import { Brawler, Quest } from '../types';

interface LobbyTabProps {
  activeBrawler: Brawler;
  trophies: number;
  questsList: Quest[];
  onPlayPress: () => void;
  onOpenQuests: () => void;
  onOpenBrawlPass: () => void;
}

export default function LobbyTab({
  activeBrawler,
  trophies,
  questsList,
  onPlayPress,
  onOpenQuests,
  onOpenBrawlPass
}: LobbyTabProps) {
  const pendingQuestsCount = questsList.filter(q => !q.completed).length;

  return (
    <div className="flex-grow w-full h-full flex flex-col justify-between p-4 relative overflow-hidden select-none bg-[#111125]">
      {/* Background Lighting & Glow Plates */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vw] max-w-lg glow-platform opacity-70 animate-pulse" />
        <div className="absolute -top-12 -left-12 w-64 h-64 bg-[#ffcc00]/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-[#0094fd]/10 blur-[120px] rounded-full" />
      </div>

      {/* Main Center Area: Brawler Platform & Showcase */}
      <div className="flex-grow flex flex-col items-center justify-center relative z-10 my-4">
        {/* The 3D platform beneath feet */}
        <div className="absolute bottom-6 w-56 h-16 bg-[#0c0c1f] border-b-8 border-black rounded-[100%] scale-y-[0.35] shadow-[0_22px_45px_rgba(0,0,0,0.85)] opacity-80" />
        
        {/* Animated Brawler Splash */}
        <div className="relative float-anim w-64 h-72 flex items-end justify-center pointer-events-none">
          <img 
            alt={activeBrawler.name} 
            className="max-h-full max-w-full object-contain filter drop-shadow-[0_20px_10px_rgba(0,0,0,0.45)] transition-transform duration-300" 
            src={activeBrawler.splashUrl}
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Character Info Card */}
        <div className="mt-4 bg-[#1a1a2e]/90 px-6 py-2.5 rounded-2xl border-2 border-[#ffcc00]/40 backdrop-blur-md shadow-xl text-center min-w-[200px]">
          <h2 className="font-anybody text-lg font-black text-[#ffcc00] tracking-tight uppercase text-stroke-small">
            {activeBrawler.name}
          </h2>
          <div className="flex items-center justify-center gap-2 mt-1">
            <div className="w-24 h-2.5 bg-[#0c0c1f] rounded-full overflow-hidden border border-black/50">
              <div 
                className="h-full bg-gradient-to-r from-[#0094fd] to-[#a1c9ff] rounded-full" 
                style={{ width: `${Math.min(100, (activeBrawler.stats.attack + activeBrawler.stats.defense) / 2)}%` }}
              />
            </div>
            <span className="font-anybody font-extrabold text-[10px] text-[#a1c9ff] uppercase">
              LVL {activeBrawler.level}
            </span>
          </div>
        </div>
      </div>

      {/* Left Side Buttons: Brawl Pass & Quests */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-3.5 z-20">
        {/* Battle Pass Trigger button */}
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpenBrawlPass}
          className="flex items-center gap-3 bg-gradient-to-r from-[#ffe08b] to-[#ffedc3] p-1.5 pr-4 rounded-xl border-2 border-black chunky-shadow active:translate-y-1 active:shadow-none transition-all cursor-pointer group"
        >
          <div className="w-11 h-11 bg-black/20 rounded-lg flex items-center justify-center">
            <Ticket className="w-6 h-6 text-yellow-900 fill-yellow-900" />
          </div>
          <div className="text-left">
            <p className="font-anybody text-[9px] font-black text-yellow-950 uppercase leading-none">BATTLE-PASS</p>
            <p className="font-anybody text-xs font-black text-yellow-950 leading-tight">TIER 14</p>
          </div>
        </motion.button>

        {/* Quests Trigger button */}
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpenQuests}
          className="flex items-center gap-3 bg-[#28283d] p-1.5 pr-4 rounded-xl border-2 border-black chunky-shadow active:translate-y-1 active:shadow-none transition-all cursor-pointer group"
        >
          <div className="w-11 h-11 bg-[#b50e1f]/20 rounded-lg flex items-center justify-center">
            <ClipboardList className="w-6 h-6 text-[#ffc4bf]" />
          </div>
          <div className="text-left">
            <p className="font-anybody text-[9px] font-black text-[#d2c5ab] uppercase leading-none">TASKS</p>
            <p className="font-anybody text-xs font-black text-white leading-tight">
              {pendingQuestsCount > 0 ? `${pendingQuestsCount} NEW` : 'CLEAR!'}
            </p>
          </div>
        </motion.button>
      </div>

      {/* Right Side Widgets: Trophy Board & League */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col items-end gap-3.5 z-20">
        <div className="flex flex-col items-center gap-1 bg-[#1a1a2e] border-2 border-black p-2.5 rounded-2xl chunky-shadow shadow-lg">
          <Trophy className="w-8 h-8 text-[#ffe08b] fill-[#ffe08b]" />
          <p className="font-anybody text-xs font-black text-white">{trophies.toLocaleString()}</p>
          <div className="w-14 h-1.5 bg-[#333348] rounded-full mt-1 overflow-hidden">
            <div className="w-3/4 h-full bg-[#ffcc00] rounded-full" />
          </div>
        </div>

        <button 
          onClick={onOpenQuests}
          className="w-12 h-12 bg-[#0094fd] border-2 border-black rounded-full chunky-shadow active:translate-y-1 active:shadow-none transition-all flex items-center justify-center hover:brightness-110 cursor-pointer"
        >
          <Mail className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Bottom Segment: Play Button and Game Mode Selector */}
      <div className="w-full max-w-sm mx-auto flex flex-col gap-3 relative z-20 mt-auto">
        {/* Game Mode Selector Card (Pre-match teaser) */}
        <div className="w-full bg-[#1e1e32] border-4 border-black rounded-2xl p-3 chunky-shadow flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-full opacity-35">
            <div className="w-full h-full bg-gradient-to-l from-[#b50e1f] to-transparent" />
          </div>
          <div className="w-12 h-12 bg-[#b50e1f] rounded-xl border-2 border-black flex items-center justify-center relative z-10 shrink-0">
            <Swords className="w-6 h-6 text-white" />
          </div>
          <div className="text-left relative z-10">
            <p className="font-anybody text-[10px] font-black text-[#ffc4bf] uppercase tracking-wider">FEATURED ARENA</p>
            <h4 className="font-anybody text-base font-black text-white leading-none">GEM GRAB CLASH</h4>
          </div>
        </div>

        {/* Gigantic Chunky Play Button */}
        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={onPlayPress}
          className="w-full h-20 bg-gradient-to-b from-[#ffcc00] to-[#ffedc3] border-4 border-black rounded-2xl shadow-[0_8px_0_0_#584400] active:translate-y-1.5 active:shadow-[0_2px_0_0_#584400] transition-all flex items-center justify-center group relative overflow-hidden cursor-pointer"
        >
          {/* Plastic highlight shine overlay */}
          <div className="absolute inset-0 plastic-shine pointer-events-none" />
          
          <div className="flex items-center gap-3">
            <Play className="w-8 h-8 text-[#3d2f00] fill-[#3d2f00] group-hover:scale-110 transition-transform" />
            <span className="font-anybody text-3xl font-black text-[#3d2f00] text-stroke-medium uppercase tracking-tighter italic">
              PLAY
            </span>
          </div>
          <div className="absolute -right-3 -top-3 w-10 h-10 bg-white/20 blur-xl rounded-full" />
        </motion.button>
      </div>
    </div>
  );
}
