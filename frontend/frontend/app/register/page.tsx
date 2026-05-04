"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import type { ChangeEvent, FocusEvent, FormEvent } from "react";

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [email,     setEmail]     = useState("");
  const [password,  setPassword]  = useState("");
  const [confirm,   setConfirm]   = useState("");
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [success,   setSuccess]   = useState("");

  const router = useRouter();
  const { login } = useAuth();
  const API = "http://localhost:5000/api";

  /* ─── shared input style ─── */
  const inputStyle = {
    width: "100%",
    padding: "14px 16px",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "white",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    transition: "all 0.3s",
    boxSizing: "border-box" as const,
    fontFamily: "DM Sans, sans-serif",
  };

  const labelStyle = {
    display: "block",
    fontSize: "11px",
    color: "rgba(255,255,255,0.45)",
    marginBottom: "7px",
    textTransform: "uppercase" as const,
    letterSpacing: "1px",
  };

  const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = "#d4a574";
    e.target.style.background  = "rgba(255,255,255,0.10)";
  };
  const handleBlur  = (e: FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = "rgba(255,255,255,0.12)";
    e.target.style.background  = "rgba(255,255,255,0.08)";
  };

  /* ─── submit ─── */
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const res  = await fetch(`${API}/auth/register`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ firstName, lastName, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registration failed. Please try again.");
        return;
      }

      login(data.token, data.user);
      setSuccess("Account created! Redirecting…");
      setTimeout(() => router.push("/"), 1200);
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      minHeight: "100vh", background: "#060d18", padding: "40px 20px",
      color: "white", fontFamily: "DM Sans, sans-serif",
    }}>
      <div style={{
        background: "rgba(12,22,38,0.97)",
        padding: "52px 48px",
        borderRadius: "18px",
        border: "1px solid rgba(255,255,255,0.08)",
        maxWidth: "460px",
        width: "100%",
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
      }}>

        {/* ── Header ── */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div style={{ fontSize: 12, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 14 }}>
            Customer Portal
          </div>
          <h1 style={{
            fontSize: "34px", fontWeight: "300", margin: 0,
            fontFamily: '"Cormorant Garamond", serif', color: "white",
          }}>
            Create <em style={{ color: "#d4a574" }}>Account</em>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", marginTop: 10 }}>
            Join Aalvora and start your skincare ritual
          </p>
        </div>

        {/* ── Error ── */}
        {error && (
          <div style={{
            background: "rgba(201,123,123,0.15)", color: "#e8a4a0",
            padding: "12px 16px", borderRadius: "8px", marginBottom: "20px",
            borderLeft: "3px solid #c97b7b", fontSize: "13px", lineHeight: 1.5,
          }}>
            {error}
          </div>
        )}

        {/* ── Success ── */}
        {success && (
          <div style={{
            background: "rgba(52,211,153,0.12)", color: "#34d399",
            padding: "12px 16px", borderRadius: "8px", marginBottom: "20px",
            borderLeft: "3px solid #34d399", fontSize: "13px",
          }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* First & Last name row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            <div>
              <label style={labelStyle}>First Name</label>
              <input
                type="text" required
                value={firstName}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)}
                style={inputStyle}
                placeholder="Priya"
                onFocus={handleFocus} onBlur={handleBlur}
              />
            </div>
            <div>
              <label style={labelStyle}>Last Name</label>
              <input
                type="text" required
                value={lastName}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)}
                style={inputStyle}
                placeholder="Sharma"
                onFocus={handleFocus} onBlur={handleBlur}
              />
            </div>
          </div>

          {/* Email */}
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle}>Email Address</label>
            <input
              type="email" required
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              style={inputStyle}
              placeholder="your@email.com"
              onFocus={handleFocus} onBlur={handleBlur}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password" required
              value={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              style={inputStyle}
              placeholder="Min. 6 characters"
              onFocus={handleFocus} onBlur={handleBlur}
            />
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: 30 }}>
            <label style={labelStyle}>Confirm Password</label>
            <input
              type="password" required
              value={confirm}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setConfirm(e.target.value)}
              style={{
                ...inputStyle,
                borderColor: confirm && confirm !== password
                  ? "rgba(201,123,123,0.6)"
                  : "rgba(255,255,255,0.12)",
              }}
              placeholder="Re-enter password"
              onFocus={handleFocus} onBlur={handleBlur}
            />
            {confirm && confirm !== password && (
              <div style={{ fontSize: 11, color: "#e8a4a0", marginTop: 5, paddingLeft: 2 }}>
                Passwords don't match
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%", padding: "15px",
              background: loading ? "rgba(212,165,116,0.45)" : "#d4a574",
              color: "#060d18", border: "none", borderRadius: "8px",
              fontSize: "12px", fontWeight: "700", textTransform: "uppercase",
              letterSpacing: "1.5px",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.3s",
            }}
          >
            {loading ? "Creating Account…" : "Create Account"}
          </button>
        </form>

        {/* ── Divider ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0 20px" }}>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", letterSpacing: 1 }}>ALREADY A MEMBER?</span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
        </div>

        {/* Sign in link */}
        <div style={{ textAlign: "center" }}>
          <a
            href="/login"
            style={{ color: "rgba(255,255,255,0.55)", textDecoration: "none", fontSize: 13, transition: "color 0.3s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#d4a574"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.55)"; }}
          >
            Sign in to your account →
          </a>
        </div>

        {/* Privacy note */}
        <div style={{ textAlign: "center", marginTop: 20, fontSize: 11, color: "rgba(255,255,255,0.2)", lineHeight: 1.6 }}>
          By creating an account you agree to our<br />
          <span style={{ color: "rgba(212,165,116,0.6)" }}>Privacy Policy</span> &amp; <span style={{ color: "rgba(212,165,116,0.6)" }}>Terms of Service</span>
        </div>
      </div>
    </div>
  );
}
