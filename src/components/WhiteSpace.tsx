/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Book, Laptop, Cat, Sparkles, Key, HelpCircle } from 'lucide-react';
import { gameAudio } from '../utils/audio';

interface WhiteSpaceProps {
  onEnterDoor: () => void;
  hasPickedUpKey: boolean;
  onPickUpKey: () => void;
  onTriggerDialogue: (nodeId: string) => void;
}

export default function WhiteSpace({ onEnterDoor, hasPickedUpKey, onPickUpKey, onTriggerDialogue }: WhiteSpaceProps) {
  const [activeModal, setActiveModal] = useState<'LAPTOP' | 'SKETCHBOOK' | 'CAT' | 'LIGHTBULB' | null>(null);
  const [glitchyState, setGlitchyState] = useState(false);

  const triggerModal = (type: 'LAPTOP' | 'SKETCHBOOK' | 'CAT' | 'LIGHTBULB') => {
    gameAudio.playSFX('select');
    if (type === 'LIGHTBULB') {
      // Glitch effect: blinks Red & Black, plays heavy glitched SFX
      setGlitchyState(true);
      gameAudio.playSFX('glitch');
      setTimeout(() => {
        setGlitchyState(false);
      }, 900);
    } else {
      setActiveModal(type);
    }
  };

  const closeModal = () => {
    gameAudio.playSFX('select');
    setActiveModal(null);
  };

  return (
    <div 
      id="white-space-container"
      className={`relative w-full h-full min-h-[500px] flex flex-col items-center justify-center p-6 md:p-10 transition-colors duration-500 ease-in-out ${
        glitchyState ? 'bg-red-950/90 text-red-400' : 'bg-[#000]/60 text-[#f2f2f2]'
      }`}
    >
      {/* Absolute grid background helper */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0c_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0c_1px,transparent_1px)] bg-[size:32px_32px] opacity-30 pointer-events-none" />

      {/* Hanging Black Lightbulb */}
      <button
        id="ws-item-lightbulb"
        onClick={() => triggerModal('LIGHTBULB')}
        className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center select-none group focus:outline-none z-10"
      >
        <div className="w-0.5 h-24 bg-white/40" />
        <div className="relative -mt-1 w-11 h-11 bg-neutral-900 rounded-full flex items-center justify-center border-2 border-white group-hover:bg-yellow-400 group-hover:text-black group-hover:scale-115 transition-all shadow-[0_0_10px_rgba(255,255,255,0.4)]">
          <div className="w-2.5 h-2.5 bg-white rounded-full animate-ping opacity-60 absolute" />
          <Sparkles className="w-4 h-4 text-white group-hover:text-black" />
        </div>
      </button>

      {/* Main floor mat/tread */}
      <motion.div
        id="ws-main-sandbox"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-xl aspect-video bg-white text-black sketchy-border-black p-6 flex flex-col items-center justify-between overflow-hidden mt-20"
      >
        {/* Handdrawn style title */}
        <div className="text-center font-mono my-1">
          <p className="text-neutral-500 text-[10px] uppercase tracking-[0.2em] mt-1 font-bold">Dunia Kosong Luca</p>
          <h2 className="text-3xl font-serif italic tracking-tight text-neutral-900 border-b border-black/15 pb-1 uppercase">White Space</h2>
        </div>

        {/* Scattered interactive elements */}
        <div className="w-full flex-1 grid grid-cols-4 items-center justify-items-center gap-4 py-6">
          {/* Laptop unit */}
          <button
            id="ws-item-laptop"
            onClick={() => triggerModal('LAPTOP')}
            className="flex flex-col items-center gap-1.5 focus:outline-none group transform hover:scale-108 transition-transform"
          >
            <div className="w-12 h-12 bg-black border-2 border-black text-white flex items-center justify-center p-1 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] group-hover:bg-neutral-800 transition-colors">
              <Laptop className="w-5 h-5" />
            </div>
            <span className="font-mono text-[9px] uppercase font-bold tracking-wider">LAPTOP</span>
          </button>

          {/* Sketchbook unit */}
          <button
            id="ws-item-sketchbook"
            onClick={() => triggerModal('SKETCHBOOK')}
            className="flex flex-col items-center gap-1.5 focus:outline-none group transform hover:scale-108 transition-transform"
          >
            <div className="w-12 h-12 bg-white border-2 border-black text-black flex items-center justify-center p-1 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] group-hover:bg-neutral-100 transition-colors">
              <Book className="w-5 h-5" />
            </div>
            <span className="font-mono text-[9px] uppercase font-bold tracking-wider">SKETCH</span>
          </button>

          {/* Black Cat unit */}
          <button
            id="ws-item-cat"
            onClick={() => triggerModal('CAT')}
            className="flex flex-col items-center gap-1.5 focus:outline-none group transform hover:scale-108 transition-transform animate-sketch-shiver"
          >
            <div className="w-12 h-12 bg-neutral-900 border-2 border-black text-white rounded-full flex items-center justify-center p-1 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] group-hover:bg-neutral-800 transition-colors">
              <Cat className="w-5 h-5" />
            </div>
            <span className="font-mono text-[9px] uppercase font-bold tracking-wider">MEOW</span>
          </button>

          {/* Rusty Key lying down */}
          {!hasPickedUpKey ? (
            <button
              id="ws-item-key"
              onClick={() => {
                gameAudio.playSFX('heal');
                onPickUpKey();
              }}
              className="flex flex-col items-center gap-1.5 focus:outline-none group animate-bounce"
            >
              <div className="w-11 h-11 bg-amber-500 border-2 border-black text-black rounded-lg flex items-center justify-center p-1 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] group-hover:bg-amber-400 transition-transform hover:scale-110">
                <Key className="w-5 h-5" />
              </div>
              <span className="font-mono text-[9px] uppercase font-extrabold text-amber-700 tracking-wider">KUNCI</span>
            </button>
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-neutral-300">
              <div className="w-11 h-11 border-2 border-dashed border-neutral-300 flex items-center justify-center rounded-lg">
                <HelpCircle className="w-5 h-5 opacity-20" />
              </div>
              <span className="font-mono text-[9px] line-through uppercase tracking-wide opacity-40">DIAMBIL</span>
            </div>
          )}
        </div>

        {/* Informative text bar */}
        <p className="text-[10px] font-sans md:text-[11px] text-center text-neutral-500 max-w-sm font-medium">
          Semuanya putih sejauh mata melihat. Kamu hanya memiliki selimut, bantal kecil, laptop tua, dan pintu putih misterius itu.
        </p>
      </motion.div>

      {/* Floating interactive melds to leave White Space */}
      <motion.button
        id="ws-door-trigger"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        onClick={onEnterDoor}
        className="mt-12 flex flex-col items-center group cursor-pointer focus:outline-none"
      >
        <span className="mb-2 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white/50 group-hover:text-white transition-colors">
          Buka Pintu Putih
        </span>
        <div className="w-16 h-24 bg-white border-2 border-black rounded-t-full flex items-center justify-center shadow-[6px_6px_0px_rgba(255,255,255,0.15)] group-hover:bg-neutral-100 group-hover:shadow-[10px_10px_0px_rgba(255,255,255,0.4)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[4px_4px_0px_rgba(255,255,255,0.15)] transition-all">
          <div className="w-2.5 h-2.5 bg-amber-500 rounded-full border border-black ml-9 shadow-sm" />
        </div>
      </motion.button>

      {/* MODAL LAYER */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            id="ws-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
          >
            <motion.div
              id="ws-modal-box"
              initial={{ scale: 0.9, y: 25 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 25 }}
              className="w-full max-w-md bg-white border-4 border-black p-6 font-mono text-neutral-900 shadow-[8px_8px_0px_#000]"
            >
              <h3 className="text-lg font-bold border-b-2 border-black pb-2 mb-4 uppercase">
                {activeModal === 'LAPTOP' && '💻 LAPTOP LUCA'}
                {activeModal === 'SKETCHBOOK' && '📓 SKETCHBOOK RAHSIA'}
                {activeModal === 'CAT' && '🐱 KUCING HITAM (MEOW)'}
              </h3>

              <div id="ws-modal-content" className="text-sm space-y-3 leading-relaxed">
                {activeModal === 'LAPTOP' && (
                  <>
                    <p className="text-neutral-600 font-medium">Coretan Catatan Kejadian:</p>
                    <div className="bg-neutral-100 p-3 border-2 border-black text-xs leading-relaxed max-h-40 overflow-y-auto">
                      <p>• Hari ke-410: Marissa bersikeras membuat mahkota bunga krisan di taman. Aku teringat senyumannya yang meyakinkanku.</p>
                      <hr className="my-2 border-dashed border-neutral-300" />
                      <p>• Hari ke-780: Luna mengajak balapan ke hutan. Tapi sekarang terasa sepi sekali. Mengapa aku selalu membayangkan kamarku terkunci rapat?</p>
                      <hr className="my-2 border-dashed border-neutral-300" />
                      <p>• Hari ke-1032: Menangis di bawah kasur tidak membantu. Dunia mimpi ini satu-satunya tempat ia menungguku.</p>
                    </div>
                  </>
                )}

                {activeModal === 'SKETCHBOOK' && (
                  <div className="space-y-2 text-center py-2 flex flex-col items-center">
                    <p className="text-xs text-neutral-500 mb-2 font-medium">Gambaran coretan tangan luca bergetar:</p>
                    <svg viewBox="0 0 100 80" className="w-52 h-40 border-2 border-neutral-200 fill-none" stroke="black" strokeWidth="2">
                      {/* Creepy tree sketch */}
                      <path d="M50 80 L50 40 Q40 30 30 35 M50 50 Q65 40 75 48 M50 42 Q30 20 40 10" strokeWidth="3" />
                      {/* Broken swing hanger */}
                      <line x1="30" y1="35" x2="30" y2="55" strokeWidth="1.5" strokeDasharray="3,3" />
                      <line x1="33" y1="35" x2="33" y2="55" strokeWidth="1.5" strokeDasharray="3,3" />
                      <rect x="25" y="55" width="12" height="2" fill="black" />
                      {/* Black ripples (lake) */}
                      <ellipse cx="60" cy="70" rx="15" ry="4" stroke="blue" />
                      <ellipse cx="60" cy="72" rx="20" ry="6" opacity="0.4" stroke="blue" />
                    </svg>
                    <p className="text-xs italic text-red-600 font-bold border border-red-500 rounded p-1.5 mt-2 bg-red-50">
                      Ada yang sengaja dicoret-coret dengan tinta hitam pekat sampai merobek kertas...
                    </p>
                  </div>
                )}

                {activeModal === 'CAT' && (
                  <div className="space-y-2 text-center py-4">
                    <p className="text-lg font-bold animate-pulse text-indigo-600">"MEOWWWWW."</p>
                    <p className="text-xs text-neutral-500">
                      Kucing hitam ini berguling malas di atas karpet putih. Bulunya berkilau lembut dan ia menatapmu penuh rasa tahu.
                    </p>
                  </div>
                )}
              </div>

              <div id="ws-modal-footer" className="mt-6 flex justify-end">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 border-2 border-black hover:bg-neutral-100 transition-colors bg-white font-bold text-xs shadow-[3px_3px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#000]"
                >
                  Tutup Pintu Pikiran
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
