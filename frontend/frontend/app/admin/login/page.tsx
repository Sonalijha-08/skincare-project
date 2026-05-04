"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import type { FormEvent } from "react";

const API_URL = "http://localhost:5000/api/auth";

export default function AdminLogin() {
  const router = useRouter();
  const { user: authUser, login, loading: authLoading } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [msg, setMsg]           = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Already logged in as admin → go straight to panel
  useEffect(() => {
    if (!authLoading && authUser?.role === "admin") {
      router.push("/adminpanel");
    }
  }, [authLoading, authUser, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMsg(null);

    try {
      const res  = await fetch(`${API_URL}/admin-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok) {
        login(data.token, data.user);
        router.push("/adminpanel");
      } else {
        setMsg(data.message || "Login failed");
      }
    } catch {
      setMsg("Server error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  /* ─── loading splash ─── */
  if (authLoading) {
    return (
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        minHeight: "100vh", background: "#060d18", color: "rgba(255,255,255,0.4)",
        fontSize: 13, letterSpacing: 2, textTransform: "uppercase", fontFamily: "DM Sans, sans-serif"
      }}>
        Verifying session…
      </div>
    );
  }

  const inputStyle = {
    width: "100%", padding: "14px 16px",
    background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
    color: "white", borderRadius: "8px", fontSize: "14px", outline: "none",
    transition: "all 0.3s", boxSizing: "border-box" as const,
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      minHeight: "100vh", background: "#060d18", padding: "40px",
      color: "white", fontFamily: "DM Sans, sans-serif"
    }}>
      <div style={{
        background: "rgba(12,22,38,0.97)", padding: "60px 50px",
        borderRadius: "18px", border: "1px solid rgba(232,164,160,0.15)",
        maxWidth: "420px", width: "100%",
        boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(232,164,160,0.05)"
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 48, height: 48, borderRadius: "50%",
            background: "rgba(232,164,160,0.12)", marginBottom: 16,
            border: "1px solid rgba(232,164,160,0.2)"
          }}>
            <span style={{ fontSize: 20 }}>🔐</span>
          </div>
          <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.25)", marginBottom: 12 }}>
            Admin Portal Only
          </div>
          <h1 style={{
            fontSize: "34px", fontWeight: "300", margin: 0,
            fontFamily: '"Cormorant Garamond", serif', color: "white"
          }}>
            Admin <em style={{ color: "#d4a574" }}>Login</em>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", marginTop: 10 }}>
            Restricted to authorised administrators
          </p>
        </div>

        {/* Error */}
        {msg && (
          <div style={{
            background: "rgba(201,123,123,0.15)", color: "#e8a4a0",
            padding: "12px 16px", borderRadius: "8px", marginBottom: "20px",
            borderLeft: "3px solid #c97b7b", fontSize: "13px"
          }}>
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: "20px" }}>
            <label style={{
              display: "block", fontSize: "11px", color: "rgba(255,255,255,0.45)",
              marginBottom: "7px", textTransform: "uppercase", letterSpacing: "1px"
            }}>Admin Email</label>
            <input
              type="email" required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              style={inputStyle}
              placeholder="admin@aalvora.com"
              onFocus={(e) => { e.target.style.borderColor = "#e8a4a0"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(255,255,255,0.12)"; }}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: "28px" }}>
            <label style={{
              display: "block", fontSize: "11px", color: "rgba(255,255,255,0.45)",
              marginBottom: "7px", textTransform: "uppercase", letterSpacing: "1px"
            }}>Password</label>
            <input
              type="password" required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              style={inputStyle}
              placeholder="Enter admin password"
              onFocus={(e) => { e.target.style.borderColor = "#e8a4a0"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(255,255,255,0.12)"; }}
            />
          </div>

          {/* Submit */}
          <button
            type="submit" disabled={isLoading}
            style={{
              width: "100%", padding: "15px",
              background: isLoading ? "rgba(232,164,160,0.4)" : "linear-gradient(135deg,#e8a4a0,#d4a574)",
              color: "#060d18", border: "none", borderRadius: "8px",
              fontSize: "12px", fontWeight: "700", textTransform: "uppercase",
              letterSpacing: "1.5px", cursor: isLoading ? "not-allowed" : "pointer",
              transition: "all 0.3s"
            }}
          >
            {isLoading ? "Authenticating…" : "Access Admin Panel"}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "28px 0 20px" }}>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", letterSpacing: 1 }}>NOT ADMIN?</span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
        </div>

        <div style={{ textAlign: "center" }}>
          <a
            href="/login"
            style={{ color: "rgba(255,255,255,0.5)", textDecoration: "none", fontSize: 13, transition: "color 0.3s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#d4a574"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.5)"; }}
          >
            ← Go to Customer Login
          </a>
        </div>
      </div>
    </div>
  );
}
