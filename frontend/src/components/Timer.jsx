import { useState, useEffect, useRef } from 'react';
import './Timer.css';

const Timer = ({ duration, onTimeUp, isActive = true }) => {
  const [timeLeft, setTimeLeft] = useState(duration * 60); // Convert minutes to seconds
  const timerRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isActive, onTimeUp]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = (timeLeft / (duration * 60)) * 100;

  const getTimeClass = () => {
    if (progress <= 10) return 'critical';
    if (progress <= 25) return 'warning';
    return '';
  };

  return (
    <div className={`timer ${getTimeClass()}`}>
      <div className="timer-display">
        <span className="timer-icon">⏱️</span>
        <span className="timer-text">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
      </div>
      <div className="timer-bar">
        <div className="timer-bar-fill" style={{ width: `${progress}%` }}></div>
      </div>
    </div>
  );
};

export default Timer;
