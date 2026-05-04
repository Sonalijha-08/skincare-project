"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import type { ChangeEvent, FocusEvent, MouseEvent, FormEvent } from 'react';

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const router = useRouter();
  const { login } = useAuth();

  const API = 'http://localhost:5000/api';

  /* ─── input style ─── */
  const inputStyle = {
    width: '100%',
    padding: '14px 16px',
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.12)',
    color: 'white',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.3s',
    boxSizing: 'border-box' as const,
  };

  /* ─── submit ─── */
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // If backend says admin must use admin portal, show a helpful link
        if (res.status === 403) {
          setError('Admin accounts must use the Admin Login portal.');
        } else {
          setError(data.message || 'Login failed');
        }
        return;
      }

      // Successful user login — always go to the store
      login(data.token, data.user);
      router.push('/');
    } catch {
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.name === 'email')    setEmail(e.target.value);
    if (e.target.name === 'password') setPassword(e.target.value);
  };
  const handleFocus = (e: FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = '#d4a574'; };
  const handleBlur  = (e: FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = 'rgba(255,255,255,0.12)'; };
  const handleLinkHover = (on: boolean) => (e: MouseEvent<HTMLAnchorElement>) => {
    (e.currentTarget as HTMLElement).style.color = on ? '#d4a574' : 'rgba(255,255,255,0.6)';
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: '#060d18', padding: '40px',
      color: 'white', fontFamily: 'DM Sans, sans-serif'
    }}>
      <div style={{
        background: 'rgba(12,22,38,0.97)', padding: '60px 50px',
        borderRadius: '18px', border: '1px solid rgba(255,255,255,0.08)',
        maxWidth: '420px', width: '100%', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: 12, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 14 }}>
            Customer Portal
          </div>
          <h1 style={{
            fontSize: '36px', fontWeight: '300', marginBottom: '10px',
            fontFamily: '"Cormorant Garamond", serif', color: 'white', margin: 0
          }}>
            Welcome <em style={{ color: '#d4a574' }}>Back</em>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', marginTop: 10 }}>
            Sign in to your Aalvora account
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div style={{
            background: 'rgba(201,123,123,0.15)', color: '#e8a4a0',
            padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
            borderLeft: '3px solid #c97b7b', fontSize: '13px', lineHeight: '1.5'
          }}>
            {error}
            {error.includes('Admin') && (
              <div style={{ marginTop: 6 }}>
                <a
                  href="/admin/login"
                  style={{ color: '#d4a574', textDecoration: 'underline', fontSize: 12 }}
                >
                  Go to Admin Login →
                </a>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.45)',
              marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '1px'
            }}>Email</label>
            <input
              name="email" type="email" required
              value={email} onChange={handleInputChange}
              style={inputStyle} placeholder="your@email.com"
              onFocus={handleFocus} onBlur={handleBlur}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '28px' }}>
            <label style={{
              display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.45)',
              marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '1px'
            }}>Password</label>
            <input
              name="password" type="password" required
              value={password} onChange={handleInputChange}
              style={inputStyle} placeholder="Enter password"
              onFocus={handleFocus} onBlur={handleBlur}
            />
          </div>

          {/* Submit */}
          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', padding: '15px',
              background: loading ? 'rgba(212,165,116,0.5)' : '#d4a574',
              color: '#060d18', border: 'none', borderRadius: '8px',
              fontSize: '12px', fontWeight: '600', textTransform: 'uppercase',
              letterSpacing: '1.5px', cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s'
            }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0 20px' }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', letterSpacing: 1 }}>OR</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
        </div>

        {/* Links */}
        <div style={{ textAlign: 'center' }}>
          <a
            href="/register"
            style={{ color: 'rgba(255,255,255,0.55)', textDecoration: 'none', fontSize: 13, transition: 'color 0.3s' }}
            onMouseEnter={handleLinkHover(true)}
            onMouseLeave={handleLinkHover(false)}
          >
            New here? Create Account →
          </a>
        </div>

        {/* Admin portal separator */}
        <div style={{
          marginTop: 28, padding: '16px 18px',
          background: 'rgba(232,164,160,0.06)',
          border: '1px solid rgba(232,164,160,0.12)',
          borderRadius: 10, textAlign: 'center'
        }}>
          <div style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', marginBottom: 8 }}>
            Staff Access
          </div>
          <a
            href="/admin/login"
            style={{
              color: '#e8a4a0', textDecoration: 'none', fontSize: 12,
              fontWeight: 500, letterSpacing: 0.5, transition: 'color 0.3s'
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#d4a574'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#e8a4a0'; }}
          >
            Admin Login Portal →
          </a>
        </div>
      </div>
    </div>
  );
}
