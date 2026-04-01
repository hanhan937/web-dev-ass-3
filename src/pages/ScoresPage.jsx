import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export default function ScoresPage() {
  const [scores, setScores] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/api/highscore")
      .then((data) => {
        if (active) {
          setScores(data);
        }
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(error.message);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <div className="page-title">
        <h1>High Scores</h1>
        <p>Leaderboard based on the number of puzzles completed.</p>
      </div>

      <div className="scores-wrap">
        <div className="card scores-card">
          <h2>Leaderboard</h2>
          <p>Ordered by wins (descending), then username.</p>
          {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

          <div className="table-wrap" aria-label="High score table">
            <table>
              <thead>
                <tr>
                  <th style={{ width: "90px" }}>Rank</th>
                  <th>Username</th>
                  <th style={{ width: "180px" }}>Completed</th>
                </tr>
              </thead>
              <tbody>
                {scores.length > 0 ? (
                  scores.map((score, index) => (
                    <tr key={score.username}>
                      <td className="rank">#{index + 1}</td>
                      <td>{score.username}</td>
                      <td className="completed">{score.wins}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3}>No completed games yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
