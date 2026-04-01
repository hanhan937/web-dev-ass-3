import { SudokuProvider } from "../../context/SudokuContext";
import GameControls from "./GameControls";
import GameHeader from "./GameHeader";
import NumberPad from "./NumberPad";
import SudokuBoard from "./SudokuBoard";

function SudokuGameContent({ title, subtitle, badgeLabel, hideNewGameButton }) {
  return (
    <>
      <GameHeader title={title} subtitle={subtitle} badgeLabel={badgeLabel} />

      <div className="sudoku-container">
        <SudokuBoard />
        <NumberPad />
        <GameControls hideNewGameButton={hideNewGameButton} />
      </div>
    </>
  );
}

export default function SudokuGame({
  mode,
  title,
  subtitle,
  badgeLabel,
  gameId = "",
  initialBoard = null,
  solution = null,
  fixedCells = null,
  startCompleted = false,
  readOnly = false,
  hideNewGameButton = false,
}) {
  return (
    <SudokuProvider
      mode={mode}
      gameId={gameId}
      providedInitialBoard={initialBoard}
      providedSolution={solution}
      providedFixedCells={fixedCells}
      startCompleted={startCompleted}
      readOnly={readOnly}
    >
      <SudokuGameContent
        title={title}
        subtitle={subtitle}
        badgeLabel={badgeLabel}
        hideNewGameButton={hideNewGameButton}
      />
    </SudokuProvider>
  );
}
