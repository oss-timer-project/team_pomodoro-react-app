import React from 'react';
import useSound from 'use-sound';
import clickSfx from '../../sounds/slide.mp3';

const modes = [['pomo', '집중'], ['short', '짧은 휴식']];

export default function Controls({ timerMode, durations, onModeChange, volume }) {
  const [playSfx] = useSound(clickSfx, { volume });

  return (
    <div className="controls" role="group" aria-label="타이머 모드">
      {modes.map(([mode, label]) => (
        <button key={mode} type="button" className="controls__button"
          aria-pressed={timerMode === mode}
          onClick={() => {
            if (timerMode === mode) return;
            playSfx();
            onModeChange(mode);
          }}>
          {label}{durations && <span>{durations[mode]}분</span>}
        </button>
      ))}
    </div>
  );
}