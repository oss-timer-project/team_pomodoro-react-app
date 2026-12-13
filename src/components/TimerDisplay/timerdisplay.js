import React from 'react';
import { CircularProgressbarWithChildren, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import useSound from 'use-sound';
import startSfx from '../../sounds/startTimer.mp3';
import pauseSfx from '../../sounds/pauseTimer.mp3';

export default function TimerDisplay({
  percentage, timeLeft, isActive, setIsActive, buttonText, volume,
  onCompleteAction, completeLabel, completeMessage,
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

  return (
    <div className="timer">
      <div className="timer__display">
        <CircularProgressbarWithChildren
          value={percentage ?? 0}
          strokeWidth={3}
          styles={buildStyles({
            pathTransitionDuration: 0.5,
            pathColor: 'currentColor',
            trailColor: 'transparent',
          })}>
          <div className="timer__content">
            <span className="timer__time" role="timer" aria-label="남은 시간">{timeLeft}</span>
            {finished && <span role="status">{completeMessage}</span>}
            <button type="button" className="display__start-pause" onClick={handleClick}>
              {finished ? completeLabel : isActive ? '일시정지' : buttonText}
            </button>
          </div>
        </CircularProgressbarWithChildren>
      </div>
    </div>
  );
}