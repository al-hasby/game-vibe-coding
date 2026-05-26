/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { StoryNode, Emotion } from '../types';
import { gameAudio } from '../utils/audio';

interface DialogueBoxProps {
  currentNode: StoryNode;
  onSelectChoice: (nextNodeId: string, action?: string) => void;
  onNext: () => void;
}

// Custom sketch avatar component that draws OMORI-style shaky, minimalist pencil facial outlines based on Character & Emotion
export function SketchPortrait({ speaker, emotion }: { speaker: string; emotion: Emotion }) {
  // Simple custom sketchy SVGs to represent characters with distinctive key elements
  const key = `${speaker.toUpperCase()}_${emotion}`;

  const renderFace = () => {
    switch (speaker.toUpperCase()) {
      case 'LUCA':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full text-white stroke-neutral-200 fill-none" strokeWidth="2.5" strokeLinecap="round">
            {/* Shaky face outline */}
            <path d="M25 40 C22 65, 30 85, 50 85 C70 85, 78 65, 75 40 C72 30, 68 25, 50 25 C32 25, 28 30, 25 40" stroke="white" strokeWidth="3" />
            <path d="M27 41 C24 64, 32 83, 51 83 C72 83, 76 64, 73 41" stroke="black" strokeWidth="2" />
            {/* Shaggy dark hair */}
            <path d="M20 35 C30 20, 50 15, 80 35 C70 28, 55 28, 50 32 C45 28, 30 28, 20 35" stroke="black" fill="black" />
            <path d="M22 35 L35 48 L46 41 L54 44 L66 38 L78 45 L74 32" stroke="black" fill="black" />
            {/* Eyes */}
            {emotion === 'SAD' ? (
              <>
                <path d="M35 52 Q40 57 43 53" stroke="black" strokeWidth="3" />
                <path d="M57 52 Q60 57 65 53" stroke="black" strokeWidth="3" />
                {/* Tears */}
                <path d="M39 58 Q38 68 36 67" stroke="#60a5fa" strokeWidth="2" />
              </>
            ) : emotion === 'ANGRY' ? (
              <>
                <path d="M32 48 L44 54" stroke="black" strokeWidth="3" />
                <path d="M68 48 L56 54" stroke="black" strokeWidth="3" />
                <circle cx="38" cy="54" r="2" fill="red" />
                <circle cx="62" cy="54" r="2" fill="red" />
              </>
            ) : (
              <>
                <circle cx="38" cy="52" r="3" fill="black" />
                <circle cx="62" cy="52" r="3" fill="black" />
              </>
            )}
            {/* Mouth */}
            {emotion === 'SAD' ? (
              <path d="M44 70 Q50 63 56 70" stroke="black" />
            ) : emotion === 'HAPPY' ? (
              <path d="M42 66 Q50 75 58 66" stroke="black" fill="rgba(0,0,0,0.1)" />
            ) : (
              <line x1="45" y1="67" x2="55" y2="67" stroke="black" />
            )}
            {/* Bandage/Stitch */}
            <path d="M30 72 L36 78 M36 72 L30 78" stroke="black" />
          </svg>
        );

      case 'LUNA':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full text-white fill-none" strokeWidth="2.5" strokeLinecap="round">
            {/* Rounder head */}
            <path d="M25 45 C23 70, 32 85, 50 85 C68 85, 77 70, 75 45 C73 35, 65 26, 50 26 C35 26, 27 35, 25 45" stroke="black" strokeWidth="2" />
            {/* Long hair down back + side bow */}
            <path d="M18 40 C18 20, 82 20, 82 40 C85 65, 80 80, 80 90 M20 40 C15 65, 20 80, 20 90" stroke="#f472b6" strokeWidth="3" />
            <path d="M22 28 Q26 22 34 26 Q28 32 22 28" stroke="black" fill="#f472b6" />
            {/* Eyes */}
            {emotion === 'HAPPY' ? (
              <>
                <path d="M32 50 Q38 42 42 50" stroke="black" strokeWidth="3.5" />
                <path d="M58 50 Q62 42 68 50" stroke="black" strokeWidth="3.5" />
              </>
            ) : emotion === 'ANGRY' ? (
              <>
                <path d="M32 46 L42 50" stroke="black" strokeWidth="3.5" />
                <path d="M68 46 L58 50" stroke="black" strokeWidth="3.5" />
                <circle cx="36" cy="54" r="3.5" fill="black" />
                <circle cx="64" cy="54" r="3.5" fill="black" />
              </>
            ) : (
              <>
                <circle cx="37" cy="50" r="4.5" fill="black" />
                <circle cx="63" cy="50" r="4.5" fill="black" />
                <path d="M35 43 Q38 41 42 43" stroke="black" />
                <path d="M58 43 Q62 41 65 43" stroke="black" />
              </>
            )}
            {/* Mouth */}
            {emotion === 'HAPPY' ? (
              <path d="M40 64 Q50 78 60 64 Z" stroke="black" fill="#f43f5e" />
            ) : emotion === 'ANGRY' ? (
              <path d="M42 68 Q50 58 58 68" stroke="black" />
            ) : (
              <path d="M43 65 Q50 71 57 65" stroke="black" />
            )}
            {/* Cheeks blush */}
            {emotion === 'HAPPY' && (
              <>
                <ellipse cx="30" cy="58" rx="5" ry="3" fill="#f472b6" opacity="0.6" />
                <ellipse cx="70" cy="58" rx="5" ry="3" fill="#f472b6" opacity="0.6" />
              </>
            )}
          </svg>
        );

      case 'OLIVER':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full text-white fill-none" strokeWidth="2.5" strokeLinecap="round">
            {/* More defined/taller chin */}
            <path d="M28 38 C26 60, 32 82, 50 86 C68 82, 74 60, 72 38 T50 24 T28 38" stroke="black" strokeWidth="2" />
            {/* Parted tidy hair */}
            <path d="M22 34 C30 18, 50 18, 78 30 C72 24, 60 22, 50 25 C42 22, 30 24, 22 34" stroke="black" fill="black" />
            <path d="M24 34 L32 23 M76 30 L66 23" stroke="black" />
            {/* Kind styled eyes */}
            <path d="M32 46 Q38 44 42 47" stroke="black" strokeWidth="1.5" />
            <path d="M58 46 Q62 44 68 47" stroke="black" strokeWidth="1.5" />
            <circle cx="37" cy="51" r="3" fill="black" />
            <circle cx="63" cy="51" r="3" fill="black" />
            {/* Gentle smile */}
            <path d="M44 65 Q50 72 56 65" stroke="black" />
          </svg>
        );

      case 'MILO':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full text-white fill-none" strokeWidth="2.5" strokeLinecap="round">
            {/* Soft oval head */}
            <path d="M28 42 C26 65, 33 82, 50 82 C67 82, 74 65, 72 42 T50 25 T28 42" stroke="black" strokeWidth="2" />
            {/* Fluffy messy hair */}
            <path d="M22 40 C18 20, 82 20, 78 40 C74 46, 76 52, 76 52 C65 42, 35 42, 24 52" stroke="#4ade80" strokeWidth="2" fill="none" />
            {/* Flower Crown! */}
            <path d="M22 30 Q50 18 78 30" stroke="#facc15" strokeWidth="4" />
            {/* Soft pastel small flowers in the crown */}
            <circle cx="30" cy="24" r="4" fill="#60a5fa" />
            <circle cx="42" cy="21" r="4" fill="#f472b6" />
            <circle cx="58" cy="21" r="4" fill="#fb7185" />
            <circle cx="70" cy="24" r="4" fill="#34d399" />
            {/* Worrying eyes */}
            <path d="M32 46 Q37 42 38 48" stroke="black" />
            <path d="M68 46 Q63 42 62 48" stroke="black" />
            <circle cx="36" cy="52" r="2.5" fill="black" />
            <circle cx="64" cy="52" r="2.5" fill="black" />
            {/* Small wobbly thin mouth */}
            <path d="M45 66 Q50 69 55 65" stroke="black" />
          </svg>
        );

      case 'MARISSA':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full text-white fill-none" strokeWidth="2.5" strokeLinecap="round">
            {/* Angelic, soft sketchy portrait */}
            <circle cx="50" cy="48" r="28" stroke="black" strokeWidth="1.5" strokeDasharray="3,3" />
            <path d="M26 44 C24 64, 32 78, 50 78 C68 78, 76 64, 74 44 C72 30, 65 24, 50 24 C35 24, 28 30, 26 44" stroke="black" strokeWidth="2" />
            {/* Long glowing soft white/pale violet hair flowing down */}
            <path d="M22 32 C15 50, 18 80, 22 92 M78 32 C85 50, 82 80, 78 92" stroke="#c084fc" strokeWidth="3" />
            {/* Flower clip */}
            <circle cx="34" cy="30" r="4" fill="#fbcfe8" />
            {/* Serene eyes closed or half-closed (glowing) */}
            {emotion === 'HAPPY' ? (
              <>
                <path d="M32 48 Q37 42 42 48" stroke="black" strokeWidth="2" />
                <path d="M58 48 Q63 42 68 48" stroke="black" strokeWidth="2" />
              </>
            ) : (
              <>
                <path d="M32 46 Q37 52 42 46" stroke="black" strokeWidth="2" />
                <path d="M58 46 Q63 52 68 46" stroke="black" strokeWidth="2" />
              </>
            )}
            {/* Ethereal peaceful smile */}
            <path d="M43 62 Q50 69 57 62" stroke="black" />
          </svg>
        );

      case 'BAYANGAN RAGU':
      case 'SHADOW':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full fill-none" strokeWidth="3" strokeLinecap="round">
            <rect width="100" height="100" fill="black" />
            {/* Glitchy white eyes in dark void */}
            <path d="M25 45 L40 45" stroke="white" strokeWidth="4" />
            <path d="M60 45 L75 45" stroke="white" strokeWidth="4" />
            {/* Vibrating scribble lines */}
            <path d="M10 20 Q50 40 90 20 Q50 80 10 20" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
            <path d="M20 75 Q50 60 80 75" stroke="red" strokeWidth="2" />
          </svg>
        );

      default:
        // Default helper avatar or question mark icon
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full text-white bg-neutral-950 fill-none" strokeWidth="2" strokeLinecap="round">
            <text x="50" y="60" textAnchor="middle" fill="white" fontSize="36" fontFamily="monospace">?</text>
            <circle cx="50" cy="50" r="40" stroke="white" strokeDasharray="4,4" />
          </svg>
        );
    }
  };

  return (
    <div className="relative w-28 h-28 md:w-32 md:h-32 bg-neutral-950 border-2 md:border-4 border-white p-1.5 shadow-[4px_4px_0px_rgba(255,255,255,0.1)] flex-shrink-0 flex items-center justify-center overflow-hidden">
      {/* Dynamic trembling outer pencil border mockup */}
      <div className="absolute inset-0 border border-dashed border-white/20 animate-pulse pointer-events-none" />
      {renderFace()}
    </div>
  );
}

