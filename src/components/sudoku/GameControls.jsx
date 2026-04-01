import { useSudoku } from "../../context/SudokuContext";

export default function GameControls({ hideNewGameButton = false }) {
  const { resetGame, startNewGame, readOnly } = useSudoku();

  return (
    <div className="game-footer-controls">
      <button
        type="button"
        className="btn btn-secondary"
        onClick={resetGame}
        disabled={readOnly}
      >
        Reset
      </button>
      {!hideNewGameButton ? (
        <button
          type="button"
          className="btn btn-primary"
          onClick={startNewGame}
          disabled={readOnly}
        >
          New Game
        </button>
      ) : null}
    </div>
  );
}
