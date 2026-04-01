import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SudokuGame from "../components/sudoku/SudokuGame";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function GamePage() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, username } = useAuth();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessage("");

    apiRequest(`/api/sudoku/${gameId}`)
      .then((data) => {
        if (!active) {
          return;
        }
        setGame(data);
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setErrorMessage(error.message);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [gameId]);

  const mode = useMemo(() => {
    if (!game) {
      return "normal";
    }
    return game.difficulty === "EASY" ? "easy" : "normal";
  }, [game]);

  const canDelete = Boolean(isLoggedIn && game && username === game.createdBy);

  const handleDelete = async () => {
    const shouldDelete = window.confirm(
      "Delete this game? This will remove the game and roll back wins for users who completed it.",
    );
    if (!shouldDelete) {
      return;
    }

    try {
      setDeleting(true);
      setDeleteMessage("");
      await apiRequest(`/api/sudoku/${gameId}`, { method: "DELETE" });
      navigate("/games");
    } catch (error) {
      setDeleteMessage(error.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-title">
        <h1>Loading game...</h1>
      </div>
    );
  }

  if (errorMessage || !game) {
    return (
      <div className="page-title">
        <h1>Game Not Available</h1>
        <p>{errorMessage || "This game could not be loaded."}</p>
      </div>
    );
  }

  return (
    <>
      {canDelete ? (
        <div className="game-danger-row">
          <button
            type="button"
            className="btn game-delete-btn"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete Game"}
          </button>
        </div>
      ) : null}
      {deleteMessage ? <p className="form-error">{deleteMessage}</p> : null}

      <SudokuGame
        mode={mode}
        title={`${game.name}`}
        subtitle={`${game.difficulty} by ${game.createdBy}`}
        badgeLabel={game.difficulty}
        gameId={game.id}
        initialBoard={game.initialBoard}
        solution={game.solution}
        fixedCells={game.fixedCells}
        startCompleted={game.completedByCurrentUser}
        readOnly={!isLoggedIn}
        hideNewGameButton
      />
    </>
  );
}
