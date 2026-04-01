const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const SudokuGame = require("../models/SudokuGame");
const { requireLogin } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (_req, res) => {
  const users = await User.find({ wins: { $gt: 0 } })
    .sort({ wins: -1, username: 1 })
    .select("username wins")
    .lean();

  return res.json(
    users.map((user) => ({
      username: user.username,
      wins: user.wins,
    })),
  );
});

router.post("/", requireLogin, async (req, res) => {
  const gameId = String(req.body?.gameId || "");

  if (!mongoose.Types.ObjectId.isValid(gameId)) {
    return res.status(400).json({ error: "Invalid gameId" });
  }

  const game = await SudokuGame.findById(gameId);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  const user = await User.findOne({ username: req.username });
  if (!user) {
    return res.status(401).json({ error: "Invalid session." });
  }

  const alreadyWon = game.solvedBy.includes(req.username);
  if (!alreadyWon) {
    game.solvedBy.push(req.username);
    await game.save();

    user.wins += 1;
    user.completedGames.push(game._id);
    await user.save();
  }

  return res.json({
    gameId: game._id,
    username: req.username,
    wins: user.wins,
    alreadyWon,
  });
});

router.get("/:gameId", async (req, res) => {
  const { gameId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(gameId)) {
    return res.status(400).json({ error: "Invalid gameId" });
  }

  const game = await SudokuGame.findById(gameId).lean();
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  const winners = [...(game.solvedBy || [])].sort((a, b) => a.localeCompare(b));
  return res.json({
    gameId: game._id,
    gameName: game.name,
    winners,
    winCount: winners.length,
  });
});

module.exports = router;
