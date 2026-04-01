import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const formatDate = (isoDate) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(isoDate));

export default function GamesPage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [games, setGames] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [creatingDifficulty, setCreatingDifficulty] = useState("");

  const loadGames = async () => {
    try {
      const data = await apiRequest("/api/sudoku");
      setGames(data);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  useEffect(() => {
    loadGames();
  }, []);

  const createGame = async (difficulty) => {
    if (!isLoggedIn) {
      setErrorMessage("Please login first to create a game.");
      return;
    }

    try {
      setCreatingDifficulty(difficulty);
      const created = await apiRequest("/api/sudoku", {
        method: "POST",
        body: JSON.stringify({ difficulty }),
      });
      navigate(`/game/${created.id}`);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setCreatingDifficulty("");
    }
  };

  const hasGames = useMemo(() => games.length > 0, [games]);

  return (
    <>
      <div className="page-title">
        <h1>Select a Game</h1>
        <p>Choose an existing puzzle or create a new one.</p>
      </div>

      <div className="difficulty-tabs">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!isLoggedIn || creatingDifficulty === "NORMAL"}
          onClick={() => createGame("NORMAL")}
        >
          Create Normal Game
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={!isLoggedIn || creatingDifficulty === "EASY"}
          onClick={() => createGame("EASY")}
        >
          Create Easy Game
        </button>
      </div>
      {!isLoggedIn ? (
        <p className="auth-tip">Login required to create games. You can still open existing games.</p>
      ) : null}
      {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

      <div className="game-list">
        {hasGames ? (
          games.map((game) => (
            <Link key={game.id} to={`/game/${game.id}`} className="game-item">
              <div className="game-info">
                <h3>{game.name}</h3>
                <p>
                  by {game.createdBy} on {formatDate(game.createdAt)}
                </p>
              </div>
              <div className="game-meta">
                <span
                  className={`difficulty ${game.difficulty === "EASY" ? "easy" : "hard"}`}
                >
                  {game.difficulty}
                </span>
                <span className="btn btn-primary">Play</span>
              </div>
            </Link>
          ))
        ) : (
          <div className="card">
            <p>No games yet. Create the first one.</p>
          </div>
        )}
      </div>
    </>
  );
}
