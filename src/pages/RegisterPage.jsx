import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit =
    username.trim() &&
    password &&
    verifyPassword &&
    password === verifyPassword &&
    !loading;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");
      await register({ username: username.trim(), password });
      navigate("/games");
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-title">
        <h1>Register</h1>
        <p>Create a new account to track your progress.</p>
      </div>

      <div className="auth-container">
        <div className="card auth-card">
          <div className="auth-header">
            <div className="logo-icon" aria-hidden="true">
              🧩
            </div>
            <h2>Sign Up</h2>
            <p>Create your Sudoku Master account</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="register-username">Username</label>
              <input
                type="text"
                id="register-username"
                placeholder="Choose a username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-password">Password</label>
              <input
                type="password"
                id="register-password"
                placeholder="Create a password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="verify-password">Verify Password</label>
              <input
                type="password"
                id="verify-password"
                placeholder="Re-enter your password"
                value={verifyPassword}
                onChange={(event) => setVerifyPassword(event.target.value)}
              />
            </div>

            {verifyPassword && password !== verifyPassword ? (
              <p className="form-error">Passwords do not match.</p>
            ) : null}
            {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

            <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>

          <div className="auth-divider">or</div>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
