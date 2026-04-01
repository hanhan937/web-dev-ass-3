const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      minlength: 3,
      maxlength: 30,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    wins: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedGames: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "SudokuGame",
      },
    ],
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

module.exports = User;
