const express = require("express");
const mongoose = require("mongoose");
const SudokuGame = require("../models/SudokuGame");
const User = require("../models/User");
const { requireLogin, getUsernameFromCookie } = require("../middleware/auth");
const { createSudokuGame } = require("../utils/sudoku");
const { createGameName } = require("../utils/gameNames");

const router = express.Router();

const formatPublicGame = (game) => ({
  id: game._id,
  name: game.name,
  difficulty: game.difficulty,
  createdBy: game.createdBy,
  createdAt: game.createdAt,
});

const ensureObjectId = (gameId) => mongoose.Types.ObjectId.isValid(gameId);

const generateUniqueGameName = async () => {
  for (let tryCount = 0; tryCount < 12; tryCount += 1) {
    const candidate = createGameName();
    const exists = await SudokuGame.findOne({ name: candidate }).lean();
    if (!exists) {
      return candidate;
    }
  }

  return `${createGameName()} ${Date.now()}`;
};

router.get("/", async (_req, res) => {
  const games = await SudokuGame.find({})
    .sort({ createdAt: -1 })
    .select("name difficulty createdBy createdAt")
    .lean();

  return res.json(games.map(formatPublicGame));
});

router.post("/", requireLogin, async (req, res) => {
  const difficulty = String(req.body?.difficulty || "").toUpperCase();
  if (!["EASY", "NORMAL"].includes(difficulty)) {
    return res.status(400).json({ error: "difficulty must be EASY or NORMAL." });
  }

  const generated = createSudokuGame(difficulty);
  const name = await generateUniqueGameName();
  const game = await SudokuGame.create({
    name,
    difficulty: generated.difficulty,
    size: generated.size,
    initialBoard: generated.initialBoard,
    fixedCells: generated.fixedCells,
    solution: generated.solution,
    createdBy: req.username,
    solvedBy: [],
  });

  return res.status(201).json({
    id: game._id,
    name: game.name,
    difficulty: game.difficulty,
  });
});

router.get("/:gameId", async (req, res) => {
  const { gameId } = req.params;
  if (!ensureObjectId(gameId)) {
    return res.status(400).json({ error: "Invalid gameId" });
  }

  const game = await SudokuGame.findById(gameId).lean();
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  const username = getUsernameFromCookie(req);
  const completedByCurrentUser =
    !!username && Array.isArray(game.solvedBy) && game.solvedBy.includes(username);

  return res.json({
    id: game._id,
    name: game.name,
    difficulty: game.difficulty,
    size: game.size,
    createdBy: game.createdBy,
    createdAt: game.createdAt,
    initialBoard: game.initialBoard,
    fixedCells: game.fixedCells,
    solution: game.solution,
    completedByCurrentUser,
  });
});

router.put("/:gameId", requireLogin, async (req, res) => {
  const { gameId } = req.params;
  if (!ensureObjectId(gameId)) {
    return res.status(400).json({ error: "Invalid gameId" });
  }

  const game = await SudokuGame.findById(gameId);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  if (game.createdBy !== req.username) {
    return res
      .status(403)
      .json({ error: "Only the creator can update this game." });
  }

  const nextName = String(req.body?.name || "").trim();
  if (nextName) {
    game.name = nextName;
  }

  if (req.body?.difficulty && ["EASY", "NORMAL"].includes(req.body.difficulty)) {
    game.difficulty = req.body.difficulty;
  }

  await game.save();

  return res.json({
    id: game._id,
    name: game.name,
    difficulty: game.difficulty,
  });
});

router.delete("/:gameId", requireLogin, async (req, res) => {
  const { gameId } = req.params;
  if (!ensureObjectId(gameId)) {
    return res.status(400).json({ error: "Invalid gameId" });
  }

  const game = await SudokuGame.findById(gameId);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  if (game.createdBy !== req.username) {
    return res
      .status(403)
      .json({ error: "Only the creator can delete this game." });
  }

  if (Array.isArray(game.solvedBy) && game.solvedBy.length > 0) {
    await User.updateMany(
      { username: { $in: game.solvedBy }, wins: { $gt: 0 } },
      { $inc: { wins: -1 }, $pull: { completedGames: game._id } },
    );
  }

  await game.deleteOne();
  return res.json({ ok: true });
});

module.exports = router;
