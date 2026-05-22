/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Swords, Bolt, RefreshCw, Trophy, Coins, Lock, HelpCircle, Loader } from 'lucide-react';
import { Brawler, Quest } from '../types';

interface BattleTabProps {
  activeBrawler: Brawler;
  coins: number;
  gems: number;
  unlockedSkins: string[];
  onAddCoins: (amt: number) => void;
  onAddGems: (amt: number) => void;
  onIncrementQuestProgress: (id: string, amount: number) => void;
  onExitBattle: () => void;
}

interface DamageNumber {
  id: number;
  text: string;
  x: number;
  y: number;
}

export default function BattleTab({
  activeBrawler,
  coins,
  gems,
  unlockedSkins,
  onAddCoins,
  onAddGems,
  onIncrementQuestProgress,
  onExitBattle
}: BattleTabProps) {
  // Gameplay phases: 'MATCHMAKING' | 'ARENA' | 'SUMMARY'
  const [phase, setPhase] = useState<'MATCHMAKING' | 'ARENA' | 'SUMMARY'>('MATCHMAKING');
  
  // Matchmaking Phase States
  const [matchingStep, setMatchingStep] = useState<number>(0);
  const [matchProgress, setMatchProgress] = useState<number>(20);
  const [matchTime, setMatchTime] = useState<number>(10);

  // In-Game Arena States
  const [playerHealth, setPlayerHealth] = useState<number>(100);
  const [playerEnergy, setPlayerEnergy] = useState<number>(100);
  const [playerPos, setPlayerPos] = useState({ x: 50, y: 56 }); // Percentages inside arena container
  const [playerAngle, setPlayerAngle] = useState<number>(0);

  // Bot States
  const [enemyHealth, setEnemyHealth] = useState<number>(100);
  const [enemyPos, setEnemyPos] = useState({ x: 30, y: 25 });
  const [enemyFlashed, setEnemyFlashed] = useState<boolean>(false);
  const [enemyDead, setEnemyDead] = useState<boolean>(false);

  const [sniperHealth, setSniperHealth] = useState<number>(100);
  const [sniperPos, setSniperPos] = useState({ x: 75, y: 32 });
  const [sniperFlashed, setSniperFlashed] = useState<boolean>(false);
  const [sniperDead, setSniperDead] = useState<boolean>(false);

  // Action Mechanics Cooldowns & Statuses
  const [shieldActive, setShieldActive] = useState<boolean>(false);
  const [shieldCooldown, setShieldCooldown] = useState<number>(0);
  const [ultCharge, setUltCharge] = useState<number>(40); // 0 to 100%
  const [screenShaking, setScreenShaking] = useState<boolean>(false);
  const [screenRedFlash, setScreenRedFlash] = useState<boolean>(false);

  // Visual Effects Lists
  const [damageNumbers, setDamageNumbers] = useState<DamageNumber[]>([]);
  const [activeMuzzleFlashes, setActiveMuzzleFlashes] = useState<{ id: number; x: number; y: number }[]>([]);
  const [laserProjectiles, setLaserProjectiles] = useState<{ id: number; fromX: number; fromY: number; toX: number; toY: number }[]>([]);
  
  // Game Summary States
  const [earnedCoins, setEarnedCoins] = useState<number>(0);
  const [earnedTrophies, setEarnedTrophies] = useState<number>(12);

  // Refs for dragging joystick and container boundary measurements
  const containerRef = useRef<HTMLDivElement>(null);
  const joystickRef = useRef<HTMLDivElement>(null);
  const joystickKnobRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  // Determine skin override urls
  const hasNeonVariant = unlockedSkins.includes('neon-overlord') && activeBrawler.id === 'striker-x';
  const brawlerDisplayUrl = hasNeonVariant 
    ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuAbtInjRPjXl3da1gH_ivPEvmrSF8BjVgv2Y_1lHXoOJA4uefcEnfJitKgdJTXMelwPK_KTSp7M9900ERcoNiLlhxHxPQLfOmgzSiOvmdWTNBjY-DIeKzAa8jSJZmJABnOOMNNzFtKPdAFL4RddlCReVwH1aGAOpNZg3Zoejkyr1UujdhUtDT3jszZRu9gvQPyYLKLTfyhh63sNUjVOwiAusIeGai1jUS4aON7pwrx-8dVEOn2ly61BHdGRA0y-vGqIhcfoq-GfIBE' 
    : activeBrawler.splashUrl;

  // 1. MATCHMAKING PROGRESS TIMERS
  useEffect(() => {
    if (phase !== 'MATCHMAKING') return;

    const interval = setInterval(() => {
      setMatchingStep(prev => {
        const next = prev + 1;
        if (next >= 4) {
          clearInterval(interval);
          setPhase('ARENA');
          return 4;
        }
        setMatchProgress(next * 28 + Math.floor(Math.random() * 12));
        setMatchTime(10 - next * 2.5);
        return next;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [phase]);

  // 2. KEYBOARD CONTROLS (WASD/ARROWS) FOR PLAYABLE ARENA
  useEffect(() => {
    if (phase !== 'ARENA' || playerHealth <= 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      let dx = 0;
      let dy = 0;
      let angle = playerAngle;

      switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          dy = -2.5;
          angle = 180;
          break;
        case 's':
        case 'arrowdown':
          dy = 2.5;
          angle = 0;
          break;
        case 'a':
        case 'arrowleft':
          dx = -2.5;
          angle = 90;
          break;
        case 'd':
        case 'arrowright':
          dx = 2.5;
          angle = 270;
          break;
        default:
          return; // Ignore other keys
      }

      setPlayerAngle(angle);
      setPlayerPos(prev => ({
        x: Math.max(10, Math.min(90, prev.x + dx)),
        y: Math.max(15, Math.min(85, prev.y + dy))
      }));
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, playerAngle, playerHealth]);

  // 3. COOLDOWN TICKER FOR SPECIAL SHIELD SKILL
  useEffect(() => {
    if (shieldCooldown <= 0) return;
    const timer = setTimeout(() => {
      setShieldCooldown(prev => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [shieldCooldown]);

  // Energy Regen cycle
  useEffect(() => {
    if (phase !== 'ARENA') return;
    const timer = setInterval(() => {
      setPlayerEnergy(prev => Math.min(100, prev + 6));
    }, 800);
    return () => clearInterval(timer);
  }, [phase]);

  // 4. AI ENEMY BOT ATTACK LOGICS (Fires lasers, patrols)
  useEffect(() => {
    if (phase !== 'ARENA' || playerHealth <= 0) return;

    const enemyInterval = setInterval(() => {
      // Melee/patrol Bot logic. If enemy alive, moves towards player slowly
      if (!enemyDead) {
        setEnemyPos(prev => {
          const dx = playerPos.x - prev.x;
          const dy = playerPos.y - prev.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 15 && !shieldActive) {
            // Melee impact damage to player
            setPlayerHealth(h => {
              const next = Math.max(0, h - 8);
              if (next <= 0) handlePlayerDefeat();
              return next;
            });
            setScreenRedFlash(true);
            setScreenShaking(true);
            setTimeout(() => {
              setScreenRedFlash(false);
              setScreenShaking(false);
            }, 300);
            return prev;
          }
          // Move towards player
          return {
            x: prev.x + (dx > 0 ? 1.5 : -1.5),
            y: prev.y + (dy > 0 ? 1.2 : -1.2)
          };
        });
      }

      // Sniper Bot logic (Fires red projectiles at the player!)
      if (!sniperDead && Math.random() > 0.4) {
        // Create laser visual path
        setLaserProjectiles(prev => [
          ...prev,
          {
            id: Date.now(),
            fromX: sniperPos.x,
            fromY: sniperPos.y,
            toX: playerPos.x,
            toY: playerPos.y
          }
        ]);

        // Cleanup projectile after animation completes
        setTimeout(() => {
          setLaserProjectiles(prev => prev.slice(1));
          
          if (!shieldActive) {
            setPlayerHealth(h => {
              const next = Math.max(0, h - 12);
              if (next <= 0) handlePlayerDefeat();
              return next;
            });
            setScreenRedFlash(true);
            setTimeout(() => setScreenRedFlash(false), 200);
          } else {
            // Blocked shield notification float text
            spawnDamageNumber('BLOCKED!🛡️', playerPos.x, playerPos.y - 12);
          }
        }, 300);
      }

    }, 2000);

    return () => clearInterval(enemyInterval);
  }, [phase, playerPos, enemyDead, sniperDead, shieldActive, playerHealth]);

  // Handle Player Defeat (0 HP)
  const handlePlayerDefeat = () => {
    setScreenRedFlash(true);
    spawnDamageNumber('DOWNED! 💀', playerPos.x, playerPos.y - 10);
    setTimeout(() => {
      setScreenRedFlash(false);
      // Restart or open summary
      setEarnedCoins(Math.floor(Math.random() * 40) + 10);
      setPhase('SUMMARY');
    }, 1500);
  };

  // Helper to spawn floating feedback texts on the battlefield
  const spawnDamageNumber = (text: string, x: number, y: number) => {
    const id = Date.now() + Math.random();
    setDamageNumbers(prev => [...prev, { id, text, x, y }]);
    setTimeout(() => {
      setDamageNumbers(prev => prev.filter(item => item.id !== id));
    }, 1000);
  };

  // 5. JOSTICK INTERACTIVITY DRAG HANDLERS
  const handleJoystickStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (playerHealth <= 0) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    dragStartRef.current = { x: clientX, y: clientY };

    if ('touches' in e) {
      window.addEventListener('touchmove', handleJoystickMove, { passive: false });
      window.addEventListener('touchend', handleJoystickEnd);
    } else {
      window.addEventListener('mousemove', handleJoystickMove);
      window.addEventListener('mouseup', handleJoystickEnd);
    }
  };

  const handleJoystickMove = (e: MouseEvent | TouchEvent) => {
    if (!dragStartRef.current) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const dx = clientX - dragStartRef.current.x;
    const dy = clientY - dragStartRef.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 38; // Max px boundary
    const angle = Math.atan2(dy, dx);

    const moveX = Math.cos(angle) * Math.min(dist, maxDist);
    const moveY = Math.sin(angle) * Math.min(dist, maxDist);

    if (joystickKnobRef.current) {
      joystickKnobRef.current.style.transform = `translate(${moveX}px, ${moveY}px)`;
    }

    // Move Player active coordinates based on joystick tilt direction
    const tiltX = Math.cos(angle) * (Math.min(dist, maxDist) / maxDist);
    const tiltY = Math.sin(angle) * (Math.min(dist, maxDist) / maxDist);

    setPlayerPos(prev => ({
      x: Math.max(10, Math.min(90, prev.x + tiltX * 2.2)),
      y: Math.max(15, Math.min(85, prev.y + tiltY * 1.8))
    }));

    // Rotate player model based on angle
    const degAngle = (angle * 180) / Math.PI + 90;
    setPlayerAngle(degAngle);
  };

  const handleJoystickEnd = () => {
    dragStartRef.current = null;
    if (joystickKnobRef.current) {
      joystickKnobRef.current.style.transform = 'translate(0, 0)';
    }
    window.removeEventListener('mousemove', handleJoystickMove);
    window.removeEventListener('mouseup', handleJoystickEnd);
    window.removeEventListener('touchmove', handleJoystickMove);
    window.removeEventListener('touchend', handleJoystickEnd);
  };

  // 6. POWER SWORDS ATTACK
  const handleSwordsAttack = () => {
    if (playerHealth <= 0 || playerEnergy < 12) {
      spawnDamageNumber('EMPTY⚡', playerPos.x, playerPos.y - 10);
      return;
    }

    // Use energy
    setPlayerEnergy(prev => Math.max(0, prev - 15));

    // Muzzle flash visual
    const flashId = Date.now();
    setActiveMuzzleFlashes(prev => [...prev, { id: flashId, x: playerPos.x, y: playerPos.y - 8 }]);
    setTimeout(() => {
      setActiveMuzzleFlashes(prev => prev.filter(f => f.id !== flashId));
    }, 150);

    // Hit check closest target of either Enemy Melee or Enemy Sniper
    let matchedTarget = '';
    let targetX = 0;
    let targetY = 0;

    const dEnemy = Math.sqrt(Math.pow(playerPos.x - enemyPos.x, 2) + Math.pow(playerPos.y - enemyPos.y, 2));
    const dSniper = Math.sqrt(Math.pow(playerPos.x - sniperPos.x, 2) + Math.pow(playerPos.y - sniperPos.y, 2));

    if (dEnemy < dSniper && !enemyDead) {
      matchedTarget = 'ENEMY';
      targetX = enemyPos.x;
      targetY = enemyPos.y;
    } else if (!sniperDead) {
      matchedTarget = 'SNIPER';
      targetX = sniperPos.x;
      targetY = sniperPos.y;
    }

    if (matchedTarget === 'ENEMY' && dEnemy < 45) {
      setEnemyFlashed(true);
      setTimeout(() => setEnemyFlashed(false), 200);

      const dps = Math.floor(Math.random() * 400) + 1200 + activeBrawler.stats.attack * 5;
      setEnemyHealth(h => {
        const next = Math.max(0, h - Math.floor(dps / 40));
        if (next <= 0) {
          setEnemyDead(true);
          onIncrementQuestProgress('quest-1', 1); // increment deal 10 brawlers
          spawnDamageNumber('CRASHED!💥', targetX, targetY);
          setTimeout(() => {
            setEnemyHealth(100);
            setEnemyDead(false);
            setEnemyPos({ x: Math.floor(Math.random() * 30) + 15, y: Math.floor(Math.random() * 30) + 10 });
          }, 3500);
        }
        return next;
      });

      // Spawn flying red damage text
      spawnDamageNumber(`-${dps}`, targetX, targetY - 5);
      
      // Charge Ultimate
      setUltCharge(prev => Math.min(100, prev + 15));
      onIncrementQuestProgress('quest-2', dps); // track overall deals progress

    } else if (matchedTarget === 'SNIPER' && dSniper < 45) {
      setSniperFlashed(true);
      setTimeout(() => setSniperFlashed(false), 200);

      const dps = Math.floor(Math.random() * 400) + 1100 + activeBrawler.stats.attack * 4;
      setSniperHealth(h => {
        const next = Math.max(0, h - Math.floor(dps / 40));
        if (next <= 0) {
          setSniperDead(true);
          onIncrementQuestProgress('quest-1', 1);
          spawnDamageNumber('DESTROYED!🔥', targetX, targetY);
          setTimeout(() => {
            setSniperHealth(100);
            setSniperDead(false);
            setSniperPos({ x: Math.floor(Math.random() * 30) + 55, y: Math.floor(Math.random() * 30) + 15 });
          }, 3500);
        }
        return next;
      });

      // Spawn flying red damage text
      spawnDamageNumber(`-${dps}`, targetX, targetY - 5);

      // Charge Ultimate
      setUltCharge(prev => Math.min(100, prev + 15));
      onIncrementQuestProgress('quest-2', dps);
    } else {
      // Miss text
      spawnDamageNumber('MISS! 💨', playerPos.x + 8, playerPos.y - 12);
    }
  };

  // 7. GOLDEN FIRE SHIELD COALESCE
  const handleActivateShield = () => {
    if (shieldCooldown > 0 || playerHealth <= 0) return;

    setShieldActive(true);
    setShieldCooldown(12); // Under 12s cooldown countdown

    // HP heal
    setPlayerHealth(h => Math.min(100, h + 25));

    setTimeout(() => {
      setShieldActive(false);
    }, 5000); // Blocks incoming projectiles for 5 seconds
  };

  // 8. MASSIVE ULTIMATE EXPLOSION BOLT
  const handleUltimateBolt = () => {
    if (ultCharge < 100 || playerHealth <= 0) return;

    setUltCharge(0);
    setScreenShaking(true);
    
    // Wipe out or deal high damage to both bots
    setTimeout(() => {
      setScreenShaking(false);
    }, 600);

    if (!enemyDead) {
      setEnemyFlashed(true);
      setEnemyHealth(0);
      setEnemyDead(true);
      onIncrementQuestProgress('quest-1', 1);
      spawnDamageNumber('ULTIMATE CRASH! ⚡', enemyPos.x, enemyPos.y - 10);
      setTimeout(() => {
        setEnemyHealth(100);
        setEnemyDead(false);
        setEnemyPos({ x: 25, y: 20 });
      }, 3500);
    }

    if (!sniperDead) {
      setSniperFlashed(true);
      setSniperHealth(0);
      setSniperDead(true);
      onIncrementQuestProgress('quest-1', 1);
      spawnDamageNumber('ULTIMATE WIPE! ⚡', sniperPos.x, sniperPos.y - 10);
      setTimeout(() => {
        setSniperHealth(100);
        setSniperDead(false);
        setSniperPos({ x: 70, y: 30 });
      }, 3500);
    }

    onIncrementQuestProgress('quest-2', 15000); // massive quest progression deals
    spawnDamageNumber('ULT SHOCKED! 🎆', playerPos.x, playerPos.y - 12);
  };

  // Trigger Victory Exit Summary rewards
  const handleVictorySummary = () => {
    setEarnedCoins(120);
    setPhase('SUMMARY');
  };

  const handleClaimAndExit = () => {
    onAddCoins(earnedCoins);
    onAddGems(Math.floor(earnedCoins / 10)); // simulated gem conversions as reward too!
    onExitBattle();
  };

  return (
    <div className="flex-grow w-full h-[calc(100vh-140px)] flex flex-col items-center justify-center relative select-none bg-[#0c0c1f]">
      
      {/* ===================== PHASE 1: MATCHMAKING STAGE ===================== */}
      <AnimatePresence>
        {phase === 'MATCHMAKING' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex flex-col justify-between p-4 bg-[#111125] select-none"
          >
            {/* Animated matchmaking background art overlay */}
            <div className="absolute inset-0 z-0 bg-slate-950/70">
              <img 
                alt="Cinematic battle arena stadium background" 
                className="w-full h-full object-cover opacity-25 mix-blend-screen scale-105" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDO6Xn_ExxHztn1ZWUD2T0ndfWRIGPAFeWrxGqk5J_c7sW8m3l839-IIVUTwvmYfqCj80-Uvh0UVMCopJvNOpnxzja_-IImVN61_7GwzqchDglRuBi7MDefaa4cIOU0GlsOXJnaetj4p5qucyDa_37RLdeUzZjXx6--uqwyHVeeHmg5W1uUAizMFHM8IvSVmKxL9CkveXwOHcEa91LG0180btr8-hOK0z339tXt7MYIZxXVZXRadeKCwI6N1qgS1VqjKM1Z_3TApnI" 
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Top segment */}
            <div className="relative z-10 flex justify-between items-center text-stroke-small text-white">
              <span className="font-anybody text-sm font-black tracking-tight flex items-center gap-1.5 text-[#ffeae8]">
                ⚔️ LIVE MATCHMAKER
              </span>
              <button 
                onClick={onExitBattle}
                className="bg-[#b50e1f] px-3.5 py-1.5 rounded-xl border border-black font-anybody font-bold text-xs cursor-pointer shadow hover:brightness-110 active:translate-y-0.5"
              >
                CANCEL
              </button>
            </div>

            {/* Pulse VS Center Badge */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none">
              <div className="skew-x-[-12deg] bg-[#ffcc00] border-4 border-black p-5 px-7 chunky-shadow rotate-[-6deg] flex flex-col items-center">
                <span className="font-anybody text-4xl mt-1 font-black text-black italic drop-shadow-[2px_2px_0px_white]">
                  VS
                </span>
                <span className="text-[10px] font-anybody font-black text-[#584400] leading-none mt-1">ARENA MATCH</span>
              </div>
            </div>

            {/* Teams Matching Layout Grid */}
            <div className="relative z-15 flex-grow grid grid-cols-2 gap-4 items-center">
              
              {/* Blue allies team slots */}
              <div className="flex flex-col gap-4 items-start pr-1 border-r border-[#333348]/40">
                <div className="flex items-center gap-2 text-white">
                  <span className="text-xs font-anybody font-black tracking-wide text-[#0094fd]">💙 ALLIES TEAM</span>
                </div>

                <div className="space-y-3 w-full max-w-[200px]">
                  {/* YOU Slot */}
                  <div className="relative bg-[#0c0c1f] p-2 border-2 border-black rounded-xl flex items-center gap-2.5">
                    <img 
                      alt="Player blue fighter avatar" 
                      className="w-10 h-10 rounded-lg border border-[#4e4632]" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDX3Co7AR9Q-fIb0Oobk-BLEddgCxGPilgc4mzMIs7u-NI4r1S-T2dhJ7k9dr9eryXlqVYWrn9EVEHesIqHiTYKFcUghf58I6ocTeUnUT-Xjmr5RkdwJFNbtKRi_hm-rvpSi6l_CiGiGv85IjVKO6Mv8eIPB8VsHfWtP7wTSBY6_k1HWcWIWROJ8lQfPo3EG4JTDvomPbX8N40cumCL_wU3F1N8011H7qk5Wx6mIYty_T9ur1d_m3gM-GQCHqnTjYYKvpvlSBAJrVI"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-left select-none">
                      <span className="font-anybody text-[8px] font-bold text-white px-1.5 bg-[#b50e1f] rounded block w-max leading-tight">YOU</span>
                      <span className="font-anybody text-[10px] font-black text-[#0094fd]">DRAGON_SLAYER</span>
                    </div>
                  </div>

                  {/* Slot Ally 1 */}
                  {matchingStep >= 1 ? (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="relative bg-[#0c0c1f] p-2 border-2 border-[#0094fd]/50 rounded-xl flex items-center gap-2.5"
                    >
                      <img 
                        alt="Ally brawler profile icon card" 
                        className="w-10 h-10 rounded-lg border border-[#4e4632]" 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDyzV5oPwMsoEefDjt7jpypK_uYsipeBH6ZEnVNmIXP2KIDhDYT4fJrL8RMrgugWJRnQUeI10F3BfC2DMHR75w340bT_7QWaNTSs_uPLEx4-ZkN2Dd5Pau8Y_9Xc_8ph4vabQdUo2tOp8v5tRxTh0MzXIs7fKC6Q3VhB4V7wd4Fir5GpTK8PxEGsqaXUvRyCLpqyG6TyqdK10jS0QFNPzFD9ZrldePdVGmUJ31AcPMjZn0ZkdjHUWT7HRWJobaX33-MmGBfI-KOM9k"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-left select-none">
                        <span className="font-anybody text-[10px] font-black text-[#a1c9ff]">NEON_KID</span>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="p-2 border border-[#333348]/40 border-dashed rounded-xl flex items-center gap-2 opacity-50 justify-center h-14">
                      <Loader className="w-3.5 h-3.5 text-[#secondary] animate-spin" />
                    </div>
                  )}

                  {/* Slot Ally 2 */}
                  {matchingStep >= 2 ? (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="relative bg-[#0c0c1f] p-2 border-2 border-[#0094fd]/50 rounded-xl flex items-center gap-2.5"
                    >
                      <img 
                        className="w-10 h-10 rounded-lg border border-[#4e4632]" 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCOg7MCQN0Ih_lVwRt5VaT4Avf2brg_RRZfUmLOPyzxGo1rxo9QZ_M3azAsnKSaXx40-1qm5uz293cTztcPUOY-GgMff7yMM4h7ACWab-InX4iCevLaMbxl3g8MqduSPw6JniB2SbGLbAiYlbUaSJHA8_8IMebmEaQIaUUIFBsoV187be9EIemz54uns3GB0O1dC0rsueqK42w56lpcIDD1IwASCMEZgnuCBW2tdpOlDmTo7YwFO60yccgeIqQWCddWBTDt8qUEW64"
                        alt="Matchmaker teammate avatar pic"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-left select-none">
                        <span className="font-anybody text-[10px] font-black text-[#a1c9ff]">ALLY_PRO</span>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="p-2 border border-[#333348]/40 border-dashed rounded-xl flex items-center gap-2 opacity-50 justify-center h-14">
                      <Loader className="w-3.5 h-3.5 text-[#secondary] animate-spin" />
                    </div>
                  )}
                </div>
              </div>

              {/* Red rivals team slots */}
              <div className="flex flex-col gap-4 items-end pl-1">
                <div className="flex items-center gap-2 text-white">
                  <span className="text-xs font-anybody font-black tracking-wide text-[#b50e1f]">❤️ RIVALS TEAM</span>
                </div>

                <div className="space-y-3 w-full max-w-[200px]">
                  {/* Rival 1 slot */}
                  {matchingStep >= 1 ? (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="relative bg-[#0c0c1f] p-2 border-2 border-black rounded-xl flex flex-row-reverse items-center gap-2.5"
                    >
                      <img 
                        alt="Matchmaker rival brawler card" 
                        className="w-10 h-10 rounded-lg border border-[#4e4632]" 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCdIeMB0lGgJG18CabOZd5o-bSkOVLTChOA4yfiwhtym7P5gN5LLUh4baRUIowscfAd375WMyH8iaKEE1pkwcI4N8nHlI3YKYmDhS7KyXP2Cagdx90lcoVEAV7kV-LZjSCf0RpmX4Cf54QX0s_Z58WCgrDakVIPcVYRXvTA56YhVggfbIGFrL_uyC4SsePBcb0SjTTk2Gv84GnRvNDjURoZR2htFsMGELIyEsBvDIrRZuGO1ynCD31vw1pDffuko7HLKYa58N8TM5o"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-right select-none">
                        <span className="font-anybody text-[8px] font-bold text-white px-1.5 bg-[#b50e1f] rounded block w-max leading-tight ml-auto">LVL 42</span>
                        <span className="font-anybody text-[10px] font-black text-[#ffdad6]">DOOM_BOT_99</span>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="p-2 border border-[#333348]/40 border-dashed rounded-xl flex items-center gap-2 opacity-50 justify-center h-14">
                      <Loader className="w-3.5 h-3.5 text-[#secondary] animate-spin" />
                    </div>
                  )}

                  {/* Rival 2 slot */}
                  {matchingStep >= 2 ? (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="relative bg-[#0c0c1f] p-2 border-2 border-[#b50e1f]/50 rounded-xl flex flex-row-reverse items-center gap-2.5"
                    >
                      <img 
                        alt="Shadow rival brawler card avatar" 
                        className="w-10 h-10 rounded-lg border border-[#4e4632]" 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQejadr2zGUOCOIH6RFFPDuyD9tM1nk9ffYn1nOFlxSJ-gjILexri7i81Jz22T_rrwOJpc4ewn0NB1w6hMv_x8mxfXwQx1TKI2jeKrDSRoWOo4NJszPQ21GVc9PjMlzG4hLI4PoaVLxVdGrpluhdRdXr2eRT6DdYn3XjWxDgCXYpndqusTyU-8OwGvcv3z3oVAqFaLoIO4UayzB3pknlnPOO8skMOf2WttcR7TgWXKm2VWBqsmrU4z7zF_sktyRWf4drwYcu2D-OE"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-right select-none">
                        <span className="font-anybody text-[10px] font-black text-[#ffdad6]">SHADOW_BOT</span>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="p-2 border border-[#333348]/40 border-dashed rounded-xl flex items-center gap-2 opacity-50 justify-center h-14">
                      <Loader className="w-3.5 h-3.5 text-[#secondary] animate-spin" />
                    </div>
                  )}

                  {/* Rival 3 slot */}
                  {matchingStep >= 3 ? (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="relative bg-[#0c0c1f] p-2 border-2 border-[#b50e1f]/50 rounded-xl flex flex-row-reverse items-center gap-2.5"
                    >
                      <img 
                        alt="Sniper bot" 
                        className="w-10 h-10 rounded-lg border border-black grayscale" 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAy-PokTSDe8KfNWFKeHOnArVSqVkC-RMhGfABtt0SZoxjFwDW-RPV-fZ1pnk8rEvg7FoU6mq41V5aU8OIupDArPd0DoZEnoB9RIWWRHtchQ9J865jSJT_zHf1bxwgDtZfpYiF3oKU_8jcA45bUcOJlWQQ4PhfF75ARHL6i6LKbKFjb9QcLjfaI9kRNUQmkhGHlPl-MCTyYCVkxcwRVWDFyOjzPChRPSbWBomTMlJNofHZYqFhqxHspfXuSA_ozmZn4mW9g7eAUwLw"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-right select-none">
                        <span className="font-anybody text-[10px] font-black text-[#ffdad6]">SNIPER_7</span>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="p-2 border border-[#333348]/40 border-dashed rounded-xl flex items-center gap-2 opacity-50 justify-center h-14">
                      <Loader className="w-3.5 h-3.5 text-[#secondary] animate-spin" />
                    </div>
                  )}
                </div>

              </div>

            </div>

            {/* Bottom Matchmaker indicators */}
            <div className="relative z-10 py-4 flex flex-col items-center gap-3">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-[#ffcc00] animate-spin shrink-0" />
                <span className="font-anybody text-sm font-black text-[#ffcc00] tracking-widest uppercase">
                  SIMULATING OPPONENTS...
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full max-w-sm h-6 bg-slate-900 border-2 border-black rounded-full overflow-hidden relative shadow">
                <motion.div 
                  initial={{ width: '0%' }}
                  animate={{ width: `${matchProgress}%` }}
                  className="h-full bg-gradient-to-r from-[#0094fd] to-[#ffe08b]"
                />
              </div>

              <p className="text-[10px] text-[#secondary]/70 font-semibold tracking-wide">
                ESTIMATED QUEUE REMAINING: {Math.max(1, Math.round(matchTime))}s
              </p>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== PHASE 2: ACTIVE LIVE ARENA FIELD ===================== */}
      <div 
        ref={containerRef}
        className={`absolute inset-0 z-10 flex flex-col justify-between overflow-hidden relative select-none ${
          screenShaking ? 'damage-overlay-active shaking' : ''
        } ${screenRedFlash ? 'damage-overlay-active animate-pulse' : ''}`}
      >
        {/* Underlay Perspective Arena Simulation details */}
        <div className="arena-container absolute inset-0 z-0">
          {/* Grids floor rotation */}
          <div className="arena-floor absolute -inset-[100%] bg-[#1a1a2e]" />
        </div>

        {/* Dynamic Flying Texts & Damage Counters */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          <AnimatePresence>
            {damageNumbers.map(item => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.5, y: `${item.y}%` }}
                animate={{ opacity: 1, scale: 1.3, y: `${item.y - 12}%` }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.8 }}
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 font-anybody font-extrabold text-base text-[#b50e1f] text-stroke-heavy z-50 select-none"
              >
                {item.text}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Active Muzzle flash rings */}
          {activeMuzzleFlashes.map(flash => (
            <div 
              key={flash.id}
              style={{ left: `${flash.x}%`, top: `${flash.y}%` }}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-gradient-to-r from-yellow-300 via-orange-400 to-transparent blur-md opacity-80 z-30"
            />
          ))}

          {/* Allied / Enemy bullet laser projectiles paths visual drawing */}
          {laserProjectiles.map(laser => {
            const dx = laser.toX - laser.fromX;
            const dy = laser.toY - laser.fromY;
            const angle = Math.atan2(dy, dx) * (180 / Math.PI);
            const dist = Math.sqrt(dx*dx + dy*dy);

            return (
              <motion.div
                key={laser.id}
                initial={{ width: 0, opacity: 1 }}
                animate={{ width: `${dist}%`, opacity: 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                style={{
                  left: `${laser.fromX}%`,
                  top: `${laser.fromY}%`,
                  transform: `rotate(${angle}deg)`,
                  transformOrigin: '0 0',
                }}
                className="absolute h-1.5 bg-[#b50e1f] shadow-lg rounded-full z-20 pointer-events-none"
              />
            );
          })}
        </div>

        {/* ----------------- TOP HUD: SCORES & HERO STATUS ----------------- */}
        <div className="relative z-10 flex justify-between items-start p-3 w-full">
          
          {/* Top Left: Allies Team feed */}
          <div className="flex flex-col gap-1.5 w-40 pointer-events-none">
            <div className="bg-black/50 backdrop-blur-sm p-1.5 rounded-lg border-l-4 border-[#ffcc00] flex items-center justify-between transform -skew-x-6 shrink-0">
              <span className="text-[#a1c9ff] font-anybody text-[10px] font-black leading-none">PLAYER_X</span>
              <Swords className="w-3.5 h-3.5 text-white animate-pulse" />
              <span className="text-[#b50e1f] font-anybody text-[10px] font-black leading-none">BOT_01</span>
            </div>
            
            <div className="bg-black/40 backdrop-blur-sm p-1.5 rounded-lg border-l-4 border-[#a1c9ff] flex items-center justify-between transform -skew-x-6 opacity-80 scale-90 origin-left shrink-0">
              <span className="text-white font-anybody text-[9px] font-bold leading-none">ALLY_PRO</span>
              <span className="text-[#b50e1f] font-anybody text-[9px] font-bold leading-none">SNIPER_7</span>
            </div>
          </div>

          {/* Top Center: Timer, Clash state title */}
          <div className="flex flex-col items-center">
            <div className="bg-[#333348] border-b-4 border-[#4e4632] px-6 py-1 rounded-b-2xl shadow-lg flex flex-col items-center shrink-0">
              <span className="text-[#ffcc00] font-anybody text-[10px] tracking-widest font-black leading-none mb-1">
                BATTLE FIELD
              </span>
              <div className="flex items-center gap-3">
                <span className="font-anybody text-sm font-extrabold text-[#0094fd]">12</span>
                <span className="font-anybody text-sm font-black text-[#ffcc00] bg-black/30 px-2.5 py-0.5 rounded-lg border border-[#4e4632]">
                  02:18
                </span>
                <span className="font-anybody text-sm font-extrabold text-[#b50e1f]">08</span>
              </div>
            </div>

            {/* Quick Helper guidelines tag card */}
            <div className="bg-black/60 px-3 py-1 rounded-full border border-yellow-500/20 shadow-md mt-1.5 text-center">
              <span className="text-[9px] text-[#ffe08b] font-anybody font-black tracking-wide leading-none">
                ⌨️ WASD KEYS OR DRAG JOYSTICK TO MOVE
              </span>
            </div>
          </div>

          {/* Top Right: Force exit battle arena button */}
          <div className="flex flex-col items-end gap-2">
            <button 
              onClick={handleVictorySummary}
              className="bg-[#ffeae8] hover:bg-[#ffdad7] text-[#6a0005] font-anybody text-[11px] font-black px-4 py-2 rounded-xl border-2 border-black chunky-shadow cursor-pointer tracking-wider shrink-0"
            >
              EXIT BATTLE
            </button>
          </div>

        </div>

        {/* ----------------- CENTER ARENA PLATFORM: THE CHARACTERS ----------------- */}
        <div className="relative z-10 flex-grow w-full">
          
          {/* A. ENEMY MELEE ROBOT BOT_01 */}
          <AnimatePresence>
            {!enemyDead && (
              <motion.div 
                style={{ left: `${enemyPos.x}%`, top: `${enemyPos.y}%` }}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-100 ${
                  enemyFlashed ? 'brightness-200' : ''
                }`}
              >
                <div className="relative flex flex-col items-center">
                  
                  {/* Health status bar */}
                  <div className="w-12 h-1.5 bg-[#0c0c1f] border border-black rounded-full overflow-hidden mb-1">
                    <div className="h-full bg-[#b50e1f]" style={{ width: `${enemyHealth}%` }} />
                  </div>

                  <img 
                    alt="Active combat robot adversary model"
                    className="w-14 h-14 grayscale brightness-50 object-contain drop-shadow-[0_4px_0_rgba(0,0,0,0.6)] animate-pulse"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAy-PokTSDe8KfNWFKeHOnArVSqVkC-RMhGfABtt0SZoxjFwDW-RPV-fZ1pnk8rEvg7FoU6mq41V5aU8OIupDArPd0DoZEnoB9RIWWRHtchQ9J865jSJT_zHf1bxwgDtZfpYiF3oKU_8jcA45bUcOJlWQQ4PhfF75ARHL6i6LKbKFjb9QcLjfaI9kRNUQmkhGHlPl-MCTyYCVkxcwRVWDFyOjzPChRPSbWBomTMlJNofHZYqFhqxHspfXuSA_ozmZn4mW9g7eAUwLw"
                    referrerPolicy="no-referrer"
                  />
                  <div className="bg-black/60 px-1 py-0.5 rounded border border-black text-[7px] font-anybody font-black text-white mt-0.5">
                    BOT_01 (MELEE)
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* B. ENEMY SNIPER ROBOT SNIPER_7 */}
          <AnimatePresence>
            {!sniperDead && (
              <motion.div 
                style={{ left: `${sniperPos.x}%`, top: `${sniperPos.y}%` }}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-100 ${
                  sniperFlashed ? 'brightness-200' : ''
                }`}
              >
                <div className="relative flex flex-col items-center">
                  
                  {/* Health progress bar */}
                  <div className="w-12 h-1.5 bg-[#0c0c1f] border border-black rounded-full overflow-hidden mb-1">
                    <div className="h-full bg-[#b50e1f]" style={{ width: `${sniperHealth}%` }} />
                  </div>

                  <img 
                    alt="Sleek aerodynamic combat cyborg ally model"
                    className="w-14 h-14 brightness-75 object-contain rotate-12 drop-shadow-[0_4px_0_rgba(0,0,0,0.6)]"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCViBAo7L73Qs9CuoAh0nLpa00wdnE_wP7cAMuNkGhKCyNeLrDcf_vYiO3GGd43RZo70eRzJjqRtyRXKjgU-rKMt096NUwYOSYXcrqkkw8lg9QOaLJxjNJcVJDIh-lne1FnJLJmNO9f3XjdtK-PSYzhLwb7SlpRCuaWXJCvh8gTsSHDf93vXi6OUhsKnr894pnoVFyh0m186yWxJA1dZbGc5eeyIzrqAeIufV-j-ZHEDyGo2wIIjUrVc4nTi_NlrpD09pBYUnskeVY"
                    referrerPolicy="no-referrer"
                  />
                  <div className="bg-black/60 px-1 py-0.5 rounded border border-black text-[7px] font-anybody font-black text-[#a1c9ff] mt-0.5">
                    SNIPER_7 (LASER)
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* C. ACTIVE HERO MODEL CONTROLLABLE */}
          <div 
            style={{ 
              left: `${playerPos.x}%`, 
              top: `${playerPos.y}%`,
              transform: `translate(-50%, -50%) rotate(${playerAngle}deg)`,
              transition: 'transform 0.15s ease-out'
            }}
            className="absolute z-20 pointer-events-none flex flex-col items-center"
          >
            {/* The golden fire bubble shield surround overlay */}
            {shieldActive && (
              <div className="absolute -inset-4 rounded-full border-4 border-dashed border-[#ffcc00] animate-spin z-30 opacity-80" />
            )}

            {/* Glowing platform beneath active player feet */}
            <div className="absolute bottom-1 w-20 h-5 bg-black/60 rounded-full scale-y-[0.3] shadow-[0_5px_15px_rgba(255,204,0,0.4)] pointer-events-none" />

            <div className="relative">
              <img 
                alt={activeBrawler.name} 
                className="w-16 h-16 object-contain pointer-events-none filter drop-shadow-[0_6px_0_black]" 
                src={brawlerDisplayUrl}
                referrerPolicy="no-referrer"
              />

              {/* Active HP bar directly afloat on head */}
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 w-14 flex flex-col gap-0.5">
                <div className="h-2 w-full bg-slate-900 border border-black rounded-full overflow-hidden shadow">
                  <div className="h-full bg-[#76FF03] hp-bar-fill transition-all" style={{ width: `${playerHealth}%` }} />
                </div>
                <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-orange-500 to-yellow-400 transition-all" style={{ width: `${playerEnergy}%` }} />
                </div>
              </div>
            </div>

            {/* Floating Level Tag name */}
            <div className="bg-[#ffcc00] px-1.5 py-0.5 rounded border border-black shadow mt-1">
              <span className="text-[7.5px] font-anybody font-black text-[#3d2f00] tracking-wider leading-none uppercase">
                {activeBrawler.name}
              </span>
            </div>

          </div>

        </div>

        {/* ----------------- BOTTOM CONTROL HUD: JOYSTICK & SKILLS ----------------- */}
        <div className="relative z-20 flex justify-between items-end p-4 pb-6 w-full">
          
          {/* Bottom Left: Touch/Drag Joystick knob container */}
          <div className="pointer-events-auto">
            <div 
              ref={joystickRef}
              onMouseDown={handleJoystickStart}
              onTouchStart={handleJoystickStart}
              className="w-28 h-28 joystick-base rounded-full flex items-center justify-center shadow-inner cursor-pointer"
            >
              <div 
                ref={joystickKnobRef}
                className="w-14 h-14 bg-[#333348] border-2 border-[#ffcc00] rounded-full shadow-[0_4px_0_rgba(0,0,0,0.5)] flex items-center justify-center transform transition-transform duration-75 select-none"
              >
                <div className="w-8 h-8 bg-black/40 rounded-full border border-[#0094fd] flex items-center justify-center">
                  <span className="text-[#a1c9ff] text-xs font-bold font-anybody tracking-widest uppercase">
                    MOVE
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Right: Responsive tactile Action buttons */}
          <div className="flex items-end gap-3 pointer-events-auto select-none">
            
            {/* Act. Button 2: GOLDEN FIRE SHIELD SHIELDGEN */}
            <button 
              onClick={handleActivateShield}
              disabled={shieldCooldown > 0}
              className="relative w-14 h-14 bg-gradient-to-br from-[#4FC3F7] via-[#2196F3] to-[#673AB7] border-[3px] border-black rounded-xl brawl-button-bevel flex items-center justify-center overflow-visible shadow cursor-pointer hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              title="Activate shield blocking laser and heals"
            >
              {/* Spinning energy swirling ring */}
              <div className="absolute -inset-1.5 rounded-full swirl-ring" />
              <div className="absolute -inset-0.5 bg-[#secondary-container]/20 blur rounded-xl animate-pulse" />
              <Shield className="w-7 h-7 text-white font-black drop-shadow-md z-10" />

              {/* Cooldown labels overlay */}
              {shieldCooldown > 0 ? (
                <div className="absolute inset-0 bg-slate-900/60 rounded-xl z-20 flex items-center justify-center">
                  <span className="font-anybody text-xs font-black text-white">{shieldCooldown}s</span>
                </div>
              ) : (
                <div className="absolute -top-2 -right-2 bg-[#ffcc00] px-1 rounded border border-black shadow z-2 z-20 animate-bounce">
                  <span className="text-[7px] font-black text-black">READY</span>
                </div>
              )}
            </button>

            {/* Act. Button 1: GIGANTIC SWORDS ATTACK */}
            <div className="flex flex-col items-center">
              <button 
                onClick={handleSwordsAttack}
                className="relative w-22 h-22 bg-gradient-to-b from-[#FFF176] to-[#F1C40F] border-[4px] border-black rounded-full brawl-button-bevel flex flex-col items-center justify-center group overflow-hidden brawl-attack-glow shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer shrink-0"
                title="Fire plasma laser blasters"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-white/30 to-transparent opacity-40 pointer-events-none" />
                <div className="absolute top-1 left-2.5 w-8 h-4 bg-white/40 rounded-full blur-sm" />
                <Swords className="w-10 h-10 text-black font-black z-10 group-active:scale-90 transition-transform" />
                <span className="font-anybody text-[11px] font-black text-white leading-none mt-0.5 tracking-tighter text-stroke-heavy italic z-10">
                  ATTACK
                </span>
              </button>
            </div>

            {/* Act. Button 3: THE ULTIMATE SHOCKWAVE BOLT */}
            <button 
              onClick={handleUltimateBolt}
              disabled={ultCharge < 100}
              className={`relative w-16 h-16 bg-gradient-to-t from-[#E91E63] to-[#FF80AB] border-[3.5px] border-black rounded-2xl brawl-button-bevel flex items-center justify-center transform rotate-6 active:rotate-0 overflow-hidden shadow cursor-pointer ${
                ultCharge >= 100 
                  ? 'ultimate-glow outline-none hover:scale-110' 
                  : 'opacity-55 cursor-not-allowed select-none'
              }`}
              title="Charge damage to unleash massive ultimate shockwave"
            >
              {/* Dynamic matching percentage */}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center font-anybody text-[10px] font-black text-[#ffdad7] z-20 select-none">
                {ultCharge < 100 ? `${ultCharge}%` : 'ULT! ⚡'}
              </div>
              <Bolt className="w-8 h-8 text-white font-black drop-shadow-[0_3px_0_rgba(0,0,0,0.5)] z-10" />
            </button>

          </div>

        </div>

      </div>

      {/* ===================== PHASE 3: GAME SUMMARY REWARDS OVERLAY ===================== */}
      <AnimatePresence>
        {phase === 'SUMMARY' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 select-none"
          >
            <div className="bg-[#1e1e32] w-full max-w-sm rounded-[2rem] border-4 border-black overflow-hidden flex flex-col relative p-5 shadow-2xl chunky-shadow shadow-yellow-950">
              <div className="text-center space-y-2">
                <div className="inline-flex bg-gradient-to-r from-yellow-400 to-[#ffcc00] border-2 border-black p-3.5 rounded-full shadow rotate-[-4deg] mb-2">
                  <Trophy className="w-10 h-10 text-[#3d2f00] fill-[#3d2f00] animate-bounce" />
                </div>
                <h3 className="font-anybody text-2xl font-black text-[#ffcc00] text-stroke-medium tracking-tight uppercase leading-none">
                  BATTLE REWARDS!
                </h3>
                <p className="text-[10px] text-[#secondary] tracking-widest font-black uppercase">
                  SIMULATED COMBAT MATCHED SUCCESS
                </p>
              </div>

              {/* Stats Claim row */}
              <div className="bg-[#0c0c1f] p-4 rounded-2xl border-2 border-black my-5 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-anybody font-bold text-white uppercase flex items-center gap-1.5 leading-none">
                    ⭐ REWARD COINS GAINED
                  </span>
                  <span className="font-anybody font-black text-[#ffcc00] flex items-center gap-1 leading-none">
                    🪙 {earnedCoins}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-anybody font-bold text-white uppercase flex items-center gap-1.5 leading-none">
                    🔥 TROPHIES AWARDED
                  </span>
                  <span className="font-anybody font-black text-[#0094fd] flex items-center gap-1 leading-none">
                    🏆 +{earnedTrophies}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-anybody font-bold text-white uppercase flex items-center gap-1.5 leading-none">
                    ⭐️ SIM GEM REBATE
                  </span>
                  <span className="font-anybody font-black text-rose-300 flex items-center gap-1 leading-none">
                    💎 +{Math.floor(earnedCoins / 10)}
                  </span>
                </div>
              </div>

              {/* Claim Trigger button */}
              <button 
                onClick={handleClaimAndExit}
                className="w-full bg-[#ffcc00] text-[#3d2f00] font-anybody text-sm font-black py-4 rounded-xl border-2 border-black chunky-shadow active:translate-y-1.5 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer shadow hover:brightness-110"
              >
                CLAIM & RETURN TO LOBBY
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
