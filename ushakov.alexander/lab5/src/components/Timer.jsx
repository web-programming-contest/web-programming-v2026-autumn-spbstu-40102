import React, {useEffect, useState} from 'react';

const STORAGE_KEY = 'timer-minutes';

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function Timer() {
  const [minutesInput, setMinutesInput] = useState(
    () => localStorage.getItem(STORAGE_KEY) ?? '5',
  );
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, minutesInput);
  }, [minutesInput]);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((currentSeconds) => Math.max(0, currentSeconds - 1));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
      window.alert('Готово');
    }
  }, [isRunning, secondsLeft]);

  function startTimer() {
    const minutes = Number(minutesInput);
    if (!Number.isSafeInteger(minutes) || minutes < 1) {
      window.alert('Введите целое положительное число минут.');
      return;
    }

    setSecondsLeft(minutes * 60);
    setIsRunning(true);
  }

  function resetTimer() {
    setIsRunning(false);
    setSecondsLeft(0);
  }

  function handleSubmit(event) {
    event.preventDefault();
    startTimer();
  }

  return (
    <section className="timer" aria-labelledby="timer-title">
      <h1 id="timer-title">Таймер</h1>

      <output
        className="timer-display"
        data-testid="timer-display"
        role="timer"
      >
        {formatTime(secondsLeft)}
      </output>

      <form className="timer-controls" onSubmit={handleSubmit}>
        <label htmlFor="timer-minutes">Время в минутах</label>
        <input
          id="timer-minutes"
          data-testid="timer-input"
          type="number"
          min="1"
          step="1"
          value={minutesInput}
          onChange={(event) => setMinutesInput(event.target.value)}
          placeholder="Минуты"
          disabled={isRunning}
          required
        />
        <div className="timer-buttons">
          <button type="submit" data-testid="timer-start" disabled={isRunning}>
            Запуск
          </button>
          <button
            type="button"
            className="timer-reset"
            onClick={resetTimer}
            disabled={!isRunning && secondsLeft === 0}
          >
            Сброс
          </button>
        </div>
      </form>
    </section>
  );
}
