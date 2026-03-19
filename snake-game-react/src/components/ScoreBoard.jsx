import React from 'react';
import './ScoreBoard.css';

function StatCard({ label, value, highlight }) {
  return (
    <div className={`stat-card ${highlight ? 'highlight' : ''}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

export default function ScoreBoard({ score, highScore, level, snakeLength }) {
  return (
    <div className="score-board">
      <StatCard label="Score" value={score} highlight />
      <StatCard label="Best" value={highScore} />
      <StatCard label="Level" value={level} />
      <StatCard label="Length" value={snakeLength} />
    </div>
  );
}
