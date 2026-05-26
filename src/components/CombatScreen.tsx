/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Droplets, Zap, ShieldAlert, Sparkles, Smile, MessageCircleOff, HelpCircle } from 'lucide-react';
import { Character, Enemy, Item, Skill, Emotion, CombatActionMsg } from '../types';
import { gameAudio } from '../utils/audio';

interface CombatScreenProps {
  enemy: Enemy;
  party: Character[];
  inventory: Item[];
  onCombatWin: () => void;
  onCombatLose: () => void;
  onUseItemGlobal: (itemId: string) => void;
}

export default function CombatScreen({ enemy, party, inventory, onCombatWin, onCombatLose, onUseItemGlobal }: CombatScreenProps) {
  const [combatEnemy, setCombatEnemy] = useState<Enemy>({ ...enemy });
  const [combatParty, setCombatParty] = useState<Character[]>(party.map(p => ({ ...p })));
  const [energy, setEnergy] = useState<number>(3); // Max 10. Starts at 3
  const [currentTurn, setCurrentTurn] = useState<'PLAYER_SELECT' | 'EXECUTING_TURNS' | 'VICTORY' | 'DEFEAT'>('PLAYER_SELECT');
  const [activePartyIdx, setActivePartyIdx] = useState<number>(0);
  
  // Choice states for party members during selection phase
  const [turnActions, setTurnActions] = useState<{
    charIdx: number;
    choice: 'ATTACK' | 'SKILL' | 'ITEM';
    targetIdx?: number;
    skillId?: string;
    itemId?: string;
  }[]>([]);

  const [battleLogs, setBattleLogs] = useState<string[]>([
    `Pertarungan sengit dimulai! Melawan ${enemy.name}!`,
    `Emosimu penting dalam bertempur! Manfaatkan segitiga emosi.`
  ]);

  const [activeItemMenu, setActiveItemMenu] = useState(false);
  const [activeSkillMenu, setActiveSkillMenu] = useState(false);
  
  // Animation highlights
  const [shakeScreen, setShakeScreen] = useState(false);
  const [slashOverlay, setSlashOverlay] = useState<string | null>(null); // 'enemy' or character indices '0','1','2'
  const [damagePopup, setDamagePopup] = useState<{ text: string; color: string; target: string } | null>(null);

  // Trigger sound once on load
  useEffect(() => {
    gameAudio.playBGM('COMBAT');
  }, []);

  // Check victory / defeat dynamically
  useEffect(() => {
    if (combatEnemy.hp <= 0 && currentTurn !== 'VICTORY') {
      setCurrentTurn('VICTORY');
      gameAudio.playSFX('victory');
      setBattleLogs(prev => [...prev, `Luar biasa! ${combatEnemy.name} berhasil ditumpas!`, `Teman-temanmu bersorak bahagia!`]);
    }

    const allDead = combatParty.every(p => p.hp <= 0);
    if (allDead && currentTurn !== 'DEFEAT') {
      setCurrentTurn('DEFEAT');
      gameAudio.playSFX('defeat');
      setBattleLogs(prev => [...prev, 'Kekuatan jiwamu runtuh...', 'Lentera mimpimu padam perlahan...']);
    }
  }, [combatEnemy.hp, combatParty]);

  const handleActionSelect = (choice: 'ATTACK' | 'SKILL' | 'ITEM', detailId?: string) => {
    gameAudio.playSFX('select');
    
    // Auto target selection based on design parameters
    // Standard Attack/Damage Skills target Enemy. Heal Skills target Allies. Items target the actor or lowest HP.
    const action = {
      charIdx: activePartyIdx,
      choice,
      skillId: choice === 'SKILL' ? detailId : undefined,
      itemId: choice === 'ITEM' ? detailId : undefined
    };

    setTurnActions(prev => [...prev, action]);
    setActiveSkillMenu(false);
    setActiveItemMenu(false);

    // Turn transition or execute
    if (activePartyIdx < combatParty.length - 1) {
      // Find next alive character to pick item
      let nextIdx = activePartyIdx + 1;
      while (nextIdx < combatParty.length && combatParty[nextIdx].hp <= 0) {
        nextIdx++;
      }

      if (nextIdx < combatParty.length) {
        setActivePartyIdx(nextIdx);
      } else {
        executeRound(actionsWithDefault([...turnActions, action]));
      }
    } else {
      executeRound([...turnActions, action]);
    }
  };

  const actionsWithDefault = (current: typeof turnActions) => {
    // Fill up missing party indexes that had no turn due to skipping or KO
    return current;
  };

  // Turn Execution Logic (Calculating damages, emotions, modifiers and triggers)
  const executeRound = async (actions: typeof turnActions) => {
    setCurrentTurn('EXECUTING_TURNS');
    setBattleLogs(prev => [...prev, '--- Putaran Pertarungan ---']);

    const updatedParty = [...combatParty];
    let enemyHp = combatEnemy.hp;
    let enemyEmotion = combatEnemy.emotion;
    let currentEnergy = energy;

    // 1. Process Party Actions
    for (const act of actions) {
      const actor = updatedParty[act.charIdx];
      if (actor.hp <= 0) continue; // KO bypass

      if (act.choice === 'ATTACK') {
        // Normal Attack. Calculate with Emotion Multipliers!
        // Segitiga Emosi OMORI:
        // HAPPY > ANGRY
        // ANGRY > SAD
        // SAD > HAPPY
        let emoMult = 1.0;
        if (actor.emotion === 'HAPPY' && enemyEmotion === 'ANGRY') emoMult = 1.5;
        if (actor.emotion === 'ANGRY' && enemyEmotion === 'SAD') emoMult = 1.5;
        if (actor.emotion === 'SAD' && enemyEmotion === 'HAPPY') emoMult = 1.5;

        if (actor.emotion === 'ANGRY' && enemyEmotion === 'HAPPY') emoMult = 0.6;
        if (actor.emotion === 'SAD' && enemyEmotion === 'ANGRY') emoMult = 0.6;
        if (actor.emotion === 'HAPPY' && enemyEmotion === 'SAD') emoMult = 0.6;

        const baseAtk = actor.atk;
        const enemyDef = combatEnemy.def;
        let damage = Math.max(5, Math.floor((baseAtk * 1.8 - enemyDef) * emoMult));
        
        // Critical Hit logic for Happy elements!
        let isCrit = false;
        if (actor.emotion === 'HAPPY' && Math.random() < 0.35) {
          damage = Math.floor(damage * 1.6);
          isCrit = true;
        }

        enemyHp = Math.max(0, enemyHp - damage);
        currentEnergy = Math.min(10, currentEnergy + 1);

        // Visual highlights
        setSlashOverlay('enemy');
        setShakeScreen(true);
        triggerVisualDamage(`${damage}${isCrit ? '! CRIT' : ''}`, 'text-red-500', 'enemy');
        gameAudio.playSFX('hit');

        setBattleLogs(prev => [...prev, `${actor.name} menyerang ${combatEnemy.name}! ${isCrit ? 'HANTAMAN KARTUN CRITICAL!' : ''} Memberikan ${damage} kerusakan.`]);
        await delay(600);
      } 
      else if (act.choice === 'SKILL' && act.skillId) {
        const skill = actor.skills.find(s => s.id === act.skillId);
        if (skill && actor.mp >= skill.cost) {
          actor.mp -= skill.cost;
          
          if (skill.target === 'ENEMY') {
            // Apply skill damage or emotion
            const res = skill.effect(actor, { name: combatEnemy.name } as any);
            if (res.damage > 0) {
              enemyHp = Math.max(0, enemyHp - res.damage);
              setSlashOverlay('enemy');
              setShakeScreen(true);
              triggerVisualDamage(`${res.damage}`, 'text-yellow-500', 'enemy');
              gameAudio.playSFX('hit');
            }
            if (res.emotionChange) {
              enemyEmotion = res.emotionChange;
              gameAudio.playSFX(res.emotionChange.toLowerCase() as any);
            }
            setBattleLogs(prev => [...prev, res.message]);
          } 
          else if (skill.target === 'ALL_ALLIES') {
            const res = skill.effect(actor, actor);
            if (res.heal > 0) {
              updatedParty.forEach(member => {
                if (member.hp > 0) {
                  member.hp = Math.min(member.maxHp, member.hp + res.heal);
                  triggerVisualDamage(`+${res.heal}`, 'text-emerald-500', member.name);
                }
              });
              gameAudio.playSFX('heal');
            }
            if (res.emotionChange) {
              updatedParty.forEach(member => {
                if (member.hp > 0) {
                  member.emotion = res.emotionChange!;
                }
              });
              gameAudio.playSFX(res.emotionChange.toLowerCase() as any);
            }
            setBattleLogs(prev => [...prev, res.message]);
          }
          else if (skill.target === 'ALLY' || skill.target === 'SELF') {
            // Target the member with lowest health or actor
            const targetMember = skill.target === 'SELF' ? actor : getLowestHpAlly(updatedParty);
            const res = skill.effect(actor, targetMember);
            if (res.heal > 0) {
              targetMember.hp = Math.min(targetMember.maxHp, targetMember.hp + res.heal);
              triggerVisualDamage(`+${res.heal}`, 'text-emerald-500', targetMember.name);
              gameAudio.playSFX('heal');
            }
            if (res.emotionChange) {
              targetMember.emotion = res.emotionChange;
              gameAudio.playSFX(res.emotionChange.toLowerCase() as any);
            }
            setBattleLogs(prev => [...prev, res.message]);
          }
          await delay(700);
        }
      } 
      else if (act.choice === 'ITEM' && act.itemId) {
        const item = inventory.find(i => i.id === act.itemId);
        if (item && item.count > 0) {
          onUseItemGlobal(item.id);
          
          if (item.type === 'HP') {
            const healVal = item.value as number;
            actor.hp = Math.min(actor.maxHp, actor.hp + healVal);
            setBattleLogs(prev => [...prev, `${actor.name} memakan ${item.name}. Memulihkan ${healVal} HP!`]);
            triggerVisualDamage(`+${healVal}`, 'text-emerald-400', actor.name);
            gameAudio.playSFX('heal');
          } 
          else if (item.type === 'MP') {
            const healVal = item.value as number;
            actor.mp = Math.min(actor.maxMp, actor.mp + healVal);
            setBattleLogs(prev => [...prev, `${actor.name} meminum ${item.name}. Memulihkan ${healVal} JUICE!`]);
            triggerVisualDamage(`+${healVal} JUICE`, 'text-cyan-400', actor.name);
            gameAudio.playSFX('heal');
          } 
          else if (item.type === 'EMOTION') {
            const emo = item.value as Emotion;
            actor.emotion = emo;
            setBattleLogs(prev => [...prev, `${actor.name} menggunakan ${item.name}. Emosinya berubah menjadi ${emo}!`]);
            gameAudio.playSFX(emo.toLowerCase() as any);
          }
          await delay(600);
        }
      }
    }

    // Update ongoing values
    setCombatEnemy(prev => ({ ...prev, hp: enemyHp, emotion: enemyEmotion }));
    setCombatParty([...updatedParty]);
    setEnergy(currentEnergy);

    // Stop early if enemy defeated
    if (enemyHp <= 0) {
      return;
    }

    // 2. Process Enemy Action
    const targetIdx = selectRandomAliveAlly(updatedParty);
    if (targetIdx !== -1) {
      const target = updatedParty[targetIdx];
      setBattleLogs(prev => [...prev, `=== Giliran Musuh: ${combatEnemy.name} ===`]);
      
      // Determine move: 70% basic hit or 30% psychological scary scream
      const draw = Math.random();
      if (draw < 0.7) {
        // Hit
        let monsterEmoMult = 1.0;
        if (enemyEmotion === 'HAPPY' && target.emotion === 'ANGRY') monsterEmoMult = 1.5;
        if (enemyEmotion === 'ANGRY' && target.emotion === 'SAD') monsterEmoMult = 1.5;
        if (enemyEmotion === 'SAD' && target.emotion === 'HAPPY') monsterEmoMult = 1.5;

        const baseDef = target.emotion === 'SAD' ? target.def * 1.5 : target.def; // Sad increases Defense!
        const dmg = Math.max(8, Math.floor((combatEnemy.atk * 1.6 - baseDef) * monsterEmoMult));
        
        target.hp = Math.max(0, target.hp - dmg);
        
        // If target is Sad, convert part of damage to MP (Juice)
        if (target.emotion === 'SAD') {
          target.mp = Math.min(target.maxMp, target.mp + Math.floor(dmg * 0.4));
        }

        setSlashOverlay(`${targetIdx}`);
        setShakeScreen(true);
        triggerVisualDamage(`${dmg}`, 'text-red-700 font-extrabold', target.name);
        gameAudio.playSFX('hit');
        
        setBattleLogs(prev => [...prev, `${combatEnemy.name} menyerang ${target.name}! Memberikan ${dmg} rasa penderitaan.`]);
      } else {
        // Dread Screams - triggers SAD or ANGRY
        const emoTargetSelect = Math.random() < 0.5 ? 'SAD' : 'ANGRY';
        target.emotion = emoTargetSelect;
        setBattleLogs(prev => [...prev, `${combatEnemy.name} membisikkan ketakutan rahasia pada ${target.name}. ${target.name} merasa ${emoTargetSelect}!`]);
        gameAudio.playSFX(emoTargetSelect.toLowerCase() as any);
      }
      await delay(700);
    }

    // Update final states
    setCombatParty([...updatedParty]);
    setTurnActions([]);
    
    // Reset active actor to first alive
    let firstAliveIdx = 0;
    while (firstAliveIdx < updatedParty.length && updatedParty[firstAliveIdx].hp <= 0) {
      firstAliveIdx++;
    }
    setActivePartyIdx(firstAliveIdx < updatedParty.length ? firstAliveIdx : 0);
    setCurrentTurn('PLAYER_SELECT');
  };

  // Helper ultimate team follow-up like release energy
  const handleReleaseEnergyUltimate = async () => {
    if (energy < 10 || currentTurn !== 'PLAYER_SELECT') return;
    setCurrentTurn('EXECUTING_TURNS');
    gameAudio.playSFX('happy');
    setEnergy(0);

    setBattleLogs(prev => [...prev, `💥 ENERGI PENUH DIRELASE! Luca, Luna, dan Oliver berpegangan tangan menyatukan harapan masa kecil mereka...`]);
    await delay(700);

    // Giant collective crash: massive normal and emotional damages!
    const collectiveAtk = combatParty.reduce((sum, c) => sum + (c.hp > 0 ? c.atk : 0), 0);
    const superDmg = Math.max(50, Math.floor(collectiveAtk * 4.5 - combatEnemy.def));

    setCombatEnemy(prev => ({ ...prev, hp: Math.max(0, prev.hp - superDmg), emotion: 'SAD' }));
    setSlashOverlay('enemy');
    setShakeScreen(true);
    triggerVisualDamage(`${superDmg} ULTIMATE!`, 'text-pink-500 font-black tracking-widest text-lg', 'enemy');
    gameAudio.playSFX('hit');

    setBattleLogs(prev => [...prev, `Ledakan emosi masa lalu bersenandung merdu! Memberikan ${superDmg} kerusakan mutlak pada ${combatEnemy.name}!`]);
    await delay(900);

    setTurnActions([]);
    setActivePartyIdx(0);
    setCurrentTurn('PLAYER_SELECT');
  };

  const getLowestHpAlly = (chars: Character[]): Character => {
    let lowest = chars[0];
    chars.forEach(c => {
      if (c.hp > 0 && c.hp < lowest.hp) {
        lowest = c;
      }
    });
    return lowest;
  };

  const selectRandomAliveAlly = (chars: Character[]): number => {
    const aliveIndices = chars.map((c, i) => c.hp > 0 ? i : -1).filter(idx => idx !== -1);
    if (aliveIndices.length === 0) return -1;
    return aliveIndices[Math.floor(Math.random() * aliveIndices.length)];
  };

  const triggerVisualDamage = (text: string, color: string, target: string) => {
    setDamagePopup({ text, color, target });
    setTimeout(() => {
      setDamagePopup(null);
      setSlashOverlay(null);
      setShakeScreen(false);
    }, 1200);
  };

  const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

  const getCurrentActor = (): Character => {
    return combatParty[activePartyIdx] || combatParty[0];
  };

  return (
    <div 
      className={`relative w-full min-h-[550px] bg-neutral-950 rounded-2xl p-6 font-mono text-white flex flex-col justify-between overflow-hidden border-2 border-white/30 shadow-[8px_8px_0px_rgba(255,255,255,0.05)] transition-transform duration-100 ${
        shakeScreen ? 'animate-shake' : ''
      }`}
    >
      {/* Absolute floating glowing particles for background */}
      <div className="absolute inset-0 bg-black bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-45" />

      {/* HEADER ROW: Core Status indicators + Team Energy Gauge */}
      <div id="battle-header" className="z-10 flex justify-between items-center bg-black border border-white/10 p-3.5 rounded-xl gap-4">
        {/* Release Energy / Ultimate bar */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-neutral-900 border border-white/20 px-3 py-1 rounded">
            <Zap className={`w-3.5 h-3.5 text-pink-400 ${energy === 10 ? 'animate-bounce' : ''}`} />
            <span className="text-[10px] uppercase font-bold tracking-[0.15em] text-pink-400">ENERGY</span>
            <span className="text-sm font-black text-white">{energy}/10</span>
          </div>
          {energy === 10 && currentTurn === 'PLAYER_SELECT' && (
            <button
              onClick={handleReleaseEnergyUltimate}
              className="px-4 py-1.5 bg-white text-black font-extrabold text-[10px] uppercase tracking-wider transform -skew-x-12 animate-pulse border border-white shadow-[2px_2px_0px_rgba(255,255,255,0.2)] hover:bg-black hover:text-white transition-all"
            >
              🔥 RELEASE ENERGY!
            </button>
          )}
        </div>

        {/* Emotion helper triangle status */}
        <div className="hidden sm:flex items-center gap-2 text-[9px] text-[#f2f2f2]/40 tracking-wider">
          <span className="text-emerald-400 font-bold">☺ HAPPY</span> &gt; <span className="text-rose-400 font-bold">😠 ANGRY</span> &gt; <span className="text-blue-400 font-bold">☹ SAD</span> &gt; <span className="text-emerald-400 font-bold">☺ HAPPY</span>
        </div>
      </div>

      {/* CENTRAL AREA: ENEMY PHOTO FRAME RENDER ER */}
      <div id="combat-arena" className="relative flex-1 flex flex-col justify-center items-center py-6 gap-3">
        
        {/* Enemy graphics bubble wrapped with pulse boundary */}
        <div className="relative my-4 flex items-center justify-center">
          {/* Pulsing outer dashed boundary rings from Artistic Flair */}
          <div className="w-64 h-64 border border-dashed border-white/25 rounded-full absolute animate-pulse pointer-events-none"></div>
          
          <div className="relative w-56 h-56 bg-gradient-to-b from-transparent to-white/5 flex items-center justify-center p-4 shadow-sm overflow-hidden group">
            {/* Grid background on background */}
            <div className="absolute inset-0 bg-black/60 bg-[size:16px_16px] bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] opacity-60" />

            {/* Shocking Red overlay if struck */}
            {slashOverlay === 'enemy' && (
              <div className="absolute inset-0 bg-red-950/80 z-20 flex items-center justify-center font-bold text-6xl text-red-500 tracking-widest animate-pulse">
                ╱ ╲
              </div>
            )}

            {/* Enemy artwork rendering dynamically */}
            <div className="z-10 w-36 h-36 flex flex-col justify-center items-center filter grayscale contrast-125 hover:grayscale-0 transition-all duration-300">
              {combatEnemy.type === 'SHADOW' && (
                <svg viewBox="0 0 100 100" className="w-full h-full text-zinc-200 fill-none stroke-current" strokeWidth="2" strokeLinecap="round">
                  <circle cx="50" cy="50" r="30" stroke="red" strokeWidth="2.5" strokeDasharray="3,3" className="animate-spin" />
                  <path d="M50 20 C20 40, 30 70, 50 80 Q65 60 70 40 Z" fill="black" stroke="white" strokeWidth="2" />
                  <line x1="42" y1="45" x2="48" y2="45" stroke="red" strokeWidth="3" />
                  <line x1="52" y1="45" x2="58" y2="45" stroke="red" strokeWidth="3" />
                </svg>
              )}

              {combatEnemy.type === 'SPOOKY_TOY' && (
                <svg viewBox="0 0 100 100" className="w-full h-full text-amber-100 fill-none stroke-current" strokeWidth="2">
                  <path d="M30 60 C30 40 40 30 50 30 C60 30 70 40 70 60 L75 80 L25 80 Z" fill="none" stroke="white" strokeWidth="3" />
                  <rect x="40" y="45" width="20" height="15" rx="3" fill="none" stroke="yellow" />
                  <ellipse cx="45" cy="52" rx="2" ry="2" fill="red" />
                  <ellipse cx="55" cy="52" rx="2" ry="2" fill="red" />
                </svg>
              )}

              {combatEnemy.type === 'SWEET_HEART_MIMIC' && (
                <svg viewBox="0 0 100 100" className="w-full h-full text-purple-200 fill-none stroke-current animate-pulse" strokeWidth="2">
                  <path d="M50 30 C45 15, 20 15, 20 45 C20 70, 50 90, 50 90 C50 90, 80 70, 80 45 C80 15, 55 15, 50 30" fill="none" stroke="white" strokeWidth="2.5" />
                  <ellipse cx="38" cy="45" rx="3" ry="3" fill="black" />
                  <ellipse cx="62" cy="45" rx="3" ry="3" fill="black" />
                  {/* Crown */}
                  <path d="M40 25 L45 15 L50 22 L55 15 L60 25 Z" fill="yellow" stroke="black" />
                </svg>
              )}

              {/* Default Guilt Remnant */}
              {!['SHADOW', 'SPOOKY_TOY', 'SWEET_HEART_MIMIC'].includes(combatEnemy.type) && (
                <svg viewBox="0 0 100 100" className="w-full h-full text-indigo-400 stroke-current fill-none" strokeWidth="2">
                  <circle cx="50" cy="50" r="28" stroke="blue" />
                  <path d="M30 50 Q50 30 70 50" stroke="white" />
                  <polygon points="50,40 45,55 55,55" fill="red" stroke="red" />
                </svg>
              )}
            </div>

            {/* Floating Damage numeric popups */}
            {damagePopup && damagePopup.target === 'enemy' && (
              <motion.div
                initial={{ y: 20, scale: 0.6, opacity: 0 }}
                animate={{ y: -45, scale: 1.3, opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`absolute z-30 font-extrabold text-xl font-mono ${damagePopup.color} drop-shadow-[2px_2px_0px_#000]`}
              >
                {damagePopup.text}
              </motion.div>
            )}
          </div>
        </div>

        {/* Life progress and stats of the enemy */}
        <div className="z-10 bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-1.5 flex flex-col items-center shadow font-mono text-[11px] gap-0.5">
          <span className="font-bold uppercase text-[12px] text-zinc-300">{combatEnemy.name}</span>
          <div className="flex items-center gap-1">
            <span className="text-[9px] uppercase font-bold text-gray-500">MIND:</span>
            <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${
              combatEnemy.emotion === 'HAPPY' ? 'bg-emerald-600 text-white' :
              combatEnemy.emotion === 'SAD' ? 'bg-blue-600 text-white' :
              combatEnemy.emotion === 'ANGRY' ? 'bg-rose-600 text-white' : 'bg-zinc-700 text-zinc-100'
            }`}>
              {combatEnemy.emotion}
            </span>
          </div>
          {/* Hp Bar container */}
          <div className="w-36 h-2 md:w-44 bg-neutral-950 border border-neutral-700 rounded-full mt-1.5 overflow-hidden">
            <div 
              style={{ width: `${(combatEnemy.hp / enemy.maxHp) * 100}%` }}
              className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-300"
            />
          </div>
          <span className="text-[10px] text-zinc-400 font-bold mt-1">{combatEnemy.hp} / {enemy.maxHp} HP</span>
        </div>
      </div>

      {/* PARTY STATS AREA: Three polaroid portrait blocks representing party status */}
      <div id="party-deck" className="z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 py-3">
        {combatParty.map((hero, idx) => {
          const isCurrentActor = idx === activePartyIdx && currentTurn === 'PLAYER_SELECT';
          const isDead = hero.hp <= 0;
          
          return (
            <div
              id={`party-node-${idx}`}
              key={`party-node-${idx}`}
              className={`relative bg-neutral-900 text-white p-3.5 flex flex-col items-center rounded-lg border transition-all ${
                isCurrentActor ? 'border-white scale-102 shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'border-white/10'
              } ${isDead ? 'opacity-40 grayscale bg-neutral-950' : ''}`}
            >
              {/* Red slash hit mark overlay */}
              {slashOverlay === `${idx}` && (
                <div className="absolute inset-0 bg-red-950/80 z-20 flex items-center justify-center font-bold text-4xl text-red-500 animate-pulse">
                  ✕
                </div>
              )}

              {/* Polaroid Photo Frame representation */}
              <div className="relative w-16 h-16 md:w-20 md:h-20 bg-[#070709] border border-white/20 flex items-center justify-center overflow-hidden p-1 rounded">
                {/* Face sketching indicators */}
                <div className="w-full h-full text-white transform hover:scale-105 transition-transform">
                  {hero.name === 'LUCA' && (
                    <svg viewBox="0 0 100 100" className="w-full h-full fill-none" stroke="white" strokeWidth="3">
                      <circle cx="50" cy="50" r="35" stroke="white" />
                      <line x1="40" y1="45" x2="45" y2="45" stroke="white" strokeWidth="4" />
                      <line x1="55" y1="45" x2="60" y2="45" stroke="white" strokeWidth="4" />
                      <path d="M42 66 Q50 60 58 66" stroke="white" />
                    </svg>
                  )}
                  {hero.name === 'LUNA' && (
                    <svg viewBox="0 0 100 100" className="w-full h-full fill-none" stroke="white" strokeWidth="3">
                      <circle cx="50" cy="50" r="35" stroke="#f472b6" />
                      <circle cx="40" cy="46" r="3" fill="white" />
                      <circle cx="60" cy="46" r="3" fill="white" />
                      <path d="M40 60 Q50 78 60 60" stroke="white" fill="#f472b6" />
                    </svg>
                  )}
                  {hero.name === 'OLIVER' && (
                    <svg viewBox="0 0 100 100" className="w-full h-full fill-none" stroke="white" strokeWidth="3">
                      <circle cx="50" cy="50" r="35" stroke="#34d399" />
                      <circle cx="42" cy="45" r="3.5" fill="white" />
                      <circle cx="58" cy="45" r="3.5" fill="white" />
                      <path d="M44 62 Q50 68 56 62" stroke="white" />
                    </svg>
                  )}
                </div>

                {isDead && (
                  <div className="absolute inset-0 bg-neutral-900/90 text-[#f2f2f2] flex items-center justify-center font-bold text-xs uppercase tracking-tight">
                    KO'd
                  </div>
                )}
              </div>

              {/* Polaroid bottom block containing stats */}
              <div className="w-full mt-2 flex flex-col font-mono text-[10px] uppercase gap-1 text-center">
                <span className="font-extrabold text-[12px] tracking-tight">{hero.name}</span>
                
                {/* Emotion pill */}
                <div className="flex items-center justify-center mt-1">
                  <span className={`text-[9px] font-bold px-2 py-0.2 border rounded ${
                    hero.emotion === 'HAPPY' ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800' :
                    hero.emotion === 'SAD' ? 'bg-blue-950/60 text-blue-300 border-blue-800' :
                    hero.emotion === 'ANGRY' ? 'bg-rose-950/60 text-rose-300 border-rose-800' : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                  }`}>
                    {hero.emotion}
                  </span>
                </div>

                {/* HP HEART stat row */}
                <div className="flex items-center justify-between border-t border-white/5 pt-1 mt-1 font-mono text-[9px]">
                  <span className="text-red-400 font-bold flex items-center gap-0.5">♥ HP</span>
                  <span className="font-extrabold">{hero.hp} / {hero.maxHp}</span>
                </div>

                {/* MP JUICE stat row */}
                <div className="flex items-center justify-between font-mono text-[9px]">
                  <span className="text-sky-400 font-bold flex items-center gap-0.5">💧 JUICE</span>
                  <span className="font-extrabold">{hero.mp} / {hero.maxMp}</span>
                </div>
              </div>

              {/* Floating Damage popped on Actor specifically */}
              {damagePopup && damagePopup.target === hero.name && (
                <motion.div
                  initial={{ y: 15, scale: 0.6, opacity: 0 }}
                  animate={{ y: -30, scale: 1.2, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={`absolute z-35 font-bold text-sm bg-black px-1.5 py-0.5 border border-white text-center font-mono ${damagePopup.color}`}
                >
                  {damagePopup.text}
                </motion.div>
              )}
            </div>
          );
        })}
      </div>

      {/* COMBAT OPTIONS COMMAND AREA */}
      <div id="battle-tactics-bar" className="z-10 bg-black border border-white/20 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-stretch shadow-[4px_4px_0px_rgba(255,255,255,0.05)]">
        
        {/* Right segment: Combat action triggers */}
        <div id="commands-deck" className="flex-1 flex flex-col justify-center min-h-[96px]">
          {currentTurn === 'PLAYER_SELECT' ? (
            <div className="space-y-3">
              {/* Header prompt indicating active character */}
              <p className="text-xs font-bold text-[#f2f2f2]/60 font-mono tracking-wider animate-pulse">
                ➤ DECIDE ACTION FOR {getCurrentActor().name}
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <button
                  onClick={() => handleActionSelect('ATTACK')}
                  disabled={getCurrentActor().hp <= 0}
                  className="px-3 py-2 bg-white text-black font-extrabold text-xs uppercase tracking-tight flex items-center justify-center gap-1 transform -skew-x-12 shadow-[2px_2px_0px_#fff] hover:bg-neutral-100 transition-all cursor-pointer"
                >
                  🗡 ATTACK
                </button>

                <button
                  onClick={() => {
                    gameAudio.playSFX('select');
                    setActiveSkillMenu(!activeSkillMenu);
                    setActiveItemMenu(false);
                  }}
                  disabled={getCurrentActor().hp <= 0}
                  className={`px-3 py-2 text-white border-2 font-bold text-xs uppercase tracking-tight flex items-center justify-center gap-1 transform -skew-x-12 transition-all cursor-pointer shadow-[2px_2px_0px_rgba(255,255,255,0.15)] ${
                    activeSkillMenu ? 'bg-white text-black border-white' : 'bg-neutral-900 border-white/20 hover:bg-neutral-800 hover:border-white'
                  }`}
                >
                  🌟 SKILLS
                </button>

                <button
                  onClick={() => {
                    gameAudio.playSFX('select');
                    setActiveItemMenu(!activeItemMenu);
                    setActiveSkillMenu(false);
                  }}
                  disabled={getCurrentActor().hp <= 0}
                  className={`px-3 py-2 text-white border-2 font-bold text-xs uppercase tracking-tight flex items-center justify-center gap-1 transform -skew-x-12 transition-all cursor-pointer shadow-[2px_2px_0px_rgba(255,255,255,0.15)] ${
                    activeItemMenu ? 'bg-white text-black border-white' : 'bg-neutral-900 border-white/20 hover:bg-neutral-800 hover:border-white'
                  }`}
                >
                  🍪 ITEMS
                </button>

                <button
                  onClick={() => {
                    gameAudio.playSFX('select');
                    setBattleLogs(prev => [...prev, `${getCurrentActor().name} mencoba tenang... lari dibatalkan.`]);
                  }}
                  disabled={getCurrentActor().hp <= 0}
                  className="px-3 py-2 bg-neutral-900 text-zinc-500 border border-white/10 hover:bg-neutral-800 hover:text-white font-bold text-xs uppercase tracking-tight flex items-center justify-center gap-1 transform -skew-x-12 transition-colors cursor-pointer"
                >
                  🏃 RUN
                </button>
              </div>

              {/* NESTED MENU: Skills listing */}
              {activeSkillMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-neutral-950 border border-white/20 p-3 rounded-lg grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px]"
                >
                  <p className="col-span-1 md:col-span-2 text-[10px] text-zinc-400 uppercase font-bold border-b border-white/5 pb-1 flex justify-between">
                    <span>Active Skills ({getCurrentActor().name})</span>
                    <span>Remaining MP: {getCurrentActor().mp} SP</span>
                  </p>
                  {getCurrentActor().skills.map((skill) => {
                    const canAfford = getCurrentActor().mp >= skill.cost;
                    return (
                      <button
                        key={skill.id}
                        onClick={() => handleActionSelect('SKILL', skill.id)}
                        disabled={!canAfford}
                        className={`text-left p-2 rounded border transition-colors flex flex-col justify-between cursor-pointer ${
                          canAfford 
                            ? 'bg-[#0a0a0c] hover:bg-neutral-900 border-white/10 text-white' 
                            : 'bg-neutral-950 border-neutral-900 text-neutral-600 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex justify-between w-full font-bold">
                          <span>{skill.name}</span>
                          <span className="text-white/60 font-mono">{skill.cost} SP</span>
                        </div>
                        <span className="text-[9px] text-zinc-400 mt-0.5">{skill.description}</span>
                      </button>
                    );
                  })}
                </motion.div>
              )}

              {/* NESTED MENU: Items listing */}
              {activeItemMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-neutral-950 border border-white/20 p-3 rounded-lg grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px]"
                >
                  <p className="col-span-1 md:col-span-2 text-[10px] text-zinc-400 uppercase font-bold border-b border-white/5 pb-1">
                    Combat Inventory
                  </p>
                  {inventory.filter(i => i.count > 0 && i.type !== 'KEY').length === 0 ? (
                    <p className="col-span-2 text-zinc-500 italic py-2 text-center font-serif">Tas kosong atau tidak ada item pemulihan tersisa!</p>
                  ) : (
                    inventory.filter(i => i.count > 0 && i.type !== 'KEY').map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleActionSelect('ITEM', item.id)}
                        className="text-left p-2 bg-[#020202] hover:bg-neutral-900 rounded border border-white/10 text-white transition-colors flex justify-between items-center cursor-pointer"
                      >
                        <div>
                          <p className="font-bold">{item.name} <span className="text-white/60">({item.count} sisa)</span></p>
                          <p className="text-[9px] text-neutral-400 font-serif italic">{item.description}</p>
                        </div>
                        <span className="font-bold text-[9px] text-zinc-400">USE</span>
                      </button>
                    ))
                  )}
                </motion.div>
              )}
            </div>
          ) : (
            /* Executing actions loading states or Post-combat finishes buttons */
            <div className="flex flex-col items-center justify-center py-2 h-full text-center gap-3">
              {currentTurn === 'EXECUTING_TURNS' && (
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-5 h-5 border border-white border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs font-bold text-zinc-400 animate-pulse uppercase tracking-[0.15em]">
                    PERTARUNGAN BERLANGSUNG... MENGAKURASI INTENSI...
                  </p>
                </div>
              )}

              {currentTurn === 'VICTORY' && (
                <div className="space-y-3">
                  <div className="flex justify-center items-center gap-2">
                    <Sparkles className="w-4 h-4 text-white animate-bounce" />
                    <p className="text-white font-serif italic uppercase text-lg tracking-wider">VICTORY!</p>
                  </div>
                  <button
                    onClick={onCombatWin}
                    className="px-6 py-2 bg-white text-black font-extrabold text-xs uppercase tracking-widest border border-white transform -skew-x-12 hover:bg-black hover:text-white transition-all cursor-pointer shadow-[3px_3px_0px_rgba(255,255,255,0.1)]"
                  >
                    KEMBALI KE DUNIA IMPIAN
                  </button>
                </div>
              )}

              {currentTurn === 'DEFEAT' && (
                <div className="space-y-2">
                  <p className="text-red-500 font-bold uppercase text-xs tracking-widest mb-1.5 font-serif italic">DEFEATED IN COLD ROOM</p>
                  <button
                    onClick={onCombatLose}
                    className="px-6 py-2 bg-black border border-red-500 text-red-500 hover:bg-red-500 hover:text-black font-extrabold text-xs uppercase transform -skew-x-12 transition-all cursor-pointer"
                  >
                    BANGKIT DARI PIKIRAN (RESPAWN)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Left/Middle segment: Text action paper logs display */}
        <div id="battle-logs-deck" className="w-full md:w-64 bg-neutral-950 border border-white/10 p-2.5 rounded-lg flex flex-col justify-between max-h-[148px] overflow-hidden">
          <p className="text-[9px] uppercase font-bold tracking-wider text-neutral-500 border-b border-white/5 pb-1 mb-1 font-mono">
            BATTLE LOGGER
          </p>
          <div className="flex-1 overflow-y-auto scrollbar-none text-[9px] leading-relaxed text-[#f2f2f2]/60 space-y-1 select-none pr-1">
            {battleLogs.slice(-6).map((log, lIdx) => (
              <p key={`log-${lIdx}`} className="border-l border-white/10 pl-1.5 font-sans">
                {log}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
