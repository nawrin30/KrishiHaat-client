
'use client';

import { useState } from 'react';
import Script from 'next/script';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme: string;
              size: string;
              width: number;
              text: string;
              shape: string;
            }
          ) => void;
        };
      };
    };
  }
}

export default function GoogleLogin() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const initializeGoogle = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

    if (!clientId || !window.google) {
      setError('Google Login configuration not found.');
      return;
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          setLoading(true);
          setError('');

          const API =
            process.env.NEXT_PUBLIC_API_URL ||
            'http://localhost:5000/api';

          const res = await fetch(`${API}/auth/google`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              credential: response.credential
            })
          });

          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.message || 'Google login failed');
          }

          localStorage.setItem('kh_token', data.token);
          localStorage.setItem('kh_user', JSON.stringify(data.user));

          window.location.assign('/');
        } catch (err) {
          setError(
            err instanceof Error ? err.message : 'Google login failed'
          );
        } finally {
          setLoading(false);
        }
      }
    });

    const button = document.getElementById('google-signin-button');

    if (button) {
      button.innerHTML = '';

      window.google.accounts.id.renderButton(button, {
        theme: 'outline',
        size: 'large',
        width: 320,
        text: 'continue_with',
        shape: 'rectangular'
      });
    }
  };

  return (
    <div style={{ marginTop: 20 }}>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={initializeGoogle}
      />

      <div id="google-signin-button"></div>

      {loading && <p>Signing in with Google...</p>}

      {error && (
        <p style={{ color: 'red', marginTop: 12 }}>
          {error}
        </p>
      )}
    </div>
  );
}
