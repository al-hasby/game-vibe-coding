/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { gameAudio } from '../utils/audio';

interface SoundToggleProps {
  onMuteChange?: (isMuted: boolean) => void;
}

export default function SoundToggle({ onMuteChange }: SoundToggleProps) {
  const [muted, setMuted] = useState(false);

  const toggleMuted = () => {
    const nextState = !muted;
    setMuted(nextState);
    gameAudio.setMute(nextState);
    if (onMuteChange) {
      onMuteChange(nextState);
    }
  };

  return (
    <button
      id="sound-toggle-btn"
      onClick={toggleMuted}
      className="fixed top-4 right-4 z-50 flex items-center gap-2 px-3 py-1.5 bg-neutral-900 border-2 border-white text-white font-mono text-xs hover:bg-neutral-800 transition-colors shadow-[4px_4px_0px_#fff] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#fff]"
      title="Toggle Audio Synth"
    >
      {muted ? (
        <>
          <VolumeX className="w-4 h-4 text-red-400" />
          <span>MUTED (Synth Off)</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>SYNTH ACTIVE</span>
        </>
      )}
    </button>
  );
}
