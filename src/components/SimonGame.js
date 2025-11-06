import React, { useState, useEffect, useRef } from 'react';
import '../styles/SimonGame.css';

const SimonGame = () => {
  const [gameSeq, setGameSeq] = useState([]);
  const [userSeq, setUserSeq] = useState([]);
  const [started, setStarted] = useState(false);
  const [level, setLevel] = useState(0);
  const [flashingBtn, setFlashingBtn] = useState(null);
  const [userFlashing, setUserFlashing] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const colors = ['red', 'yellow', 'green', 'purple'];
  const audioContextRef = useRef(null);

  useEffect(() => {
    const savedHighScore = localStorage.getItem('simonHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore));
    }
  }, []);

  const playSound = (color) => {
    if (!soundEnabled) return;
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    const frequencies = {
      red: 329.63,
      yellow: 261.63,
      green: 220.0,
      purple: 164.81,
    };

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.frequency.value = frequencies[color];
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.2);
  };

  const startGame = () => {
    if (!started && !isProcessing) {
      setStarted(true);
      setGameOver(false);
      setLevel(0);
      setGameSeq([]);
      setUserSeq([]);
      levelUp([]);
    }
  };

  const levelUp = (currentSeq) => {
    setIsProcessing(true);
    const newLevel = level + 1;
    setLevel(newLevel);
    setUserSeq([]);
    const randColor = colors[Math.floor(Math.random() * 4)];
    const newSeq = [...currentSeq, randColor];
    setGameSeq(newSeq);

    setTimeout(() => {
      setFlashingBtn(randColor);
      playSound(randColor);
      setTimeout(() => {
        setFlashingBtn(null);
        setIsProcessing(false);
      }, 300);
    }, 400);
  };

  const handleBtnClick = (color) => {
    if (!started || gameOver || isProcessing) return;

    setUserFlashing(color);
    playSound(color);
    setTimeout(() => setUserFlashing(null), 200);

    const newUserSeq = [...userSeq, color];
    setUserSeq(newUserSeq);
    checkAnswer(newUserSeq);
  };

  const checkAnswer = (currentUserSeq) => {
    const idx = currentUserSeq.length - 1;

    if (currentUserSeq[idx] !== gameSeq[idx]) {
      endGame();
      return;
    }

    if (currentUserSeq.length === gameSeq.length) {
      setTimeout(() => levelUp(gameSeq), 800);
    }
  };

  const endGame = () => {
    setGameOver(true);
    setStarted(false);
    if (level > highScore) {
      setHighScore(level);
      localStorage.setItem('simonHighScore', level.toString());
    }
  };

  const reset = () => {
    setGameSeq([]);
    setUserSeq([]);
    setStarted(false);
    setLevel(0);
    setGameOver(false);
    setIsProcessing(false);
  };

  return (
    <div className="game-container">
      <div className="game-header">
        <h1 className="game-title">🎮 Simon Says 🎮</h1>
        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-label">Level</div>
            <div className="stat-value">{level}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">🏆 High Score</div>
            <div className="stat-value" style={{ color: '#ffd700' }}>
              {highScore}
            </div>
          </div>

          <button
            className="sound-btn"
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            <span className="sound-icon">
              {soundEnabled ? '🔊' : '🔇'}
            </span>
          </button>
        </div>

        {!started && !gameOver && (
          <div className="message-card">
            <p className="message-text">Ready to test your memory?</p>
            <button className="start-btn" onClick={startGame}>
              Start Game
            </button>
          </div>
        )}

        {started && !gameOver && (
          <div className="message-card game-active-card">
            <p className="message-text">
              {isProcessing
                ? '👀 Watch carefully!'
                : '✨ Your turn! Click the buttons'}
            </p>
          </div>
        )}

        {gameOver && (
          <div className="message-card game-over-card">
            <p
              className="message-text"
              style={{ fontSize: '1.5rem', marginBottom: '10px' }}
            >
              Game Over! Your score: <span className="score-highlight">{level}</span>
            </p>
            <button className="restart-btn" onClick={reset}>
              Play Again
            </button>
          </div>
        )}
      </div>

      <div className="btn-container">
        <div className="btn-row">
          {['red', 'yellow'].map((color) => (
            <button
              key={color}
              className={`color-btn ${color} ${
                flashingBtn === color ? 'flash' : ''
              } ${userFlashing === color ? 'user-flash' : ''}`}
              onClick={() => handleBtnClick(color)}
              disabled={isProcessing}
            />
          ))}
        </div>
        <div className="btn-row">
          {['green', 'purple'].map((color) => (
            <button
              key={color}
              className={`color-btn ${color} ${
                flashingBtn === color ? 'flash' : ''
              } ${userFlashing === color ? 'user-flash' : ''}`}
              onClick={() => handleBtnClick(color)}
              disabled={isProcessing}
            />
          ))}
        </div>
      </div>

      <div className="hint-card">
        <p className="hint-text">
          <span className="hint-label">How to play:</span> Watch the button flash, then click it. Each level adds one more button to remember!
        </p>
      </div>
    </div>
  );
};

export default SimonGame;
