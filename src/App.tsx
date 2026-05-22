/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  User, 
  ShoppingBag, 
  Swords, 
  X, 
  Award, 
  CheckCircle,
  Flame, 
  Star, 
  Gift, 
  Sparkles,
  HelpCircle
} from 'lucide-react';

import { GameTab, Brawler, Quest } from './types';
import CurrencyBar from './components/CurrencyBar';
import LobbyTab from './components/LobbyTab';
import HeroesTab from './components/HeroesTab';
import ShopTab from './components/ShopTab';
import BattleTab from './components/BattleTab';

export default function App() {
  // Global simulated player states
  const [coins, setCoins] = useState<number>(55000); // starts with 55k coins
  const [gems, setGems] = useState<number>(1250);   // starts with 1250 gems
  const [trophies, setTrophies] = useState<number>(8450); // starts with 8450 trophies
  
  const [activeTab, setActiveTab] = useState<GameTab>(GameTab.LOBBY);
  const [unlockedSkins, setUnlockedSkins] = useState<string[]>(['default']);

  // Initial Deck of Brawlers (fully upgradeable!)
  const [brawlers, setBrawlers] = useState<Brawler[]>([
    {
      id: 'striker-x',
      name: 'STRIKER X',
      level: 45,
      stats: { attack: 95, defense: 80, utility: 90 },
      splashUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAQTC3xK2qb6UtlGuEIUuqqFrBuTlbo9Sx6eOmvuWLWqPiCQwl4oZ5bKpkZnynaSFmO5KhqZrJNRJzPJSvgCs-cs9Ze7TBuAdHU4ZtJMOVh8MLW-yiPP5Agc2h3ZqiDWi_sB68sqdMBAKZzHQ_tU_wVnLyq2xWqZljnNXrdiUFexqBBxwARIV3mztOr2TQ2_XQ6bbKpbBOSCtoKiHzz9ayyopeUrIQ1lPTflpH9FTshjbZ8AxZ5vMLQArZYJZwulySpqJzogtMHPQk',
      cardUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCOg7MCQN0Ih_lVwRt5VaT4Avf2brg_RRZfUmLOPyzxGo1rxo9QZ_M3azAsnKSaXx40-1qm5uz293cTztcPUOY-GgMff7yMM4h7ACWab-InX4iCevLaMbxl3g8MqduSPw6JniB2SbGLbAiYlbUaSJHA8_8IMebmEaQIaUUIFBsoV187be9EIemz54uns3GB0O1dC0rsueqK42w56lpcIDD1IwASCMEZgnuCBW2tdpOlDmTo7YwFO60yccgeIqQWCddWBTDt8qUEW64',
      description: 'A nimble frontline combat robot equipped with twin energy blasters and high torque boosters.',
      unlocked: true
    },
    {
      id: 'iron-juggernaut',
      name: 'IRON JUGGERNAUT',
      level: 12,
      stats: { attack: 85, defense: 92, utility: 40 },
      splashUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuATRirPtQPX7OIzp9NB2giv_BYyKw8Ik2EnFe56tJ7V9puHVeVGpJgocBjLK0lMu2hIWhLd-Wu56H6Jcc3DcY0h5JrI0LJaO0zxtHvb0BV7R_YNWWR9k_swPY1RSG04E7BnfTIp1g40rB4nSesBJ-BE6gxYs6Pq_yN2BSnr7jd9JQmVuAp6lSssL7Cdks7knaWagbSczuHsSQJjozRUSERGGOKgkEXtNFEYogqdY-7kIdikwyhoYVuWCPttCLKg1GdFNzw1dysnDVE',
      cardUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBqmBBe1Rh3BcsVow6GQr7wDNCTUF0mlwTVBrkFlmfvn65ancMZP0y2dsRFamKmB5ty6GPV3oFKBkAxye3FTPjduG42jkXcDbfv1D58rhUqKLm3mkcq0dugEzpThCdpsnxh38OXElnawj2awmLozS6X1RG8OKjYrg1GSj1uWH6bKXa7qLXFH0XrkI8WLZnYD0RIsFlIWDb0u0xE4vN_4DaEtn12Nm6RusNungai8BcbxCf2XZ9mk7VwjjoDRM5ncpu87detvAudQJg',
      description: 'A heavy metal fortress of gold plating and glowing blue core lenses. Excels in absorbing massive threats.',
      unlocked: true
    },
    {
      id: 'silver-aero',
      name: 'SILVER AERO',
      level: 8,
      stats: { attack: 72, defense: 68, utility: 85 },
      splashUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBGDVqOCOZmVVG9MwyQfoKy5GAdg1D2rJGpyVlu_kP0bYoBDiX91vwyiJvvPyw6KunzMyyze7bJNViyRqG7U2qjeR0mESx7sDYZUP8mkKBarGwct6ZCMK1xM3HulZMSClZM6d73Q_7tmkj84RDdMCVfgNqs55DcQdgTUC4ZlfF4FJsQ7KGAKWsE7fs7_2nOejJAoj-Fuu09-MCnuhGkfYQDZfx2Y9zllRUlHXlEUCwgBdVZWduUP1QjEUoHw_diYXAq1X_ofXvy_g4',
      cardUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBGDVqOCOZmVVG9MwyQfoKy5GAdg1D2rJGpyVlu_kP0bYoBDiX91vwyiJvvPyw6KunzMyyze7bJNViyRqG7U2qjeR0mESx7sDYZUP8mkKBarGwct6ZCMK1xM3HulZMSClZM6d73Q_7tmkj84RDdMCVfgNqs55DcQdgTUC4ZlfF4FJsQ7KGAKWsE7fs7_2nOejJAoj-Fuu09-MCnuhGkfYQDZfx2Y9zllRUlHXlEUCwgBdVZWduUP1QjEUoHw_diYXAq1X_ofXvy_g4',
      description: 'A futuristic interceptor unit with laser sights and adaptive flight thrusters. Ideal for ranged pokes.',
      unlocked: true
    },
    {
      id: 'stealth-striker',
      name: 'STEALTH STRIKER',
      level: 10,
      stats: { attack: 88, defense: 60, utility: 78 },
      splashUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBmObnvebv1CnLuHj14n-fYPLiiW0-xBsuyS_ymeyGjp0t9sToyiwTdozt-UNr4KzO_x3uFp6zLle4MSqS66HUdKMs9mm2AFqIVshb5hOGPd6iuboaOFMIypfAbdWJ-xoof5GX5UPHANFUbOgyUaAuC9IjA9IQAffdOxjrR0nqEgYQr8VsioVldgl_HrIQ5iEs3FuMWKIQxxTmyfZo-21Uc0LV6sDgj7Ist36zoAl3RNbOefThJTbwd9-_Jc7QBh0cbpUc_U1T013c',
      cardUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBmObnvebv1CnLuHj14n-fYPLiiW0-xBsuyS_ymeyGjp0t9sToyiwTdozt-UNr4KzO_x3uFp6zLle4MSqS66HUdKMs9mm2AFqIVshb5hOGPd6iuboaOFMIypfAbdWJ-xoof5GX5UPHANFUbOgyUaAuC9IjA9IQAffdOxjrR0nqEgYQr8VsioVldgl_HrIQ5iEs3FuMWKIQxxTmyfZo-21Uc0LV6sDgj7Ist36zoAl3RNbOefThJTbwd9-_Jc7QBh0cbpUc_U1T013c',
      description: 'Cloaked in dark violet carbon plates. Able to move past enemy guards unnoticed before dealing burst blows.',
      unlocked: true
    },
    {
      id: 'crimson-hunter',
      name: 'CRIMSON HUNTER',
      level: 5,
      stats: { attack: 76, defense: 70, utility: 75 },
      splashUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBSHmGdoBCqoHgQQ2g47C7I6EI7jThUeu1yvztvwpHEkqf1Y0N9EkvGSIaFj4hZxJuQA6Ke4lIPHdBIb_pvDEiZ_lz-pXRrOnnpiPB7GcGeVL1fSRU_AdE3Ptoxwc9z8UuO53CFsOCsRjPQzygnElCtMEw5Q9BiahQiPVK-M21QTqhesJAZP5BynJfeSFs9nuE2Rqxg2Qu-HncPmTV3Jl2ja9n8cxkzUBDEGmXtCSR0GzO1xpOWfr9H_vknDna4NlqxuCODBh6Oso4',
      cardUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBSHmGdoBCqoHgQQ2g47C7I6EI7jThUeu1yvztvwpHEkqf1Y0N9EkvGSIaFj4hZxJuQA6Ke4lIPHdBIb_pvDEiZ_lz-pXRrOnnpiPB7GcGeVL1fSRU_AdE3Ptoxwc9z8UuO53CFsOCsRjPQzygnElCtMEw5Q9BiahQiPVK-M21QTqhesJAZP5BynJfeSFs9nuE2Rqxg2Qu-HncPmTV3Jl2ja9n8cxkzUBDEGmXtCSR0GzO1xpOWfr9H_vknDna4NlqxuCODBh6Oso4',
      description: 'Equipped with heavy target-tracking rocket pods and crimson battle plates. Slow but devastating.',
      unlocked: true
    },
    {
      id: 'neon-titan',
      name: 'NEON TITAN',
      level: 15,
      stats: { attack: 90, defense: 88, utility: 95 },
      splashUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGcVKvyo9-H9KyaUbZefZWyAsOVbrWBEBp8Wdk8-L9efqGcdTp1cY3frdJ5wxCC95Tc0MgwJW57SPquYv6KOBtNsdwSpHuOBNcpH81SpWcFy4NiM92ptB1lEMydYc1R77Txc-XhQxsZ7zHkpXCiXtKPLVxGMP5SM_eWSpmvAjai2qE9egE0gEDuARsB4xvkWJrOT6GAJvKzFab1SIVRrWgxMNSEa-06_KU3Gtv-y53WdAkR99ik7LaQIVuGryiWsHj8WOYdn--KR0',
      cardUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGcVKvyo9-H9KyaUbZefZWyAsOVbrWBEBp8Wdk8-L9efqGcdTp1cY3frdJ5wxCC95Tc0MgwJW57SPquYv6KOBtNsdwSpHuOBNcpH81SpWcFy4NiM92ptB1lEMydYc1R77Txc-XhQxsZ7zHkpXCiXtKPLVxGMP5SM_eWSpmvAjai2qE9egE0gEDuARsB4xvkWJrOT6GAJvKzFab1SIVRrWgxMNSEa-06_KU3Gtv-y53WdAkR99ik7LaQIVuGryiWsHj8WOYdn--KR0',
      description: 'A high-voltage behemoth powered by pure cyan core fuel, capable of clearing wide zones with static bursts.',
      unlocked: true
    },
    {
      id: 'steel-sentinel',
      name: 'STEEL SENTINEL',
      level: 1,
      stats: { attack: 65, defense: 75, utility: 50 },
      splashUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBd7_1Gpo3PBlkROseLOffs6QrCZGjpB0RJYUicl5uyLRMzb1qvBDrnNRiubiCFAi309AiPNojSDd-YSa7U_HkWmab-QGnfnv-8zdKo2hQrdbClNusvxaKjpscW-v7o9q3HG-faRNXGq2RTl2AbSgVIiCl0FTv_ZK6hQSpbd_rIotQ6b--S0RDXZ4SUxXj8lHuEXc6NkixHGK7Zil8WYf3P1FmuEI3OWvX4eC9ryRZoTSgr7iUtmj3GYCXVp5-h_L0pjpr0yYuEl9o',
      cardUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBd7_1Gpo3PBlkROseLOffs6QrCZGjpB0RJYUicl5uyLRMzb1qvBDrnNRiubiCFAi309AiPNojSDd-YSa7U_HkWmab-QGnfnv-8zdKo2hQrdbClNusvxaKjpscW-v7o9q3HG-faRNXGq2RTl2AbSgVIiCl0FTv_ZK6hQSpbd_rIotQ6b--S0RDXZ4SUxXj8lHuEXc6NkixHGK7Zil8WYf3P1FmuEI3OWvX4eC9ryRZoTSgr7iUtmj3GYCXVp5-h_L0pjpr0yYuEl9o',
      description: 'Simulated defensive sentinel tank awaiting gem or coins recruitment to guard your battlefield.',
      unlocked: false
    }
  ]);

  const [activeBrawlerId, setActiveBrawlerId] = useState<string>('striker-x');

  // Interactive Quests System
  const [quests, setQuests] = useState<Quest[]>([
    {
      id: 'quest-1',
      title: 'MECH DESTROYER: Disintegrate 5 robot guards inside Battle arena',
      progress: 0,
      target: 5,
      reward: 12000, // costs/awards
      completed: false
    },
    {
      id: 'quest-2',
      title: 'MASS DAMAGE: Accumulate 50,000 points of damage to Bot hosts',
      progress: 0,
      target: 50000,
      reward: 20000,
      completed: false
    }
  ]);

  // Modals & Popups Overlays states
  const [showQuestsPopup, setShowQuestsPopup] = useState<boolean>(false);
  const [showBrawlPassPopup, setShowBrawlPassPopup] = useState<boolean>(false);
  const [brawlPassClaimed, setBrawlPassClaimed] = useState<boolean>(false);
  
  // Simulated Loot Box Opening Overlay state
  const [openingBox, setOpeningBox] = useState<{
    isOpen: boolean;
    title: string;
    stage: 'CLOSED' | 'PULSATING' | 'OPENED';
    awards?: { coins: number; gems: number; description: string };
  } | null>(null);

  // Active brawler object helper
  const activeBrawler = brawlers.find(b => b.id === activeBrawlerId) || brawlers[0];

  // Upgraded stats toggle
  const handleUpgradeBrawler = (id: string, cost: number) => {
    setCoins(prev => Math.max(0, prev - cost));
    setBrawlers(prev => prev.map(hero => {
      if (hero.id === id) {
        return {
          ...hero,
          level: hero.level + 1,
          stats: {
            attack: Math.min(100, hero.stats.attack + 3),
            defense: Math.min(100, hero.stats.defense + 3),
            utility: Math.min(100, hero.stats.utility + 2)
          }
        };
      }
      return hero;
    }));
  };

  // Recruit locks
  const handleUnlockBrawler = (id: string, coinsCost: number, gemsCost: number) => {
    setCoins(prev => Math.max(0, prev - coinsCost));
    setGems(prev => Math.max(0, prev - gemsCost));
    setBrawlers(prev => prev.map(hero => {
      if (hero.id === id) {
        return { ...hero, unlocked: true };
      }
      return hero;
    }));
  };

  // Track actions inside battle arena to progress quests
  const handleIncrementQuestProgress = (id: string, amount: number) => {
    setQuests(prev => prev.map(q => {
      if (q.id === id) {
        const nextProgress = Math.min(q.target, q.progress + amount);
        const isNowCompleted = nextProgress >= q.target;
        return {
          ...q,
          progress: nextProgress,
          completed: isNowCompleted
        };
      }
      return q;
    }));
  };

  const handleClaimQuestReward = (id: string, rewardCoins: number) => {
    setCoins(prev => prev + rewardCoins);
    setQuests(prev => prev.map(q => {
      if (q.id === id) {
        // Reset or mark claimed
        return { ...q, progress: 0, completed: false };
      }
      return q;
    }));
  };

  const handleResetSimStats = () => {
    setCoins(55000);
    setGems(1250);
    setTrophies(8450);
    setUnlockedSkins(['default']);
    setBrawlPassClaimed(false);
    setQuests(prev => prev.map(q => ({ ...q, progress: 0, completed: false })));
  };

  // Store purchase of loot crates opening action
  const handleOpenChest = (costCoins: number, costGems: number, title: string) => {
    setCoins(prev => Math.max(0, prev - costCoins));
    setGems(prev => Math.max(0, prev - costGems));

    // Determine random awards inside crate
    let coinsReward = 0;
    let gemsReward = 0;
    let description = '';

    if (title === 'WAR CHEST') {
      coinsReward = Math.floor(Math.random() * 8000) + 4000;
      gemsReward = Math.floor(Math.random() * 250) + 80;
      description = "Mega Legendary War Cache rewards containing pristine alloys and cores!";
    } else if (title === 'COMMON CRATE') {
      coinsReward = Math.floor(Math.random() * 1500) + 800;
      gemsReward = Math.floor(Math.random() * 40) + 10;
      description = "Standard Crate containing useful scraps and energy boosters.";
    } else if (title === 'EPIC CACHE') {
      coinsReward = Math.floor(Math.random() * 4000) + 2000;
      gemsReward = Math.floor(Math.random() * 120) + 50;
      description = "Epic cache with massive electric core spikes and neon fluids!";
    }

    setOpeningBox({
      isOpen: true,
      title,
      stage: 'CLOSED',
      awards: { coins: coinsReward, gems: gemsReward, description }
    });
  };

  const handleCollectLootAwards = () => {
    if (openingBox?.awards) {
      setCoins(prev => prev + openingBox.awards!.coins);
      setGems(prev => prev + openingBox.awards!.gems);
    }
    setOpeningBox(null);
  };

  const handleClaimTier14Bounty = () => {
    if (brawlPassClaimed) return;
    setCoins(p => p + 10000);
    setGems(p => p + 300);
    setBrawlPassClaimed(true);
  };

  return (
    <div className="w-full h-screen flex flex-col bg-[#111125] text-white font-sans overflow-hidden">
      
      {/* 1. Global High Contrast Reactive Currency Bar */}
      <CurrencyBar 
        coins={coins} 
        gems={gems} 
        trophies={trophies} 
        brawlerName={activeBrawler.name}
        badgeContent={`LV.${activeBrawler.level}`}
        avatarUrl={
          unlockedSkins.includes('neon-overlord') && activeBrawler.id === 'striker-x'
            ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuAbtInjRPjXl3da1gH_ivPEvmrSF8BjVgv2Y_1lHXoOJA4uefcEnfJitKgdJTXMelwPK_KTSp7M9900ERcoNiLlhxHxPQLfOmgzSiOvmdWTNBjY-DIeKzAa8jSJZmJABnOOMNNzFtKPdAFL4RddlCReVwH1aGAOpNZg3Zoejkyr1UujdhUtDT3jszZRu9gvQPyYLKLTfyhh63sNUjVOwiAusIeGai1jUS4aON7pwrx-8dVEOn2ly61BHdGRA0y-vGqIhcfoq-GfIBE' 
            : activeBrawler.splashUrl
        }
        onTabChange={(tab) => setActiveTab(tab as GameTab)}
        onResetStats={handleResetSimStats}
      />

      {/* 2. Main Page Views Routing */}
      <div className="flex-grow w-full relative overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === GameTab.LOBBY && (
            <motion.div 
              key="lobby"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              className="absolute inset-0 w-full h-full flex flex-col"
            >
              <LobbyTab 
                activeBrawler={activeBrawler}
                trophies={trophies}
                questsList={quests}
                onPlayPress={() => setActiveTab(GameTab.BATTLE)}
                onOpenQuests={() => setShowQuestsPopup(true)}
                onOpenBrawlPass={() => setShowBrawlPassPopup(true)}
              />
            </motion.div>
          )}

          {activeTab === GameTab.HEROES && (
            <motion.div 
              key="heroes"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              className="absolute inset-0 w-full h-full flex flex-col"
            >
              <HeroesTab 
                brawlers={brawlers}
                activeBrawlerId={activeBrawlerId}
                coins={coins}
                gems={gems}
                onSelectBrawler={(id) => {
                  setActiveBrawlerId(id);
                  setActiveTab(GameTab.LOBBY); // return back to lobby on select
                }}
                onUpgradeBrawler={handleUpgradeBrawler}
                onUnlockBrawler={handleUnlockBrawler}
              />
            </motion.div>
          )}

          {activeTab === GameTab.SHOP && (
            <motion.div 
              key="shop"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              className="absolute inset-0 w-full h-full flex flex-col"
            >
              <ShopTab 
                coins={coins}
                gems={gems}
                unlockedSkins={unlockedSkins}
                onAddGems={(amt) => setGems(prev => prev + amt)}
                onAddCoins={(amt) => setCoins(prev => prev + amt)}
                onBuySkin={(skinId, cost) => {
                  setGems(prev => Math.max(0, prev - cost));
                  setUnlockedSkins(prev => [...prev, skinId]);
                }}
                onOpenChest={handleOpenChest}
              />
            </motion.div>
          )}

          {activeTab === GameTab.BATTLE && (
            <motion.div 
              key="battle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 w-full h-full flex flex-col"
            >
              <BattleTab 
                activeBrawler={activeBrawler}
                coins={coins}
                gems={gems}
                unlockedSkins={unlockedSkins}
                onAddCoins={(amt) => setCoins(prev => prev + amt)}
                onAddGems={(amt) => setGems(prev => prev + amt)}
                onIncrementQuestProgress={handleIncrementQuestProgress}
                onExitBattle={() => {
                  setTrophies(t => t + Math.floor(Math.random() * 8) + 4); // add random battle participation trophies
                  setActiveTab(GameTab.LOBBY);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. Immersive Bottom Navigation tab bar */}
      {/* Hidden when matching/playing Battle Arena to maintain max focus */}
      {activeTab !== GameTab.BATTLE && (
        <nav className="fixed bottom-0 left-0 right-0 h-20 bg-[#333348] border-t-4 border-[#4e4632] shadow-[0_-4px_0_0_rgba(0,0,0,0.2)] z-40 rounded-t-2xl flex justify-around items-end pb-4 px-2">
          
          {/* LOBBY Tab Button */}
          <button 
            onClick={() => setActiveTab(GameTab.LOBBY)}
            className={`flex flex-col items-center justify-center p-2 text-on-surface-variant transition-all hover:bg-[#28283d] rounded-xl cursor-pointer ${
              activeTab === GameTab.LOBBY 
                ? 'bg-[#0094fd] text-white border-b-4 border-[#004880] scale-110 -translate-y-2' 
                : 'text-gray-400'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5 fill-current" />
            <span className="font-anybody text-[10px] font-black uppercase tracking-wider leading-none">LOBBY</span>
          </button>

          {/* HEROES Tab Button */}
          <button 
            onClick={() => setActiveTab(GameTab.HEROES)}
            className={`flex flex-col items-center justify-center p-2 text-on-surface-variant transition-all hover:bg-[#28283d] rounded-xl cursor-pointer ${
              activeTab === GameTab.HEROES 
                ? 'bg-[#0094fd] text-white border-b-4 border-[#004880] scale-110 -translate-y-2' 
                : 'text-gray-400'
            }`}
          >
            <User className="w-5 h-5 mb-0.5 fill-current" />
            <span className="font-anybody text-[10px] font-black uppercase tracking-wider leading-none">HEROES</span>
          </button>

          {/* SHOP Tab Button */}
          <button 
            onClick={() => setActiveTab(GameTab.SHOP)}
            className={`flex flex-col items-center justify-center p-2 text-on-surface-variant transition-all hover:bg-[#28283d] rounded-xl cursor-pointer ${
              activeTab === GameTab.SHOP 
                ? 'bg-[#0094fd] text-white border-b-4 border-[#004880] scale-110 -translate-y-2' 
                : 'text-gray-400'
            }`}
          >
            <ShoppingBag className="w-5 h-5 mb-0.5 fill-current" />
            <span className="font-anybody text-[10px] font-black uppercase tracking-wider leading-none">SHOP</span>
          </button>

          {/* BATTLE Tab Button */}
          <button 
            onClick={() => setActiveTab(GameTab.BATTLE)}
            className="flex flex-col items-center justify-center p-2 text-on-surface-variant transition-all hover:bg-[#28283d] rounded-xl cursor-pointer text-gray-400"
          >
            <Swords className="w-5 h-5 mb-0.5" />
            <span className="font-anybody text-[10px] font-black uppercase tracking-wider leading-none">BATTLE</span>
          </button>

        </nav>
      )}

      {/* ===================== OVERLAY 1: QUESTS POPUP OVERLAY ===================== */}
      <AnimatePresence>
        {showQuestsPopup && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#1e1e32] w-full max-w-md rounded-[2rem] border-4 border-black overflow-hidden flex flex-col relative"
            >
              <div className="bg-[#1a1a2e] p-4 border-b-4 border-[#4e4632] flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-[#ffcc00] fill-[#ffcc00] animate-spin" />
                  <h2 className="font-anybody text-sm font-black text-white uppercase tracking-tight">DAILY QUESTS</h2>
                </div>
                <button 
                  onClick={() => setShowQuestsPopup(false)}
                  className="w-8 h-8 rounded-full bg-[#b50e1f] border-2 border-black flex items-center justify-center text-white cursor-pointer active:translate-y-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tasks List */}
              <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto scrollbar-hide">
                {quests.map(quest => {
                  const percent = Math.min(100, Math.floor((quest.progress / quest.target) * 100));

                  return (
                    <div key={quest.id} className="bg-[#0c0c1f] p-3.5 rounded-2xl border-2 border-[#4e4632]/80 space-y-2.5">
                      <p className="text-xs font-semibold text-white leading-normal">
                        {quest.title}
                      </p>
                      
                      {/* Progress bar info */}
                      <div className="flex items-center gap-3">
                        <div className="flex-grow h-4 bg-slate-900 border border-black rounded-full overflow-hidden relative">
                          <div 
                            className="h-full bg-gradient-to-r from-[#76FF03] to-[#0094fd] transition-all" 
                            style={{ width: `${percent}%` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-anybody font-black text-white">
                            {quest.progress.toLocaleString()} / {quest.target.toLocaleString()} ({percent}%)
                          </span>
                        </div>

                        {quest.completed ? (
                          <button 
                            onClick={() => handleClaimQuestReward(quest.id, quest.reward)}
                            className="bg-[#ffcc00] text-black font-anybody text-[10px] font-black px-3 py-1.5 rounded-lg border-b-2 border-yellow-700 animate-pulse cursor-pointer shrink-0"
                          >
                            CLAIM 🪙
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-500 font-anybody font-extrabold shrink-0">
                            REWARD: {quest.reward.toLocaleString()} 🪙
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="bg-[#28283d] p-3 text-center border-t-2 border-[#4e4632]">
                <p className="text-[10px] text-[#secondary]/70 font-semibold uppercase leading-none">
                  Play battle modes and shoot automated bots to progress quests!
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== OVERLAY 2: BRAWL PASS PROGRESS POPUP OVERLAY ===================== */}
      <AnimatePresence>
        {showBrawlPassPopup && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 hover:cursor-pointer"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#1e1e32] w-full max-w-sm rounded-[2rem] border-4 border-black overflow-hidden flex flex-col relative cursor-default"
            >
              <div className="bg-gradient-to-r from-[#ffe08b] to-[#ffcc00] p-4 border-b-4 border-black flex justify-between items-center text-stroke-small text-black">
                <div className="flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-yellow-950 fill-yellow-950" />
                  <h2 className="font-anybody text-sm font-black text-yellow-950 uppercase tracking-tight">TIER 14 CLASH PASS</h2>
                </div>
                <button 
                  onClick={() => setShowBrawlPassPopup(false)}
                  className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center text-yellow-950 hover:bg-black/30 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Pass path details */}
              <div className="p-4 space-y-4 text-center">
                <div className="inline-flex bg-[#0c0c1f] p-4 rounded-3xl border-2 border-black relative">
                  <Gift className="w-12 h-12 text-[#ffcc00] fill-[#ffcc00]" />
                  <div className="absolute -top-2 -right-2 bg-[#b50e1f] text-white text-[8px] font-black px-2 py-0.5 rounded-full rotate-6">
                    BOUNTY
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-anybody text-sm font-black text-white leading-none">CLASH PASS TIER 14 BOX</h3>
                  <p className="text-xs text-[#d2c5ab] max-w-xs mx-auto leading-relaxed">
                    Unlocks ultimate season premium rewards containing <span className="text-[#ffcc00] font-bold">10,000 extra Coins</span> & <span className="text-[#0094fd] font-bold">300 extra Gems</span>!
                  </p>
                </div>

                {/* Progress bar inside pass */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-anybody font-extrabold text-[#secondary]">
                    <span>SEASON PROGRESS</span>
                    <span>1,450 / 1,500 XP</span>
                  </div>
                  <div className="h-4 w-full bg-[#0c0c1f] rounded-full border border-black overflow-hidden relative">
                    <div className="h-full bg-gradient-to-r from-orange-400 to-[#76FF03] w-[96%]" />
                  </div>
                </div>

                {/* Bounty active claim trigger button */}
                <button 
                  disabled={brawlPassClaimed}
                  onClick={handleClaimTier14Bounty}
                  className={`w-full py-3 rounded-xl border-2 border-black chunky-shadow font-anybody text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    brawlPassClaimed 
                      ? 'bg-slate-800 text-gray-500 border-gray-900 shadow-none hover:cursor-not-allowed'
                      : 'bg-[#ffcc00] text-black chunky-shadow-primary hover:brightness-110 active:translate-y-1 active:shadow-none'
                  }`}
                >
                  {brawlPassClaimed ? 'CLAIMED ✅' : 'CLAIM REWARDS 🎁'}
                </button>
              </div>

              <div className="bg-[#28283d] p-3 text-center border-t border-black/35 text-[9px] text-[#secondary]/70 font-semibold uppercase leading-none">
                Brawl pass tracks are unlocked by trophies and score multipliers.
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== OVERLAY 3: SIMULATED CRATE BOX OPENING ANIMATION ===================== */}
      <AnimatePresence>
        {openingBox?.isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 hover:cursor-pointer"
          >
            <motion.div 
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.85 }}
              className="bg-[#1e1e32] w-full max-w-sm rounded-[2rem] border-4 border-black overflow-hidden p-5 flex flex-col items-center justify-center text-center space-y-4 relative cursor-default"
            >
              <div className="absolute top-2 -right-4 bg-yellow-400 text-black font-anybody font-black text-[9px] px-4 py-1 rotate-12 uppercase border border-black shadow">
                unlocked!
              </div>

              {openingBox.stage === 'CLOSED' ? (
                <>
                  <h3 className="font-anybody text-lg font-black text-white leading-none uppercase text-stroke-medium">
                    {openingBox.title} UNLOCKED!
                  </h3>
                  <p className="text-xs text-[#d2c5ab] max-w-xs leading-none">
                    Double-tap the chest below to open and claim rewards!
                  </p>

                  <div className="relative inline-flex items-center justify-center py-4">
                    {/* Pulsing light rings */}
                    <div className="absolute -inset-2 rounded-full swirl-ring opacity-40" />
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        setOpeningBox(prev => {
                          if (prev) return { ...prev, stage: 'OPENED' };
                          return prev;
                        });
                      }}
                      className="bg-black/30 border-2 border-[#ffcc00] p-6 rounded-full cursor-pointer hover:bg-black/50"
                    >
                      <Gift className="w-14 h-14 text-yellow-300 fill-yellow-300 animate-bounce" />
                    </motion.button>
                  </div>

                  <p className="text-[10px] text-yellow-300/80 font-bold tracking-widest uppercase">
                    TOUCH CHEST TO UNLOCK DROPS
                  </p>
                </>
              ) : (
                <>
                  <div className="inline-flex bg-[#0094fd]/20 p-4 rounded-full shadow-lg">
                    <Sparkles className="w-12 h-12 text-[#76FF03] animate-spin" />
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="font-anybody text-xl font-black text-[#ffcc00] uppercase text-stroke-medium leading-none">
                      REWARDS SPARKLED!
                    </h3>
                    <p className="text-[10px] text-gray-400 italic leading-none px-6">
                      {openingBox.awards?.description}
                    </p>
                  </div>

                  {/* Rewards items row */}
                  <div className="bg-[#0c0c1f] w-full p-4 rounded-2xl border border-[#4e4632] grid grid-cols-2 gap-3">
                    <div className="flex flex-col items-center bg-[#1a1a2e] p-2.5 rounded-xl border border-black">
                      <span className="text-3xl mb-1 shrink-0">🪙</span>
                      <span className="font-anybody text-xs font-black text-white">+{openingBox.awards?.coins.toLocaleString()}</span>
                    </div>
                    <div className="flex flex-col items-center bg-[#1a1a2e] p-2.5 rounded-xl border border-black">
                      <span className="text-3xl mb-1 shrink-0">💎</span>
                      <span className="font-anybody text-xs font-black text-[#ffe08b]">+{openingBox.awards?.gems.toLocaleString()}</span>
                    </div>
                  </div>

                  <button 
                    onClick={handleCollectLootAwards}
                    className="w-full bg-[#ffcc00] text-[#3d2f00] font-anybody text-xs font-black py-4 rounded-xl border-2 border-black chunky-shadow active:translate-y-1 active:shadow-none transition-all cursor-pointer shadow hover:brightness-110"
                  >
                    COLLECT & CLOSE CHEST
                  </button>
                </>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
