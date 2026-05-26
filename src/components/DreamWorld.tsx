/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Star, Trees, Sparkles, AlertTriangle } from 'lucide-react';
import { gameAudio } from '../utils/audio';

interface DreamWorldProps {
  onTriggerEvent: (eventId: string) => void;
  hasDefeatedShadow: boolean;
  hasDefeatedToy: boolean;
  hasDefeatedGuilt: boolean;
  unlockedDeepWoods: boolean;
  hasRustKey: boolean;
  openedChests: string[];
  onClaimTreasure: (chestId: string) => void;
}

// 16x16 Dream World Layout
// 0 = Flower Meadow (Walkable pastel purple)
// 1 = Star Forest Border (Wall / Unwalkable)
// 2 = Meadow Path (Walkable light pink)
// 3 = Whispering Woods Entry / dark brick (Locked until shadow guide, or accessible)
const MAP_WIDTH = 16;
const MAP_HEIGHT = 16;

const DREAM_MAP_GRID = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 1],
  [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 3, 3, 1], // (13,3) is Grave
  [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 3, 0, 1],
  [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 3, 0, 1],
  [1, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 2, 3, 0, 1],
  [1, 0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 2, 3, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 3, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 3, 0, 1], // Entrance to boss woods
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 3, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

// Check collision
function isWalkable(x: number, y: number, hasDefeatedShadow: boolean, hasDefeatedToy: boolean, hasDefeatedGuilt: boolean): boolean {
  if (x < 0 || x >= MAP_WIDTH || y < 0 || y >= MAP_HEIGHT) return false;
  
  const tileType = DREAM_MAP_GRID[y][x];
  if (tileType === 1) return false; // Forest tree wall
  
  // Custom: Deep path beyond index y=10, x>=10 is blocked if toy or guilt is not defeated
  if (y >= 10 && x >= 10 && (!hasDefeatedToy || !hasDefeatedGuilt)) {
    return false;
  }
  
  // Custom: Deep path beyond index y=10 is blocked if shadow is alive
  if (y >= 10 && x >= 10 && !hasDefeatedShadow) {
    return false;
  }
  return true;
}

