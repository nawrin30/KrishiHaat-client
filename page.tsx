
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const districts = [
  'Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola',
  'Bogura', 'Brahmanbaria', 'Chandpur', 'Chattogram',
  'Chuadanga', 'Cox’s Bazar', 'Cumilla', 'Dhaka',
  'Dinajpur', 'Faridpur', 'Feni', 'Gaibandha', 'Gazipur',
  'Gopalganj', 'Habiganj', 'Jamalpur', 'Jashore',
  'Jhalokati', 'Jhenaidah', 'Joypurhat', 'Khagrachhari',
  'Khulna', 'Kishoreganj', 'Kurigram', 'Kushtia',
  'Lakshmipur', 'Lalmonirhat', 'Madaripur', 'Magura',
  'Manikganj', 'Meherpur', 'Moulvibazar', 'Munshiganj',
  'Mymensingh', 'Naogaon', 'Narail', 'Narayanganj',
  'Narsingdi', 'Natore', 'Netrokona', 'Nilphamari',
  'Noakhali', 'Pabna', 'Panchagarh', 'Patuakhali',
  'Pirojpur', 'Rajbari', 'Rajshahi', 'Rangamati',
  'Rangpur', 'Satkhira', 'Shariatpur', 'Sherpur',
  'Sirajganj', 'Sunamganj', 'Sylhet', 'Tangail',
  'Thakurgaon'
];

export default function Register() {
  const [form, setForm] = useState<any>({ role: 'user' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const router = useRouter();

  const set = (key: string, value: string) => {
    setForm((previous: any) => ({
      ...previous,
      [key]: value
    }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    setBusy(true);
    setError('');

    try {
      const base =
        process.env.NEXT_PUBLIC_API_URL ||
        'http://localhost:5000/api';

      const response = await fetch(`${base}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Save authentication information
      localStorage.setItem('kh_token', data.token);
      localStorage.setItem(
        'kh_user',
        JSON.stringify(data.user)
      );

      // Notify Navbar about authentication change
      window.dispatchEvent(new Event('kh-auth-change'));

      // Redirect based on user role
      router.push(
        data.user.role === 'operator'
          ? '/dashboard/operator'
          : '/dashboard/user'
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Registration failed'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main
      className="container"
      style={{ padding: '50px 0', maxWidth: 620 }}
    >
      <div className="card" style={{ padding: 30 }}>
        <h1>Create your account</h1>

        <p className="muted">
          Join KrishiHaat as a buyer or farmer group.
        </p>

        <form
          onSubmit={submit}
          className="grid"
          style={{ gap: 12 }}
        >
          <input
            className="field"
            required
            placeholder="Full name"
            value={form.name || ''}
            onChange={(e) => set('name', e.target.value)}
          />

          <input
            className="field"
            required
            type="email"
            placeholder="Email"
            value={form.email || ''}
            onChange={(e) => set('email', e.target.value)}
          />

          <input
            className="field"
            required
            type="password"
            placeholder="Password (6+, uppercase & lowercase)"
            value={form.password || ''}
            onChange={(e) => set('password', e.target.value)}
          />

          <input
            className="field"
            required
            placeholder="Phone"
            value={form.phone || ''}
            onChange={(e) => set('phone', e.target.value)}
          />

          <select
            className="field"
            required
            value={form.district || ''}
            onChange={(e) => set('district', e.target.value)}
          >
            <option value="">Select district</option>

            {districts.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>

          <div style={{ display: 'grid', gap: 9, marginTop: 4 }}>
            <label style={{ fontWeight: 650, color: '#263b2b' }}>
              Account type
            </label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 10
              }}
            >
              <button
                type="button"
                aria-pressed={form.role === 'user'}
                onClick={() => set('role', 'user')}
                style={{
                  textAlign: 'left',
                  padding: '15px 14px',
                  borderRadius: 16,
                  border: form.role === 'user' ? '2px solid #285c32' : '1px solid #d9dfd1',
                  background: form.role === 'user' ? '#eef3e7' : '#fff',
                  color: '#203326',
                  cursor: 'pointer',
                  minHeight: 76
                }}
              >
                <strong style={{ display: 'block', marginBottom: 5 }}>I want to buy</strong>
                <span style={{ color: '#687568', fontSize: 13 }}>User (buyer)</span>
              </button>
              <button
                type="button"
                aria-pressed={form.role === 'operator'}
                onClick={() => set('role', 'operator')}
                style={{
                  textAlign: 'left',
                  padding: '15px 14px',
                  borderRadius: 16,
                  border: form.role === 'operator' ? '2px solid #285c32' : '1px solid #d9dfd1',
                  background: form.role === 'operator' ? '#eef3e7' : '#fff',
                  color: '#203326',
                  cursor: 'pointer',
                  minHeight: 76
                }}
              >
                <strong style={{ display: 'block', marginBottom: 5 }}>I sell my harvest</strong>
                <span style={{ color: '#687568', fontSize: 13 }}>Operator (farmer group)</span>
              </button>
            </div>
          </div>

          {form.role === 'operator' && (
            <input
              className="field"
              required
              placeholder="Farm / Group name"
              value={form.farmName || ''}
              onChange={(e) =>
                set('farmName', e.target.value)
              }
            />
          )}

          <input
            className="field"
            placeholder="Address (optional)"
            value={form.address || ''}
            onChange={(e) => set('address', e.target.value)}
          />

          {error && (
            <p role="alert" style={{ color: '#b42318' }}>
              {error}
            </p>
          )}

          <button className="btn" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18 }}>
          Already registered?{' '}
          <Link
            href="/login"
            style={{ color: '#176b45' }}
          >
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
