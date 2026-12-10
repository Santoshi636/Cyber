
import React, { useState } from "react";
import "./Login.css";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Analyst");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    // Demo login only. Add backend authentication later.
    onLogin(role);
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">🛡️</div>

        <h1>CyberSentinel AI</h1>
        <p className="login-subtitle">
          AI-Powered Cybersecurity Platform
        </p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label>Select Your Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Analyst">Security Analyst</option>
            <option value="Admin">Administrator</option>
          </select>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-button">
            Secure Login →
          </button>
        </form>

        <p className="login-footer">
          🔒 Secure Access | CyberSentinel AI
        </p>

      </div>
    </div>
  );
}

export default Login;
