export type GameState = 'INTRO' | 'WHITE_SPACE' | 'DREAM_WORLD' | 'COMBAT' | 'ENDING';

export type Emotion = 'NEUTRAL' | 'HAPPY' | 'SAD' | 'ANGRY';

export interface Character {
  name: string;
  maxHp: number;
  hp: number;
  maxMp: number; // "Juice"
  mp: number;
  atk: number;
  def: number;
  speed: number;
  emotion: Emotion;
  skills: Skill[];
}

export interface Skill {
  id: string;
  name: string;
  cost: number;
  description: string;
  target: 'ENEMY' | 'ALLY' | 'SELF' | 'ALL_ENEMIES' | 'ALL_ALLIES';
  effect: (user: Character, target: Character) => CombatActionMsg;
}

export interface CombatActionMsg {
  damage: number;
  heal: number;
  emotionChange?: Emotion;
  message: string;
}

export interface Enemy {
  id: string;
  name: string;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  speed: number;
  emotion: Emotion;
  portrait: string; // SVG or structural representation
  description: string;
  type: 'SHADOW' | 'SPOOKY_TOY' | 'GRIEF_REMNANT' | 'SWEET_HEART_MIMIC';
}

export interface Item {
  id: string;
  name: string;
  description: string;
  type: 'HP' | 'MP' | 'EMOTION' | 'KEY';
  value: number | Emotion; // heal amount or target emotion
  count: number;
}

export interface StoryNode {
  id: string;
  speaker: string;
  portrait: string; // character identifier
  emotion: Emotion;
  text: string;
  choices?: {
    text: string;
    nextNodeId: string;
    action?: string;
  }[];
  nextNodeId?: string;
}

export interface GameStats {
  score: number;
  battlesWon: number;
  choicesMade: string[];
  unlockedTruths: string[];
}
