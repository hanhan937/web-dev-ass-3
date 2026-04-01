const createRange = (length) => Array.from({ length }, (_, index) => index);

const shuffleArray = (items) => {
  const nextItems = [...items];
  for (let index = nextItems.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [nextItems[index], nextItems[swapIndex]] = [
      nextItems[swapIndex],
      nextItems[index],
    ];
  }
  return nextItems;
};

const reorderIndicesByGroups = (size, groupSize) => {
  const groups = createRange(size / groupSize).map((groupIndex) =>
    createRange(groupSize).map((offset) => groupIndex * groupSize + offset),
  );
  return shuffleArray(groups).flatMap((group) => shuffleArray(group));
};

const remapBoardValues = (board, size) => {
  const digits = shuffleArray(createRange(size).map((value) => value + 1));
  const digitMap = new Map(digits.map((digit, index) => [index + 1, digit]));
  return board.map((row) => row.map((cell) => digitMap.get(cell)));
};

const reorderBoard = (board, rowOrder, columnOrder) =>
  rowOrder.map((rowIndex) =>
    columnOrder.map((columnIndex) => board[rowIndex][columnIndex]),
  );

const createSolvedBoard = ({ size, rowGroupSize, columnGroupSize }) => {
  const baseBoard = createRange(size).map((rowIndex) =>
    createRange(size).map(
      (columnIndex) =>
        ((rowIndex * columnGroupSize +
          Math.floor(rowIndex / rowGroupSize) +
          columnIndex) %
          size) +
        1,
    ),
  );

  const rowOrder = reorderIndicesByGroups(size, rowGroupSize);
  const columnOrder = reorderIndicesByGroups(size, columnGroupSize);
  return remapBoardValues(reorderBoard(baseBoard, rowOrder, columnOrder), size);
};

const createEmptyBoard = (size, fillValue = "") =>
  createRange(size).map(() => createRange(size).map(() => fillValue));

const createPuzzleFromSolution = (solution, prefilledCount) => {
  const size = solution.length;
  const totalCells = size * size;
  const puzzle = createEmptyBoard(size, "");
  const fixedCells = createEmptyBoard(size, false);
  const keptIndices = new Set(
    shuffleArray(createRange(totalCells)).slice(0, prefilledCount),
  );

  createRange(totalCells).forEach((flatIndex) => {
    const rowIndex = Math.floor(flatIndex / size);
    const columnIndex = flatIndex % size;

    if (!keptIndices.has(flatIndex)) {
      return;
    }

    puzzle[rowIndex][columnIndex] = String(solution[rowIndex][columnIndex]);
    fixedCells[rowIndex][columnIndex] = true;
  });

  return { puzzle, fixedCells };
};

const MODE_CONFIGS = {
  EASY: {
    key: "easy",
    size: 6,
    rowGroupSize: 2,
    columnGroupSize: 3,
    prefilledCount: 18,
  },
  NORMAL: {
    key: "normal",
    size: 9,
    rowGroupSize: 3,
    columnGroupSize: 3,
    prefilledCount: 30,
  },
};

const createSudokuGame = (difficulty) => {
  const normalizedDifficulty = String(difficulty || "").toUpperCase();
  const config = MODE_CONFIGS[normalizedDifficulty];

  if (!config) {
    throw new Error("Difficulty must be EASY or NORMAL");
  }

  const solutionBoard = createSolvedBoard(config).map((row) =>
    row.map((value) => String(value)),
  );
  const { puzzle, fixedCells } = createPuzzleFromSolution(
    solutionBoard,
    config.prefilledCount,
  );

  return {
    difficulty: normalizedDifficulty,
    size: config.size,
    mode: config.key,
    initialBoard: puzzle,
    solution: solutionBoard,
    fixedCells,
  };
};

module.exports = {
  createSudokuGame,
};