export default function DreamWorld({ 
  onTriggerEvent, 
  hasDefeatedShadow, 
  hasDefeatedToy, 
  hasDefeatedGuilt, 
  unlockedDeepWoods, 
  hasRustKey, 
  openedChests, 
  onClaimTreasure 
}: DreamWorldProps) {
  const [playerPos, setPlayerPos] = useState({ x: 4, y: 4 });
  const [playerFacing, setPlayerFacing] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('DOWN');

  // NPC Locations
  const npcs = [
    { id: 'npc_luna', name: 'LUNA', x: 5, y: 4, label: 'Ejekan Hangat', color: 'bg-pink-400' },
    { id: 'npc_oliver', name: 'OLIVER', x: 9, y: 5, label: 'Kue Hangat', color: 'bg-emerald-400' },
    { id: 'npc_milo', name: 'MILO', x: 4, y: 9, label: 'Mahkota Bunga', color: 'bg-green-400' },
    ...(!hasDefeatedToy ? [{ id: 'npc_toy', name: 'MELODY', x: 2, y: 14, label: 'Gajah Mainan Berdebu', color: 'bg-amber-400 border border-double animate-pulse' }] : []),
    ...(!hasDefeatedGuilt ? [{ id: 'npc_guilt', name: 'GUILT', x: 13, y: 8, label: 'Gemuruh Bersalah', color: 'bg-indigo-600 border border-dotted animate-pulse' }] : []),
    ...(hasDefeatedShadow ? [] : [{ id: 'npc_shadow', name: 'RAGU', x: 10, y: 11, label: 'Bayangan Kegelapan', color: 'bg-neutral-900 animate-pulse' }]),
    { id: 'npc_marissa', name: 'MARISSA', x: 13, y: 3, label: 'Kenangan Abadi', color: 'bg-purple-300 border-dashed animate-bounce' }
  ] as { id: string; name: string; x: number; y: number; label: string; color: string }[];

  // Chests Locations
  const chests = [
    { id: 'chest_1', x: 2, y: 6, label: 'Kotak Mainan Berdebu' },
    { id: 'chest_2', x: 10, y: 8, label: 'Tabung Cairan Jiwa' }
  ].filter(c => !openedChests.includes(c.id));

  const movePlayer = (dx: number, dy: number, dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    setPlayerFacing(dir);
    const newX = playerPos.x + dx;
    const newY = playerPos.y + dy;

    if (isWalkable(newX, newY, hasDefeatedShadow, hasDefeatedToy, hasDefeatedGuilt)) {
      setPlayerPos({ x: newX, y: newY });
      gameAudio.playSFX('select');
      
      // Auto triggers check upon step close to NPCs
      checkSteppedOnInteract(newX, newY);
    } else {
      // Shaking sound or slight buzz
      if (newY >= 10 && newX >= 10) {
        if (!hasDefeatedToy || !hasDefeatedGuilt) {
          onTriggerEvent('shadow_gate_locked');
        } else if (!hasDefeatedShadow) {
          onTriggerEvent('forest_shadow_meet');
        }
      }
    }
  };

  const checkSteppedOnInteract = (px: number, py: number) => {
    // Check if directly talking/overlapping or next to NPC
    npcs.forEach((npc) => {
      const dist = Math.abs(npc.x - px) + Math.abs(npc.y - py);
      if (dist === 0) {
        triggerInteraction(npc.id);
      }
    });

    // Check if stepping directly on chest
    chests.forEach((chest) => {
      if (chest.x === px && chest.y === py) {
        onClaimTreasure(chest.id);
      }
    });
  };

  const triggerInteraction = (npcId: string) => {
    gameAudio.playSFX('select');
    if (npcId === 'npc_luna') {
      onTriggerEvent('talk_luna_playground');
    } else if (npcId === 'npc_oliver') {
      onTriggerEvent('talk_oliver_playground');
    } else if (npcId === 'npc_milo') {
      onTriggerEvent('talk_milo_flowers');
    } else if (npcId === 'npc_toy' && !hasDefeatedToy) {
      onTriggerEvent('toy_encounter');
    } else if (npcId === 'npc_guilt' && !hasDefeatedGuilt) {
      onTriggerEvent('guilt_encounter');
    } else if (npcId === 'npc_shadow' && !hasDefeatedShadow) {
      onTriggerEvent('forest_shadow_meet');
    } else if (npcId === 'npc_marissa') {
      onTriggerEvent('marissa_confront_meet');
    }
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      // Do not move if writing in a textbox, although in simple states none is active
      if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
        return;
      }
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          movePlayer(0, -1, 'UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          movePlayer(0, 1, 'DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          movePlayer(-1, 0, 'LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          movePlayer(1, 0, 'RIGHT');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [playerPos, hasDefeatedShadow]);

  // Render tile classes
  const getTileStyles = (x: number, y: number) => {
    const type = DREAM_MAP_GRID[y][x];
    if (type === 1) {
      return 'bg-neutral-900 border-neutral-950 text-white/40 flex items-center justify-center'; // Tree fence
    }
    if (type === 2) {
      return 'bg-neutral-800 hover:bg-neutral-750 border-white/5 flex justify-center items-center'; // Core pathway
    }
    if (type === 3) {
      // Dark deep forest
      return 'bg-[#0f0f11] hover:bg-neutral-950 border-neutral-900 flex justify-center items-center';
    }
    return 'bg-black/90 hover:bg-neutral-900 border-white/5 flex justify-center items-center'; // Basic flower pasture
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 p-4 md:p-6 bg-neutral-950 border-2 border-white/30 rounded-2xl shadow-[8px_8px_0px_rgba(255,255,255,0.05)]">
      {/* Upper info overlay */}
      <div className="w-full flex flex-col md:flex-row justify-between items-center bg-black border border-white/10 text-white font-mono px-4 py-2.5 rounded-lg text-xs gap-3">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-white animate-spin opacity-60" />
          <span className="font-sans font-bold tracking-tight text-neutral-300">EXPLORATION CONTROLS: USE WASD OR ARROW KEYS</span>
        </div>
        
        <div className="flex items-center gap-4 text-[10px] opacity-80">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-neutral-900 rounded-full inline-block border border-white/40" />
            DOUBT SHADOW (Southeast)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-purple-300 rounded-full inline-block border border-white/40 animate-pulse" />
            MEMORIAL GRAVE (Northeast)
          </span>
        </div>
      </div>

      {/* Grid Canvas Wrapper */}
      <div className="relative w-full overflow-auto max-w-[512px] scrollbar-thin bg-black p-1 border-4 border-black shadow-inner">
        {/* Absolute dark overlay if shadow not dead */}
        {!hasDefeatedShadow && (
          <div className="absolute right-0 bottom-0 w-24 h-24 bg-red-950/50 pointer-events-none flex items-center justify-center border-l-2 border-t-2 border-dashed border-red-500/40">
            <AlertTriangle className="w-6 h-6 text-red-500 opacity-60" />
          </div>
        )}

        <div 
          style={{ gridTemplateColumns: `repeat(${MAP_WIDTH}, minmax(0, 1fr))` }}
          className="grid gap-[1px] w-[512px] h-[512px]"
        >
          {Array.from({ length: MAP_HEIGHT }).map((_, y) => (
            Array.from({ length: MAP_WIDTH }).map((_, x) => {
              const isPlayer = playerPos.x === x && playerPos.y === y;
              const matchingNpc = npcs.find(n => n.x === x && n.y === y);
              const matchingChest = chests.find(c => c.x === x && c.y === y);

              return (
                <div
                  id={`tile-${x}-${y}`}
                  key={`tile-${x}-${y}`}
                  className={`w-8 h-8 select-none transition-colors border-[0.5px] ${getTileStyles(x, y)} relative`}
                  onClick={() => {
                    // Click on tile to talk or move there if next to it
                    const dx = x - playerPos.x;
                    const dy = y - playerPos.y;
                    if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && (dx !== 0 || dy !== 0)) {
                      const dir = dx > 0 ? 'RIGHT' : dx < 0 ? 'LEFT' : dy > 0 ? 'DOWN' : 'UP';
                      movePlayer(dx, dy, dir);
                    }
                  }}
                >
                  {/* Grass patterns */}
                  {DREAM_MAP_GRID[y][x] === 0 && (x + y) % 5 === 0 && (
                    <Sparkles className="w-2.5 h-2.5 text-pink-300 opacity-40" />
                  )}

                  {/* Trees */}
                  {DREAM_MAP_GRID[y][x] === 1 && (
                    <Trees className="w-5 h-5 text-indigo-400 opacity-70" />
                  )}

                  {/* Grave styling */}
                  {x === 13 && y === 3 && (
                    <div className="absolute inset-0 bg-purple-900 border-2 border-white rounded-md flex items-center justify-center font-bold text-[8px] text-white">
                      †
                    </div>
                  )}

                  {/* Chest visual */}
                  {matchingChest && !isPlayer && (
                    <div 
                      id={`chest-token-${matchingChest.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        // If near, trigger interaction
                        const dist = Math.abs(matchingChest.x - playerPos.x) + Math.abs(matchingChest.y - playerPos.y);
                        if (dist <= 1) {
                          onClaimTreasure(matchingChest.id);
                        } else {
                          const dx = Math.sign(matchingChest.x - playerPos.x);
                          const dy = Math.sign(matchingChest.y - playerPos.y);
                          const dir = dx > 0 ? 'RIGHT' : dx < 0 ? 'LEFT' : dy > 0 ? 'DOWN' : 'UP';
                          movePlayer(dx, dy, dir);
                        }
                      }}
                      className="absolute inset-0.5 rounded border-2 border-black bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-[10px] flex items-center justify-center cursor-pointer shadow-sm animate-pulse"
                      title={matchingChest.label}
                    >
                      📦
                    </div>
                  )}

                  {/* NPC Portals */}
                  {matchingNpc && !isPlayer && (
                    <div 
                      id={`npc-token-${matchingNpc.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        // If near, trigger interaction
                        const dist = Math.abs(matchingNpc.x - playerPos.x) + Math.abs(matchingNpc.y - playerPos.y);
                        if (dist <= 1) {
                          triggerInteraction(matchingNpc.id);
                        } else {
                          // Standard path move guide
                          const dx = Math.sign(matchingNpc.x - playerPos.x);
                          const dy = Math.sign(matchingNpc.y - playerPos.y);
                          const dir = dx > 0 ? 'RIGHT' : dx < 0 ? 'LEFT' : dy > 0 ? 'DOWN' : 'UP';
                          movePlayer(dx, dy, dir);
                        }
                      }}
                      className={`absolute inset-0.5 rounded border-2 border-black ${matchingNpc.color} text-black font-extrabold text-[8px] flex items-center justify-center cursor-pointer shadow-sm`}
                      title={`${matchingNpc.name}: ${matchingNpc.label}`}
                    >
                      {matchingNpc.name.slice(0, 3)}
                    </div>
                  )}

                  {/* Active Player Sprite (Luca) */}
                  {isPlayer && (
                    <div
                      id="player-token" 
                      className="absolute inset-0.5 rounded-full bg-white border-2 border-black flex items-center justify-center shadow-lg font-bold text-gray-900 text-[10px] animate-pulse"
                    >
                      {playerFacing === 'UP' && '▲'}
                      {playerFacing === 'DOWN' && '▼'}
                      {playerFacing === 'LEFT' && '◀'}
                      {playerFacing === 'RIGHT' && '▶'}
                    </div>
                  )}
                </div>
              );
            })
          ))}
        </div>
      </div>

      {/* Touch Screen On-Screen Gamepad Controls for Tablets/Mobiles */}
      <div id="virtual-gamepad" className="flex flex-col items-center justify-center gap-1.5 md:hidden">
        <button
          onClick={() => movePlayer(0, -1, 'UP')}
          className="w-12 h-12 bg-white text-black border-4 border-black font-bold active:bg-neutral-200 rounded flex items-center justify-center shadow-[4px_4px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#000]"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div className="flex gap-4">
          <button
            onClick={() => movePlayer(-1, 0, 'LEFT')}
            className="w-12 h-12 bg-white text-black border-4 border-black font-bold active:bg-neutral-200 rounded flex items-center justify-center shadow-[4px_4px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#000]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => checkSteppedOnInteract(playerPos.x, playerPos.y)}
            className="w-12 h-12 bg-yellow-400 text-black border-4 border-black font-bold active:bg-yellow-350 rounded flex items-center justify-center shadow-[4px_4px_0px_#000] text-xs"
            title="Interact"
          >
            TALK
          </button>
          <button
            onClick={() => movePlayer(1, 0, 'RIGHT')}
            className="w-12 h-12 bg-white text-black border-4 border-black font-bold active:bg-neutral-200 rounded flex items-center justify-center shadow-[4px_4px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#000]"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
        <button
          onClick={() => movePlayer(0, 1, 'DOWN')}
          className="w-12 h-12 bg-white text-black border-4 border-black font-bold active:bg-neutral-200 rounded flex items-center justify-center shadow-[4px_4px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#000]"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
      </div>

      <div className="w-full text-center text-[10px] text-pink-300 font-mono italic">
        *Cari tempat tersembunyi berawa gelap di timur luar untuk bertarung menantang Doubt Shadow!
      </div>
    </div>
  );
}