export default function DialogueBox({ currentNode, onSelectChoice, onNext }: DialogueBoxProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const textIndex = useRef(0);
  const fullText = currentNode.text;

  // Typewriter effect
  useEffect(() => {
    setDisplayedText('');
    setIsTyping(true);
    textIndex.current = 0;

    let timer: any;
    const typeText = () => {
      if (textIndex.current < fullText.length) {
        setDisplayedText((prev) => prev + fullText[textIndex.current]);
        textIndex.current++;
        // Retro print beep occasionally
        if (textIndex.current % 3 === 0) {
          gameAudio.playSFX('select');
        }
        timer = setTimeout(typeText, 18);
      } else {
        setIsTyping(false);
      }
    };

    typeText();

    return () => {
      clearTimeout(timer);
    };
  }, [currentNode.id, fullText]);

  const handleBoxClick = () => {
    if (isTyping) {
      // Skip typing
      setDisplayedText(fullText);
      textIndex.current = fullText.length;
      setIsTyping(false);
    } else if (!currentNode.choices || currentNode.choices.length === 0) {
      onNext();
    }
  };

  return (
    <motion.div
      id="dialogue-box-container"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      className="fixed bottom-4 left-4 right-4 md:left-12 md:right-12 z-40 flex flex-col md:flex-row gap-4 p-5 bg-black border-2 md:border-4 border-white text-white font-mono shadow-[8px_8px_0px_rgba(255,255,255,0.1)] md:max-w-4xl md:mx-auto"
    >
      {/* Dialog Speaker Avatar */}
      {currentNode.speaker !== 'NARASI' && (
        <SketchPortrait speaker={currentNode.speaker} emotion={currentNode.emotion} />
      )}

      {/* Narrative/Text Area */}
      <div 
        id="dialogue-text-frame"
        onClick={handleBoxClick}
        className="flex-1 flex flex-col justify-between cursor-pointer min-h-[100px] select-none"
      >
        <div>
          {/* Header */}
          <div className="flex items-center gap-2 mb-2">
            <span className={`font-mono text-xs font-bold px-2.5 py-0.5 border border-white/20 tracking-wider uppercase ${
              currentNode.speaker === 'NARASI' ? 'bg-neutral-900 text-neutral-400' : 'bg-neutral-850 text-white'
            }`}>
              {currentNode.speaker}
            </span>
            {currentNode.emotion !== 'NEUTRAL' && (
              <span className={`font-mono text-[9px] px-2 py-0.5 border border-white/10 rounded-full font-semibold uppercase ${
                currentNode.emotion === 'HAPPY' ? 'bg-emerald-900/60 text-emerald-300' :
                currentNode.emotion === 'SAD' ? 'bg-blue-900/60 text-blue-300' :
                currentNode.emotion === 'ANGRY' ? 'bg-rose-900/60 text-rose-300' : 'text-white'
              }`}>
                {currentNode.emotion}
              </span>
            )}
          </div>

          {/* Letter-by-letter text */}
          <p className="font-serif italic text-base md:text-lg leading-relaxed text-[#f2f2f2] whitespace-pre-wrap font-medium">
            "{displayedText}"
            {isTyping && <span className="inline-block w-2.5 h-4 bg-white ml-1 animate-ping" />}
          </p>
        </div>

        {/* Choice Menus or Next Pointer Indicator */}
        {!isTyping && (
          <div id="dialogue-interaction-layer" className="mt-4 pt-3 border-t border-dashed border-white/10">
            {currentNode.choices && currentNode.choices.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                {currentNode.choices.map((choice, idx) => (
                  <button
                    key={`${currentNode.id}_choice_${idx}`}
                    onClick={(e) => {
                      e.stopPropagation(); // Stop trigger box-click
                      gameAudio.playSFX('select');
                      onSelectChoice(choice.nextNodeId, choice.action);
                    }}
                    className="w-full text-left px-4 py-2 border border-white/25 bg-neutral-900/40 text-neutral-200 font-mono text-xs hover:bg-white hover:text-black hover:border-white transition-all transform -skew-x-12 shadow-[3px_3px_0px_rgba(255,255,255,0.05)] active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    ➤ {choice.text}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex justify-end items-center gap-1.5 text-xs font-mono text-neutral-500 animate-pulse">
                <span>Click here to proceed</span>
                <span>▼</span>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
