import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";
import {
  calculateInvalidCells,
  cloneBoardState,
  createSudokuGame,
  formatElapsedTime,
  isBoardComplete,
  MODE_CONFIGS,
  sanitizeCellValue,
} from "../utils/sudoku";

const SudokuContext = createContext(null);

const createFalseGrid = (size) =>
  Array.from({ length: size }, () => Array.from({ length: size }, () => false));

const createTrueGrid = (size) =>
  Array.from({ length: size }, () => Array.from({ length: size }, () => true));

const isFilledBoard = (board) =>
  Array.isArray(board) &&
  board.length > 0 &&
  board.every((row) => Array.isArray(row) && row.length === board.length);

const normalizeBoardValues = (board) =>
  board.map((row) => row.map((value) => (value === "" ? "" : String(value))));

export function SudokuProvider({
  mode,
  children,
  gameId = "",
  providedInitialBoard = null,
  providedSolution = null,
  providedFixedCells = null,
  startCompleted = false,
  readOnly = false,
}) {
  const config = MODE_CONFIGS[mode];
  const [board, setBoard] = useState([]);
  const [initialBoard, setInitialBoard] = useState([]);
  const [solution, setSolution] = useState([]);
  const [fixedCells, setFixedCells] = useState([]);
  const [invalidCells, setInvalidCells] = useState([]);
  const [selectedCell, setSelectedCell] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [completedFromServer, setCompletedFromServer] = useState(false);
  const [completionSaved, setCompletionSaved] = useState(false);

  const initializeGameState = () => {
    const hasProvidedBoards =
      isFilledBoard(providedInitialBoard) && isFilledBoard(providedSolution);

    const generatedGame = hasProvidedBoards ? null : createSudokuGame(mode);
    const nextInitialBoard = hasProvidedBoards
      ? normalizeBoardValues(providedInitialBoard)
      : generatedGame.initialBoard;
    const nextSolution = hasProvidedBoards
      ? normalizeBoardValues(providedSolution)
      : generatedGame.solution;

    const nextFixedCells =
      hasProvidedBoards && isFilledBoard(providedFixedCells)
        ? providedFixedCells.map((row) => [...row])
        : nextInitialBoard.map((row) => row.map((value) => value !== ""));

    const size = nextSolution.length;
    const isServerCompleted = Boolean(startCompleted);

    if (isServerCompleted) {
      setBoard(cloneBoardState(nextSolution));
      setInitialBoard(cloneBoardState(nextInitialBoard));
      setSolution(cloneBoardState(nextSolution));
      setFixedCells(createTrueGrid(size));
      setInvalidCells(createFalseGrid(size));
      setSelectedCell(null);
      setElapsedSeconds(0);
      setIsComplete(true);
      setCompletedFromServer(true);
      setCompletionSaved(true);
      return;
    }

    setBoard(cloneBoardState(nextInitialBoard));
    setInitialBoard(cloneBoardState(nextInitialBoard));
    setSolution(cloneBoardState(nextSolution));
    setFixedCells(nextFixedCells);
    setInvalidCells(createFalseGrid(size));
    setSelectedCell(null);
    setElapsedSeconds(0);
    setIsComplete(false);
    setCompletedFromServer(false);
    setCompletionSaved(false);
  };

  const startNewGame = () => {
    if (readOnly) {
      return;
    }

    const nextGame = createSudokuGame(mode);
    const emptyInvalidCells = createFalseGrid(nextGame.config.size);

    setBoard(cloneBoardState(nextGame.initialBoard));
    setInitialBoard(cloneBoardState(nextGame.initialBoard));
    setSolution(nextGame.solution);
    setFixedCells(nextGame.fixedCells);
    setInvalidCells(emptyInvalidCells);
    setSelectedCell(null);
    setElapsedSeconds(0);
    setIsComplete(false);
    setCompletedFromServer(false);
    setCompletionSaved(false);
  };

  const resetGame = () => {
    if (initialBoard.length === 0 || readOnly) {
      return;
    }

    setBoard(cloneBoardState(initialBoard));
    setInvalidCells(calculateInvalidCells(initialBoard, solution));
    setSelectedCell(null);
    setElapsedSeconds(0);
    setIsComplete(false);
    setCompletedFromServer(false);
  };

  const selectCell = (rowIndex, columnIndex) => {
    if (readOnly || fixedCells[rowIndex]?.[columnIndex] || isComplete) {
      setSelectedCell(null);
      return;
    }

    setSelectedCell({ rowIndex, columnIndex });
  };

  const updateCellValue = (rowIndex, columnIndex, rawValue) => {
    if (
      isComplete ||
      readOnly ||
      fixedCells[rowIndex]?.[columnIndex] ||
      solution.length === 0
    ) {
      return;
    }

    const nextValue = sanitizeCellValue(rawValue, config.allowedValues);
    const nextBoard = cloneBoardState(board);
    nextBoard[rowIndex][columnIndex] = nextValue;

    const nextInvalidCells = calculateInvalidCells(nextBoard, solution);
    const nextIsComplete = isBoardComplete(nextBoard, solution);

    setBoard(nextBoard);
    setInvalidCells(nextInvalidCells);
    setIsComplete(nextIsComplete);

    if (nextIsComplete) {
      setSelectedCell(null);
    }
  };

  const applyNumberPadValue = (value) => {
    if (!selectedCell) {
      return;
    }

    updateCellValue(selectedCell.rowIndex, selectedCell.columnIndex, value);
  };

  useEffect(() => {
    initializeGameState();
  }, [mode, providedInitialBoard, providedSolution, providedFixedCells, startCompleted]);

  useEffect(() => {
    if (!gameId || !isComplete || completionSaved || completedFromServer) {
      return;
    }

    let active = true;
    apiRequest("/api/highscore", {
      method: "POST",
      body: JSON.stringify({ gameId }),
    })
      .then(() => {
        if (active) {
          setCompletionSaved(true);
        }
      })
      .catch(() => {
        if (active) {
          setCompletionSaved(false);
        }
      });

    return () => {
      active = false;
    };
  }, [gameId, isComplete, completionSaved, completedFromServer]);

  useEffect(() => {
    if (board.length === 0 || isComplete || readOnly) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((currentValue) => currentValue + 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [board.length, isComplete]);

  const value = useMemo(
    () => ({
      mode,
      config,
      board,
      initialBoard,
      fixedCells,
      invalidCells,
      selectedCell,
      elapsedSeconds,
      formattedTime: formatElapsedTime(elapsedSeconds),
      isComplete,
      readOnly,
      completionMessage: isComplete
        ? completedFromServer
          ? "You already solved this game."
          : "Congratulations! You solved the puzzle."
        : "",
      startNewGame,
      resetGame,
      selectCell,
      updateCellValue,
      applyNumberPadValue,
    }),
    [
      mode,
      config,
      board,
      initialBoard,
      fixedCells,
      invalidCells,
      selectedCell,
      elapsedSeconds,
      isComplete,
      readOnly,
      completedFromServer,
    ],
  );

  return (
    <SudokuContext.Provider value={value}>{children}</SudokuContext.Provider>
  );
}

export function useSudoku() {
  const context = useContext(SudokuContext);

  if (!context) {
    throw new Error("useSudoku must be used inside a SudokuProvider");
  }

  return context;
}
