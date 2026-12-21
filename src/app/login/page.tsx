
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import GoogleLogin from '../components/GoogleLogin';

const demoAccounts = [
  {
    role: 'User (buyer)',
    email: 'buyer@krishihaat.demo',
    password: 'Buyer@123',
    description: 'Nadia: orders in every status'
  },
  {
    role: 'Operator',
    email: 'operator1@krishihaat.demo',
    password: 'Operator@123',
    description: 'Karim: Barind Mango Growers, verified'
  },
  {
    role: 'Operator (unverified)',
    email: 'motin@krishihaat.demo',
    password: 'Operator@123',
    description: 'Motin: waiting for admin verification'
  },
  {
    role: 'Admin',
    email: 'admin@krishihaat.demo',
    password: 'Admin@123',
    description: 'Crops, verification, analytics'
  }
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const router = useRouter();

  // Select demo account
  const selectDemoAccount = (
    account: typeof demoAccounts[number]
  ) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  // Login function
  async function submit(e: React.FormEvent) {
    e.preventDefault();

    setBusy(true);
    setError('');

    try {
      const base =
        process.env.NEXT_PUBLIC_API_URL ||
        'http://localhost:5000/api';

      const response = await fetch(`${base}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Invalid email or password'
        );
      }

      // Save login information
      localStorage.setItem('kh_token', data.token);

      localStorage.setItem(
        'kh_user',
        JSON.stringify(data.user)
      );

      // Update Navbar
      window.dispatchEvent(
        new Event('kh-auth-change')
      );

      // Redirect according to role
      if (data.user.role === 'admin') {
        router.push('/dashboard/admin');
      } else if (data.user.role === 'operator') {
        router.push('/dashboard/operator');
      } else {
        router.push('/dashboard/user');
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Login failed'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">

      <div className="login-layout">

        {/* LOGIN FORM */}

        <section className="login-card">

          <h1>Login</h1>

          <p className="register-text">
            New here?{' '}
            <Link href="/register">
              Create an account
            </Link>
          </p>

          <form onSubmit={submit}>

            <label>Email</label>

            <input
              type="email"
              placeholder="you@example.com"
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

            {error && (
              <p className="error-message">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={busy}
            >
              {busy ? 'Logging in...' : 'Login'}
            </button>

          </form>

          <div className="or-divider">
            <span></span>
            or
            <span></span>
          </div>

          <GoogleLogin />

        </section>

        {/* DEMO ACCOUNTS */}

        <section className="demo-section">

          <h2>Demo accounts</h2>

          <p className="demo-subtitle">
            Click one to log in and test that role.
          </p>

          <div className="demo-list">

            {demoAccounts.map((account) => (

              <button
                type="button"
                key={account.email}
                className="demo-card"
                onClick={() => selectDemoAccount(account)}
              >

                <div className="demo-info">

                  <strong>
                    {account.role}
                  </strong>

                  <span>
                    {account.description}
                  </span>

                </div>

                <span className="select-text">
                  Select Account →
                </span>

              </button>

            ))}

          </div>

        </section>

      </div>

      <style jsx>{`

        .login-page {
          min-height: 75vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 55px 24px;
          background: #f5f6ed;
        }

        .login-layout {
          width: 100%;
          max-width: 1200px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          align-items: center;
        }

        .login-card {
          background: white;
          border: 1px solid #dedfd2;
          border-radius: 35px;
          padding: 45px;
        }

        .login-card h1 {
          font-family: Georgia, serif;
          font-size: 42px;
          margin: 0 0 8px;
          color: #1d3021;
        }

        .register-text {
          color: #687166;
          margin-bottom: 40px;
        }

        .register-text a {
          color: #245b35;
          font-weight: 700;
          text-decoration: none;
        }

        form {
          display: flex;
          flex-direction: column;
        }

        label {
          font-weight: 650;
          margin-bottom: 9px;
          color: #18251b;
        }

        input {
          width: 100%;
          box-sizing: border-box;
          padding: 15px;
          border: 1px solid #d9dcd2;
          border-radius: 14px;
          font-size: 15px;
          margin-bottom: 20px;
          outline: none;
          background: white;
          color: #202820;
        }

        input:focus {
          border-color: #e4a900;
        }

        .login-button {
          background: #e9ab0b;
          color: #18251b;
          border: none;
          border-radius: 30px;
          padding: 16px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 2px;
        }

        .login-button:hover {
          background: #d99d05;
        }

        .login-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .or-divider {
          display: flex;
          align-items: center;
          gap: 14px;
          color: #777;
          margin: 22px 0;
          justify-content: center;
        }

        .or-divider span {
          height: 1px;
          background: #ddd;
          flex: 1;
        }

        .error-message {
          color: #c62828;
          font-size: 14px;
          margin: 0 0 15px;
        }

        /* DEMO SECTION */

        .demo-section h2 {
          font-family: Georgia, serif;
          font-size: 34px;
          color: #1d3021;
          margin: 0 0 10px;
        }

        .demo-subtitle {
          color: #687166;
          margin-bottom: 26px;
        }

        .demo-list {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .demo-card {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          text-align: left;
          background: white;
          border: 1px solid #dedfd2;
          border-radius: 20px;
          padding: 20px 17px;
          cursor: pointer;
          transition: 0.2s;
          color: #202820;
        }

        .demo-card:hover {
          border-color: #dca900;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px #0000000c;
        }

        .demo-card:focus-visible {
          outline: 2px solid #dca900;
          outline-offset: 3px;
        }

        .demo-info {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .demo-info strong {
          font-size: 15px;
        }

        .demo-info span {
          color: #777;
          font-size: 13px;
        }

        .select-text {
          color: #24613a;
          font-size: 12px;
          font-weight: 650;
          white-space: nowrap;
        }

        @media (max-width: 800px) {

          .login-layout {
            grid-template-columns: 1fr;
            max-width: 550px;
          }

          .login-card {
            padding: 30px 22px;
          }

          .demo-section h2 {
            font-size: 30px;
          }

        }

        @media (max-width: 420px) {

          .demo-card {
            align-items: flex-start;
            flex-direction: column;
          }

        }

      `}</style>

    </main>
  );
}
