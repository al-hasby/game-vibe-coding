/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Brain, Lock, RefreshCw, Key, HelpCircle, Heart, Star, BookOpen, AlertCircle } from 'lucide-react';
import { GameState, Character, Enemy, Item, StoryNode, Emotion, Skill } from './types';
import { gameAudio } from './utils/audio';
import { INITIAL_PARTY, ENEMIES_DATABASE, INITIAL_ITEMS, NARRATIVE_STORYLINE } from './utils/narrative';
import SoundToggle from './components/SoundToggle';
import DialogueBox from './components/DialogueBox';
import WhiteSpace from './components/WhiteSpace';
import DreamWorld from './components/DreamWorld';
import CombatScreen from './components/CombatScreen';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('INTRO');
  const [party, setParty] = useState<Character[]>(INITIAL_PARTY);
  const [inventory, setInventory] = useState<Item[]>(INITIAL_ITEMS);
  const [hasRustKey, setHasRustKey] = useState<boolean>(false);
  const [hasDefeatedFirstShadow, setHasDefeatedFirstShadow] = useState<boolean>(false);
  const [hasDefeatedToy, setHasDefeatedToy] = useState<boolean>(false);
  const [hasDefeatedGuilt, setHasDefeatedGuilt] = useState<boolean>(false);
  const [openedChests, setOpenedChests] = useState<string[]>([]);
  const [activeDialogueNodeId, setActiveDialogueNodeId] = useState<string | null>(null);
  const [activeBattleEnemy, setActiveBattleEnemy] = useState<Enemy | null>(null);
  const [endingType, setEndingType] = useState<'WAKE_UP' | 'SLEEP_FOREVER' | null>(null);

  // Setup initial ambient audio interaction helpers
  const handleInteractionStart = (targetState: GameState) => {
    gameAudio.init();
    setGameState(targetState);
    
    if (targetState === 'WHITE_SPACE') {
      gameAudio.playBGM('WHITE_SPACE');
      setActiveDialogueNodeId('ws_start');
    } else {
      gameAudio.playBGM('INTRO');
    }
  };

  useEffect(() => {
    // Initial start on mount play INTRO BGM
    if (gameState === 'INTRO') {
      gameAudio.playBGM('INTRO');
    }
    return () => {
      gameAudio.cleanup();
    };
  }, [gameState]);

  // Handle Dialog progression callbacks (actions like Starting Combat or Game Over triggered from narrative choices)
  const handleDialogueChoiceSelect = (nextNodeId: string, action?: string) => {
    if (nextNodeId === 'CLOSE_DIALOG_TO_EXPLORE') {
      setActiveDialogueNodeId(null);
      return;
    }

    if (nextNodeId === 'TRIGGER_BATTLE_SHADOW') {
      setActiveDialogueNodeId(null);
      startCombat('enemy_shadow');
      return;
    }

    if (nextNodeId === 'TRIGGER_BATTLE_TOY') {
      setActiveDialogueNodeId(null);
      startCombat('enemy_toy');
      return;
    }

    if (nextNodeId === 'TRIGGER_BATTLE_GUILT') {
      setActiveDialogueNodeId(null);
      startCombat('enemy_guilt');
      return;
    }

    if (nextNodeId === 'TRIGGER_BATTLE_MARISSA') {
      setActiveDialogueNodeId(null);
      startCombat('enemy_marissa_phantom');
      return;
    }

    if (nextNodeId === 'GAME_OVER_SUCCESS') {
      setActiveDialogueNodeId(null);
      setEndingType('WAKE_UP');
      setGameState('ENDING');
      gameAudio.playBGM('NONE');
      return;
    }

    if (nextNodeId === 'GAME_OVER_MELANCHOLY') {
      setActiveDialogueNodeId(null);
      setEndingType('SLEEP_FOREVER');
      setGameState('ENDING');
      gameAudio.playBGM('NONE');
      return;
    }

    setActiveDialogueNodeId(nextNodeId);
  };

  const handleDialogueNext = () => {
    if (!activeDialogueNodeId) return;
    const currentNode = NARRATIVE_STORYLINE[activeDialogueNodeId];
    if (currentNode && currentNode.nextNodeId) {
      handleDialogueChoiceSelect(currentNode.nextNodeId);
    } else {
      setActiveDialogueNodeId(null);
    }
  };

  // Combat system hooks
  const startCombat = (enemyId: string) => {
    const foundEnemy = ENEMIES_DATABASE.find(e => e.id === enemyId);
    if (foundEnemy) {
      setActiveBattleEnemy({ ...foundEnemy });
      setGameState('COMBAT');
      gameAudio.playBGM('COMBAT');
    }
  };

  const handleCombatWin = () => {
    if (activeBattleEnemy) {
      if (activeBattleEnemy.id === 'enemy_shadow') {
        setHasDefeatedFirstShadow(true);
        // Luca learns "Tebasan Realitas" (Reality Slash)
        setParty(prevParty => prevParty.map(member => {
          if (member.name === 'LUCA') {
            const hasSkill = member.skills.some(s => s.id === 'luca_reality_slash');
            if (!hasSkill) {
              const newSkill: Skill = {
                id: 'luca_reality_slash',
                name: 'Tebasan Realitas (Reality Slash)',
                cost: 22,
                description: 'Serangan tebasan fisik hebat yang otomatis memberikan critical tinggi pada lawan SEDIH.',
                target: 'ENEMY',
                effect: (user, target) => {
                  let multiplier = 2.8;
                  let isCrit = false;
                  if (target.emotion === 'SAD') {
                    multiplier = 4.2;
                    isCrit = true;
                  }
                  let damage = Math.max(25, Math.floor((user.atk * multiplier - target.def)));
                  target.hp = Math.max(0, target.hp - damage);
                  return {
                    damage,
                    heal: 0,
                    message: `⚔️ ${user.name} mengerahkan Tebasan Realitas! ${isCrit ? 'CRITICAL BERGELORA!' : ''} Memberikan ${damage} kerusakan ke ${target.name}.`
                  };
                }
              };
              return { ...member, skills: [...member.skills, newSkill] };
            }
          }
          return member;
        }));

        // Put party back to exploration and trigger post shadow battle story
        setGameState('DREAM_WORLD');
        gameAudio.playBGM('DREAM_WORLD');
        setActiveDialogueNodeId('post_battle_shadow_won');
      } 
      else if (activeBattleEnemy.id === 'enemy_toy') {
        setHasDefeatedToy(true);
        // Oliver learns "Sup Harapan" (Hope Soup)
        setParty(prevParty => prevParty.map(member => {
          if (member.name === 'OLIVER') {
            const hasSkill = member.skills.some(s => s.id === 'oliver_hope_soup');
            if (!hasSkill) {
              const newSkill: Skill = {
                id: 'oliver_hope_soup',
                name: 'Sup Harapan (Hope Soup)',
                cost: 24,
                description: 'Memulihkan 45 HP ke semua teman hidup dalam partai.',
                target: 'ALL_ALLIES',
                effect: (user, target) => {
                  const heal = 45;
                  return {
                    damage: 0,
                    heal,
                    message: `🥣 ${user.name} menyajikan Sup Harapan hangat untuk seluruh tim! HP semua teman dipulihkan!`
                  };
                }
              };
              return { ...member, skills: [...member.skills, newSkill] };
            }
          }
          return member;
        }));

        setGameState('DREAM_WORLD');
        gameAudio.playBGM('DREAM_WORLD');
        setActiveDialogueNodeId('post_battle_toy_won');
      }
      else if (activeBattleEnemy.id === 'enemy_guilt') {
        setHasDefeatedGuilt(true);
        // Luna learns "Tarian Amarah" (Rage Dance)
        setParty(prevParty => prevParty.map(member => {
          if (member.name === 'LUNA') {
            const hasSkill = member.skills.some(s => s.id === 'luna_rage_dance');
            if (!hasSkill) {
              const newSkill: Skill = {
                id: 'luna_rage_dance',
                name: 'Tarian Amarah (Rage Dance)',
                cost: 14,
                description: 'Membakar rasa bersalah secara permanen (ATK +4) dan mengubah emosinya menjadi MARAH.',
                target: 'SELF',
                effect: (user, target) => {
                  user.emotion = 'ANGRY';
                  user.atk = user.atk + 4;
                  return {
                    damage: 0,
                    heal: 0,
                    emotionChange: 'ANGRY',
                    message: `🔥 ${user.name} menari liar untuk meronta dari sesak! ATK miliknya meningkat pesat dan dirinya berubah MARAH (ANGRY)!`
                  };
                }
              };
              return { ...member, skills: [...member.skills, newSkill] };
            }
          }
          return member;
        }));

        setGameState('DREAM_WORLD');
        gameAudio.playBGM('DREAM_WORLD');
        setActiveDialogueNodeId('post_battle_guilt_won');
      }
      else if (activeBattleEnemy.id === 'enemy_marissa_phantom') {
        // Transition straight to the beautiful farewell dialogs
        setGameState('DREAM_WORLD');
        gameAudio.playBGM('DREAM_WORLD');
        setActiveDialogueNodeId('ending_confront_won');
      }
    }
    setActiveBattleEnemy(null);
  };

  const handleCombatLose = () => {
    // Respawn back to White Space to try again!
    setGameState('WHITE_SPACE');
    gameAudio.playBGM('WHITE_SPACE');
    // Heal full party
    setParty(INITIAL_PARTY.map(p => ({ ...p })));
    setActiveDialogueNodeId('ws_choices');
    setActiveBattleEnemy(null);
  };

  const handlePickUpRustyKey = () => {
    setHasRustKey(true);
    // Add to item pool
    setInventory(prev => prev.map(item => {
      if (item.id === 'item_key_truth') return { ...item, count: 1 };
      return item;
    }));
    setActiveDialogueNodeId('ws_choices');
  };

  // Subtract item counts upon utilization globally (e.g., inside combat screen)
  const useInventoryItemGlobal = (itemId: string) => {
    setInventory(prev => prev.map(item => {
      if (item.id === itemId) return { ...item, count: Math.max(0, item.count - 1) };
      return item;
    }));
  };

  const handleClaimTreasure = (chestId: string) => {
    gameAudio.playSFX('heal');
    setOpenedChests(prev => [...prev, chestId]);
    if (chestId === 'chest_1') {
      setInventory(prev => prev.map(item => {
        if (item.id === 'item_apple') return { ...item, count: item.count + 2 };
        return item;
      }));
      setActiveDialogueNodeId('treasure_chest_1');
    } else {
      setInventory(prev => prev.map(item => {
        if (item.id === 'item_juice') return { ...item, count: item.count + 2 };
        return item;
      }));
      setActiveDialogueNodeId('treasure_chest_2');
    }
  };

  const resetEntireGame = () => {
    gameAudio.playSFX('select');
    setGameState('INTRO');
    setParty(INITIAL_PARTY.map(p => ({ ...p })));
    setInventory(INITIAL_ITEMS.map(i => ({ ...i })));
    setHasRustKey(false);
    setHasDefeatedFirstShadow(false);
    setHasDefeatedToy(false);
    setHasDefeatedGuilt(false);
    setOpenedChests([]);
    setActiveDialogueNodeId(null);
    setActiveBattleEnemy(null);
    setEndingType(null);
    gameAudio.playBGM('INTRO');
  };

  return (
    <div id="app-root-frame" className="relative min-h-screen bg-[#050505] text-[#f2f2f2] font-mono overflow-x-hidden flex flex-col justify-between select-none artistic-noise">
      {/* Sketchy Border Overlay */}
      <div className="absolute inset-4 border-2 md:border-4 border-white opacity-15 pointer-events-none rounded-lg z-0"></div>
      
      {/* Sound toggle on corner always accessible to guarantee no audio complaints */}
      <SoundToggle />

      {/* MAIN CONTAINER */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-8 py-10 flex flex-col justify-center items-center z-10">
        <AnimatePresence mode="wait">
          
          {/* STATE 1: INTRO MAIN MENU */}
          {gameState === 'INTRO' && (
            <motion.div
              id="intro-scene"
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center justify-center text-center p-8 md:p-12 border-2 border-white/30 bg-black/80 backdrop-blur-xs min-h-[480px] max-w-xl mx-auto shadow-[8px_8px_0px_rgba(255,255,255,0.1)] relative"
            >
              {/* Star sparkles background decorations */}
              <div className="absolute top-8 left-8 animate-pulse text-white/40 pointer-events-none"><Star className="w-5 h-5 font-bold" /></div>
              <div className="absolute bottom-10 right-10 animate-bounce text-white/30 pointer-events-none"><Sparkles className="w-4 h-4" /></div>

              {/* Handdrawn style OMORI bulb banner */}
              <div className="w-0.5 h-16 bg-white/40" />
              <div className="relative -mt-1 w-10 h-10 rounded-full border-2 border-white bg-neutral-950 flex items-center justify-center animate-pulse">
                <Brain className="w-5 h-5 text-red-500" />
              </div>

              {/* Game Brand */}
              <div className="mt-8">
                <h1 className="text-5xl font-serif italic mb-1 tracking-tight text-white block">
                  Memoria
                </h1>
                <p className="text-xs opacity-50 uppercase tracking-[0.2em] mb-6">
                  Chapter III: The Porcelain Sky
                </p>
                <div className="w-16 h-0.5 bg-white/20 mx-auto mb-6" />
                <p className="text-base max-w-sm mx-auto text-neutral-300 leading-relaxed font-serif italic">
                  "Everything is going to be okay... isn't it? Menimbun ingatan berharga di kamar tidak membuatmu damai."
                </p>
              </div>

              {/* Start Trigger panel */}
              <div className="mt-12 space-y-4 w-full max-w-xs">
                <button
                  id="intro-start-btn"
                  onClick={() => handleInteractionStart('WHITE_SPACE')}
                  className="w-full px-8 py-3 bg-white text-black font-extrabold border-2 border-white hover:bg-black hover:text-white transition-all transform -skew-x-12 uppercase text-xs tracking-widest shadow-[4px_4px_0px_#fff] hover:shadow-none"
                >
                  Mulai Bermain (Start)
                </button>
                <p className="text-[9px] text-zinc-500 font-mono tracking-tight">
                  *Game ini menggunakan Web Audio API untuk retro sound. Silakan ketuk tombol di atas untuk memulai!
                </p>
              </div>
            </motion.div>
          )}

          {/* STATE 2: WHITE SPACE APARTMENT */}
          {gameState === 'WHITE_SPACE' && (
            <motion.div
              id="whitespace-scene"
              key="whitespace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center justify-center"
            >
              <WhiteSpace
                hasPickedUpKey={hasRustKey}
                onPickUpKey={handlePickUpRustyKey}
                onEnterDoor={() => {
                  gameAudio.playSFX('select');
                  // Push story to enter dream world!
                  setGameState('DREAM_WORLD');
                  gameAudio.playBGM('DREAM_WORLD');
                  setActiveDialogueNodeId('dream_enter');
                }}
                onTriggerDialogue={(nodeId) => {
                  setActiveDialogueNodeId(nodeId);
                }}
              />
            </motion.div>
          )}

          {/* STATE 3: PARADISE DREAM WORLD MAP (Walkable 2D Explore GRID) */}
          {gameState === 'DREAM_WORLD' && (
            <motion.div
              id="dreamworld-scene"
              key="dreamworld"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center justify-center max-w-xl mx-auto"
            >
              {/* Back to White Space option */}
              <div className="w-full flex justify-between items-center mb-4">
                <h3 className="font-mono text-sm font-black text-pink-300 uppercase tracking-widest flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-emerald-400" />
                  DREAM MEADOW
                </h3>
                <button
                  id="dream-back-to-ws-btn"
                  onClick={() => {
                    gameAudio.playSFX('select');
                    setGameState('WHITE_SPACE');
                    gameAudio.playBGM('WHITE_SPACE');
                    setActiveDialogueNodeId('ws_choices');
                  }}
                  className="px-3 py-1 bg-black/40 border border-white/20 text-[10px] font-mono text-gray-300 hover:bg-neutral-800 rounded transition-colors"
                >
                  ↩ Kembali ke White Space
                </button>
              </div>

              <DreamWorld
                hasDefeatedShadow={hasDefeatedFirstShadow}
                hasDefeatedToy={hasDefeatedToy}
                hasDefeatedGuilt={hasDefeatedGuilt}
                unlockedDeepWoods={hasDefeatedFirstShadow}
                hasRustKey={hasRustKey}
                openedChests={openedChests}
                onClaimTreasure={handleClaimTreasure}
                onTriggerEvent={(nodeId) => {
                  setActiveDialogueNodeId(nodeId);
                }}
              />
            </motion.div>
          )}

          {/* STATE 4: ACTIVE TURNS BATTLE SCENE */}
          {gameState === 'COMBAT' && activeBattleEnemy && (
            <motion.div
              id="combat-scene"
              key="combat"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <CombatScreen
                enemy={activeBattleEnemy}
                party={party}
                inventory={inventory}
                onCombatWin={handleCombatWin}
                onCombatLose={handleCombatLose}
                onUseItemGlobal={useInventoryItemGlobal}
              />
            </motion.div>
          )}

          {/* STATE 5: STORY ENDING ROLLS */}
          {gameState === 'ENDING' && (
            <motion.div
              id="ending-scene"
              key="ending"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-xl mx-auto text-center border-2 border-white/30 p-8 bg-black font-mono shadow-[8px_8px_0px_rgba(255,255,255,0.05)] rounded-2xl relative"
            >
              {endingType === 'WAKE_UP' ? (
                /* Acceptance ending sequence */
                <div className="space-y-6">
                  <div className="w-14 h-14 bg-neutral-900 rounded-full flex items-center justify-center border border-white mx-auto animate-bounce p-3">
                    <Sparkles className="w-full h-full text-white" />
                  </div>
                  <h2 className="text-3xl font-serif italic text-white tracking-tight">
                    Prologue: Terbangun (Woke Up)
                  </h2>
                  <div className="text-left leading-relaxed text-sm space-y-4 text-zinc-300 bg-neutral-950/80 border border-white/10 p-5 rounded-lg font-serif italic">
                    <p>
                      Matahari menyinari seisi kamar putih. Bunyi bip mesin ventilator hangat terdengar menenangkan di sudut ruang rawat utama rumah sakit.
                    </p>
                    <p>
                      Sore hari yang kelam di tepi sungai sepuluh tahun silam itu tetap tinggal bersama luka berhargamu, Luca. Namun, melepaskan rasa bersalah murnimu kepada Marissa yang telah pergi bukan berarti melupakan rasa cintamu.
                    </p>
                    <p>
                      Satu hal yang pasti: bunga krisan kuning di pot meja rumah sakitmu pagi ini tersenyum wangi melambai. Kamu siap berdiri melangkah menerjang hari baru.
                    </p>
                  </div>
                  <p className="text-[10px] text-zinc-400 font-bold tracking-widest uppercase italic">
                    ★ Terima kasih telah menyelesaikan Memori Kecil! (Acceptance Ending) ★
                  </p>
                </div>
              ) : (
                /* Eternal sleep escapism ending sequence */
                <div className="space-y-6">
                  <div className="w-14 h-14 bg-neutral-900 rounded-full flex items-center justify-center border border-dashed border-red-500/45 mx-auto animate-pulse p-3">
                    <BookOpen className="w-full h-full text-red-00" />
                  </div>
                  <h2 className="text-3xl font-serif italic text-white tracking-tight">
                    Epilogue: Mimpi Abadi (Eternal Dream)
                  </h2>
                  <div className="text-left leading-relaxed text-sm space-y-4 text-zinc-300 bg-neutral-950/80 border border-white/10 p-5 rounded-lg font-serif italic">
                    <p>
                      Suara pintu putih yang terkunci melayang perlahan tenggelam ke dalam kekosongan White Space.
                    </p>
                    <p>
                      Luca mengurungkan niat memutar kunci berkarat menuju kenyataan dingin. Di tikar putih kecil ini, kamu bergulung bersama laptop tua yang terus mendengung tanpa arti.
                    </p>
                    <p>
                      Meninggalkan realitas sepi yang pedih, Luca memeluk kembali bayang-bayang boneka masa lalunya. Langit ungu pastel di Teras Bintang akan merawatmu selamanya, dalam mimpi manis di mana Marissa tidak pernah tenggelam.
                    </p>
                  </div>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase italic tracking-wider">
                    💀 Memori Kecil telah berakhir. (Escapism Melancholy Ending) 💀
                  </p>
                </div>
              )}

              {/* Bottom reset options */}
              <div className="pt-6 border-t border-white/10 mt-8 flex flex-col gap-3">
                <button
                  id="ending-play-again-btn"
                  onClick={resetEntireGame}
                  className="w-full px-8 py-3 bg-white text-black font-extrabold border-2 border-white hover:bg-black hover:text-white transition-all transform -skew-x-12 uppercase text-xs tracking-widest shadow-[4px_4px_0px_rgba(255,255,255,0.15)] hover:shadow-none cursor-pointer"
                >
                  Mulai Kembali Ingatan (Play Again)
                </button>
                <span className="text-[9px] text-zinc-500 tracking-wider">Created with deep emotion • Inspired by OMORI</span>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* OVERLAY DIALOGUE BOX (Pops over current explore views safely) */}
      <AnimatePresence>
        {activeDialogueNodeId && (
          <DialogueBox
            currentNode={NARRATIVE_STORYLINE[activeDialogueNodeId]}
            onSelectChoice={handleDialogueChoiceSelect}
            onNext={handleDialogueNext}
          />
        )}
      </AnimatePresence>

      {/* FIXED FOOTER */}
      <footer className="w-full py-4 bg-black/30 border-t border-white/5 text-center font-mono text-[9px] text-neutral-500 z-10 flex flex-col gap-1 select-none">
        <p>MEMORIA CHAPTER III • PSYCHOLOGICAL PIXEL RPG ADVENTURE</p>
        <p>USE WASD / DIRECTION BUTTONS TO MOVE THROUGH INTERNAL MEMORIES</p>
      </footer>
    </div>
  );
}
