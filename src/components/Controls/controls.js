import React, { Fragment } from 'react';
import useSound from 'use-sound';
import clickSfx from '../../sounds/slide.mp3';

const modes = [
  ['pomo', '집중', '●'],
  ['short', '짧은 휴식', 'Ⅱ'],
];

export default function Controls({ timerMode, durations, onModeChange, volume, children }) {
  const [playSfx] = useSound(clickSfx, { volume });
  const inDevice = Boolean(children);

  return (
    <div className={inDevice ? 'device-controls device-controls--three' : 'controls'}
      role="group" aria-label={inDevice ? '타이머 조작' : '타이머 모드'}>
      {modes.map(([mode, label, icon], index) => (
        <Fragment key={mode}>
          {index === 1 && children}
          <button type="button" className={inDevice ? 'device-button device-button--icon' : 'controls__button'}
            aria-label={inDevice ? (durations ? `${label} ${durations[mode]}분` : label) : undefined}
            aria-pressed={timerMode === mode}
            onClick={() => {
              if (timerMode === mode) return;
              playSfx();
              onModeChange(mode);
            }}>
            {inDevice ? <span aria-hidden="true">{icon}</span> : <>{label}{durations && <span>{durations[mode]}분</span>}</>}
          </button>
        </Fragment>
      ))}
    </div>
  );
}
