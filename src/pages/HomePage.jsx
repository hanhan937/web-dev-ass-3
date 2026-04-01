import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <section className="hero">
      <h1 className="hero-title">Sudoku Master</h1>
      <p className="hero-subtitle">
        Welcome. Read the rules or jump into a game.
      </p>

      <div className="hero-grid">
        {["5", "3", "7", "6", "9", "1", "4", "8", "2"].map((value) => (
          <div key={value} className="hero-cell">
            {value}
          </div>
        ))}
      </div>

      <div className="cta-buttons">
        <Link to="/games" className="btn btn-primary">
          Play Game
        </Link>
        <Link to="/rules" className="btn btn-secondary">
          View Rules
        </Link>
      </div>
    </section>
  );
}
