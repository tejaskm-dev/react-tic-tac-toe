import { useMemo, useState } from 'react';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function evaluateBoard(squares) {
  for (const [a, b, c] of WIN_LINES) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  const isDraw = squares.every((cell) => cell !== null);
  return { winner: null, line: [], isDraw };
}

export default function App() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [roundScored, setRoundScored] = useState(false);

  const currentSquares = history[step];
  const xIsNext = step % 2 === 0;
  const { winner, line, isDraw } = useMemo(() => evaluateBoard(currentSquares), [currentSquares]);

  function handlePlay(index) {
    if (currentSquares[index] || winner) return;
    const nextSquares = currentSquares.slice();
    nextSquares[index] = xIsNext ? 'X' : 'O';

    const nextHistory = [...history.slice(0, step + 1), nextSquares];
    setHistory(nextHistory);
    setStep(nextHistory.length - 1);

    const outcome = evaluateBoard(nextSquares);
    if (!roundScored && (outcome.winner || outcome.isDraw)) {
      setRoundScored(true);
      setScores((prev) => ({
        X: prev.X + (outcome.winner === 'X' ? 1 : 0),
        O: prev.O + (outcome.winner === 'O' ? 1 : 0),
        draws: prev.draws + (outcome.isDraw ? 1 : 0),
      }));
    }
  }

  function restartGame() {
    setHistory([Array(9).fill(null)]);
    setStep(0);
    setRoundScored(false);
  }

  function resetAll() {
    restartGame();
    setScores({ X: 0, O: 0, draws: 0 });
  }

  function jumpTo(move) {
    setStep(move);
  }

  const statusText = winner
    ? `Winner: Player ${winner}`
    : isDraw
      ? "It's a Draw!"
      : `Next Turn: Player ${xIsNext ? 'X' : 'O'}`;

  return (
    <main className="page">
      <section className="game-card">
        <header className="game-header">
          <h1>Tic-Tac-Toe</h1>
          <p className="subtitle">Two-player React.js game with move history &amp; scoreboard</p>
        </header>

        <div className="scoreboard" aria-label="Match scoreboard">
          <div className={`score-pill ${!winner && !isDraw && xIsNext ? 'active-x' : ''}`}>
            <span>Player X</span>
            <strong>{scores.X}</strong>
          </div>
          <div className="score-pill">
            <span>Draws</span>
            <strong>{scores.draws}</strong>
          </div>
          <div className={`score-pill ${!winner && !isDraw && !xIsNext ? 'active-o' : ''}`}>
            <span>Player O</span>
            <strong>{scores.O}</strong>
          </div>
        </div>

        <div
          className={`status-banner ${winner ? 'is-win' : isDraw ? 'is-draw' : ''}`}
          role="status"
          aria-live="polite"
        >
          {statusText}
        </div>

        <div className="game-layout">
          <div className="board-section">
            <div className="board" role="grid" aria-label="Tic-Tac-Toe board">
              {currentSquares.map((value, idx) => {
                const isWinCell = line.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`cell ${value === 'X' ? 'mark-x' : value === 'O' ? 'mark-o' : ''} ${
                      isWinCell ? 'is-winning' : ''
                    }`}
                    onClick={() => handlePlay(idx)}
                    aria-label={`Row ${Math.floor(idx / 3) + 1} Column ${(idx % 3) + 1}${
                      value ? `: ${value}` : ''
                    }`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>

            <div className="controls">
              <button type="button" className="btn primary" onClick={restartGame}>
                Restart Round
              </button>
              <button type="button" className="btn secondary" onClick={resetAll}>
                Reset Scores
              </button>
            </div>
          </div>

          <aside className="history-panel" aria-label="Move history">
            <h2>Move History</h2>
            <ol className="history-list">
              {history.map((_, move) => {
                const label = move === 0 ? 'Game start' : `Move #${move} (${move % 2 === 1 ? 'X' : 'O'})`;
                return (
                  <li key={move}>
                    <button
                      type="button"
                      className={`history-btn ${move === step ? 'is-current' : ''}`}
                      onClick={() => jumpTo(move)}
                    >
                      {label}
                    </button>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      </section>
    </main>
  );
}
