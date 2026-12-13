import React from 'react';
import useSound from 'use-sound';
import Controls from '../Controls/controls';
import startSfx from '../../sounds/startTimer.mp3';
import pauseSfx from '../../sounds/pauseTimer.mp3';

export default function TimerDisplay({
  percentage, timeLeft, isActive, setIsActive, buttonText, volume,
  onCompleteAction, completeLabel, completeMessage, modeLabel, timerMode, durations, onModeChange,
}) {
  const [play] = useSound(startSfx, { interrupt: true, volume });
  const [pause] = useSound(pauseSfx, { interrupt: true, volume });
  const finished = timeLeft === '0:00';

  const handleClick = () => {
    if (finished) {
      onCompleteAction();
      return;
    }
    if (isActive) pause();
    else play();
    setIsActive(!isActive);
  };

  const actionLabel = finished ? completeLabel : isActive ? '일시정지' : buttonText;

  return (
    <div className="device-shell">
      <span className="device-knob" aria-hidden="true" />
      <div className="device-frame">
        <div className="device-screen">
          {modeLabel && <span>{modeLabel}</span>}
          <span className="timer__time" role="timer" aria-label="남은 시간">{timeLeft}</span>
          <progress value={percentage ?? 0} max="100" aria-label="남은 시간 비율" />
          {finished && <span role="status">{completeMessage}</span>}
        </div>
      </div>
      <Controls timerMode={timerMode} durations={durations} onModeChange={onModeChange} volume={volume}>
        <button type="button" className="device-button device-button--icon device-button--middle"
          aria-label={actionLabel} onClick={handleClick}>
          <span aria-hidden="true">{finished ? '→' : isActive ? 'Ⅱ' : '▶'}</span>
        </button>
      </Controls>
    </div>
  );
}
