export default function RulesPage() {
  return (
    <>
      <div className="page-title">
        <h1>Rules</h1>
        <p>Every row, column, and sub-grid must contain 1-X exactly once.</p>
      </div>

      <div className="rules-wrap">
        <div className="card rules-card">
          <div className="rules-grid">
            <section>
              <h2>How Sudoku Works</h2>
              <p>
                Sudoku is a logic puzzle. In this app, X is the board size (6
                or 9). Fill the board so each row, each column, and each
                sub-grid contains the numbers 1-X exactly one time.
              </p>
              <ol>
                <li>Each row must contain 1-X with no repeats.</li>
                <li>Each column must contain 1-X with no repeats.</li>
                <li>Each sub-grid must contain 1-X with no repeats.</li>
                <li>Given numbers are fixed and cannot be edited.</li>
              </ol>
            </section>

            <section>
              <h2>Play Notes</h2>
              <ul>
                <li>Use Game Select to create Easy or Normal games.</li>
                <li>
                  Logged-out users can view all pages and games, but cannot edit
                  boards.
                </li>
                <li>Completing a game updates your win total on High Scores.</li>
                <li>Reset is available on game pages for retrying current board.</li>
              </ul>
            </section>
          </div>

          <hr className="section-divider" />

          <section>
            <h2>Credits</h2>
            <p>
              Created for CS5610 Project 3 by Hanhan Guo and Yiwen Hu.
            </p>
            <div className="credit-list">
              <a href="mailto:hanhanguo@example.com">hanhanguo@example.com</a>
              <a
                href="https://github.com/hanhan937"
                target="_blank"
                rel="noreferrer"
              >
                GitHub (Hanhan)
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
              >
                Team Links
              </a>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
