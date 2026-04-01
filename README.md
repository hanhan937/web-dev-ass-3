# Sudoku Master (CS5610 Project 3)

Full-stack Sudoku web app built with React + Express + MongoDB.

## Team
- Hanhan Guo
- Yiwen Hu

## Links
- Deployed app: [https://hanhan-guo-project3.onrender.com/](https://hanhan-guo-project3.onrender.com/)
- GitHub repo: [https://github.com/hanhan937/web-dev-ass-3](https://github.com/hanhan937/web-dev-ass-3)

## Tech Stack
- Frontend: React, React Router, Vite
- Backend: Express, cookie-parser, CORS
- Database: MongoDB + Mongoose
- Security: HttpOnly auth cookie, password hashing with bcryptjs

## Rubric Alignment

### Core Functionality and Pages
- Home page (`/`) with title and links to Play + Rules
- Selection page (`/games`) with:
  - Create Normal Game
  - Create Easy Game
  - Existing game list (name, difficulty, creator, created date)
- Game page (`/game/:gameId`) with backend-loaded board state
- Rules page (`/rules`) with gameplay rules + credits/contact links
- High score page (`/scores`) sorted by wins desc, then username asc, excludes 0 wins
- Login page (`/login`) with disabled submit when blank
- Register page (`/register`) with disabled submit when blank and password check
- Logged-out users can view all pages/games but cannot interact with board inputs
- Navbar shows Home + auth actions (login/register or username + logout)

### REST APIs Implemented
User APIs:
- `GET /api/user/isLoggedIn`
- `POST /api/user/login`
- `POST /api/user/register`
- `POST /api/logout`

Sudoku APIs:
- `GET /api/sudoku`
- `POST /api/sudoku`
- `GET /api/sudoku/:gameId`
- `PUT /api/sudoku/:gameId`
- `DELETE /api/sudoku/:gameId`

Highscore APIs:
- `GET /api/highscore`
- `POST /api/highscore`
- `GET /api/highscore/:gameId`

### MongoDB and Security
- Mongo collections:
  - `users`
  - `sudokugames`
- Passwords are stored as bcrypt hash (not plaintext)
- Login state is stored in HttpOnly cookie

### Bonus Implemented
- **Delete Game (5 pts)**:
  - If logged-in user is the creator, `Delete Game` button is shown on `/game/:gameId`
  - Deleting a game calls `DELETE /api/sudoku/:gameId`
  - Backend rolls back wins for users who completed that game

## Local Development

### 1) Frontend install
```bash
npm install
```

### 2) Backend install
```bash
cd server
npm install
```

### 3) Start MongoDB (Docker)
```bash
docker run -d --name sudoku-mongo -p 27017:27017 -v sudoku-mongo-data:/data/db mongo:7
```

### 4) Configure backend env
Create `server/.env`:
```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/sudoku_ass3
CLIENT_ORIGIN=http://localhost:5173
COOKIE_NAME=sudoku_user
```

### 5) Run backend
```bash
cd server
npm run dev
```

### 6) Run frontend
```bash
cd ..
npm run dev
```

## Deploy on Render

This repo uses a split deployment:
- **`sudoku-api`**: Node web service (Express backend)
- **`sudoku-web`**: Static site (Vite frontend)

### 1) Prepare MongoDB for production
Render does not provide managed MongoDB. Create a MongoDB database (commonly MongoDB Atlas) and copy its connection string for `MONGODB_URI`.

### 2) Deploy from Blueprint
1. In Render, click **New +** -> **Blueprint**.
2. Connect this GitHub repo.
3. Render will detect `render.yaml` and create:
   - `sudoku-api` web service
   - `sudoku-web` static site

### 3) Set required env vars in Render
For **`sudoku-api`**:
- `MONGODB_URI` = your production MongoDB connection string
- `CLIENT_ORIGIN` = your frontend URL, e.g. `https://sudoku-web.onrender.com`
- `COOKIE_SECURE` = `true`
- `COOKIE_SAME_SITE` = `none` (required when frontend/backend are on different domains)

For **`sudoku-web`**:
- `VITE_API_BASE_URL` = your backend URL, e.g. `https://sudoku-api.onrender.com`

### 4) Redeploy after env updates
After setting env vars, trigger redeploy for both services so frontend and backend pick up the new values.

### 5) Verify
- Open frontend URL and ensure pages load.
- Register/login to confirm auth cookie works over HTTPS.
- Create/load/delete a game to verify backend + DB connectivity.

## Project Writeup

### Challenges
- **Migrating from front-end only to full-stack without breaking game flow:**  
  Project 2 logic needed to be connected to persisted data (`/api/sudoku`, `/api/highscore`) while still keeping UI components reusable.
- **Keeping auth secure but simple for the assignment scope:**  
  We implemented cookie-based auth using HttpOnly cookies and password hashing with bcrypt (`server/routes/userRoutes.js`, `server/middleware/auth.js`), and then wired session checks in the React context (`src/context/AuthContext.jsx`).
- **Coordinating game state + scoring consistency:**  
  We had to ensure "solved game" state, leaderboard wins, and per-game winners stay consistent when users finish games (`server/routes/highscoreRoutes.js`).
- **Handling read-only behavior for logged-out users:**  
  The app allows browsing games/pages without login, but interaction is restricted at gameplay level (`src/pages/GamePage.jsx` passes `readOnly={!isLoggedIn}`).

### If Given More Time
- Add stricter Sudoku generation/validation guarantees (e.g., stronger uniqueness verification for all generated boards).
- Add richer player features: profile page, played/solved history, and per-user statistics dashboard.
- Extend leaderboard functionality: filter by difficulty, fastest completion time, and weekly/monthly ranking views.
- Improve UX polish with better loading/skeleton states, inline API error recovery, and more accessibility refinements.

### Assumptions
- Assignment usage is mainly local dev + course demo deployment (Render + external MongoDB), not high-scale production traffic.
- Login/session is maintained by server-side cookie checks (no JWT required for this assignment scope).
- Difficulty options are limited to `EASY` and `NORMAL` (`server/routes/sudokuRoutes.js`).
- Game names are generated from a random name utility with collision fallback (`server/utils/gameNames.js`, `server/routes/sudokuRoutes.js`).
- Local development assumes MongoDB availability (local instance or Docker as documented above).

### Time Spent
Approximately **30-35 hours** total, including:
- front-end carryover/refactor from Project 2,
- backend API implementation,
- MongoDB modeling/integration,
- auth + session flow integration,
- testing and deployment setup.

### Bonus Points Completed
- **Delete Game (5 pts)** — completed.
  - **Frontend visibility/control:** delete button shown only to logged-in game creator in `src/pages/GamePage.jsx`.
  - **Backend authorization:** only creator can delete in `server/routes/sudokuRoutes.js` (`DELETE /api/sudoku/:gameId`).
  - **Required behavior detail:** when a game is deleted, wins are rolled back for users who solved it (`User.updateMany` decrement + completed game cleanup in `server/routes/sudokuRoutes.js`).

## External Resources / Attribution
- Course lectures and starter template guidance
- npm docs for Express/Mongoose/bcrypt/cookie-parser usage


