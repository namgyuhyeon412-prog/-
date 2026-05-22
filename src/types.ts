/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GameTab {
  LOBBY = 'LOBBY',
  HEROES = 'HEROES',
  SHOP = 'SHOP',
  BATTLE = 'BATTLE'
}

export interface Brawler {
  id: string;
  name: string;
  level: number;
  stats: {
    attack: number;
    defense: number;
    utility: number;
  };
  splashUrl: string;
  cardUrl: string;
  description: string;
  unlocked: boolean;
  unlockCost?: number;
}

export interface Quest {
  id: string;
  title: string;
  progress: number;
  target: number;
  reward: number;
  completed: boolean;
}

export interface ActiveParticle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  angle: number;
  speed: number;
  opacity: number;
}
