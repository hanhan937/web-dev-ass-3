const mongoose = require("mongoose");

const sudokuGameSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    difficulty: {
      type: String,
      required: true,
      enum: ["EASY", "NORMAL"],
    },
    size: {
      type: Number,
      required: true,
      enum: [6, 9],
    },
    initialBoard: {
      type: [[String]],
      required: true,
    },
    solution: {
      type: [[String]],
      required: true,
    },
    fixedCells: {
      type: [[Boolean]],
      required: true,
    },
    createdBy: {
      type: String,
      required: true,
      trim: true,
    },
    solvedBy: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  },
);

const SudokuGame = mongoose.model("SudokuGame", sudokuGameSchema);

module.exports = SudokuGame;
