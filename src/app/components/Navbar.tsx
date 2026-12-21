
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    const syncUser = () => {
      try {
        setUser(JSON.parse(localStorage.getItem('kh_user') || 'null'));
      } catch {
        setUser(null);
      }
    };

    syncUser();

    window.addEventListener('storage', syncUser);
    window.addEventListener('kh-auth-change', syncUser);

    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('kh-auth-change', syncUser);
    };
  }, []);

  const dash =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'operator'
      ? '/dashboard/operator'
      : '/dashboard/user';

  const logout = () => {
    localStorage.removeItem('kh_token');
    localStorage.removeItem('kh_user');
    window.dispatchEvent(new Event('kh-auth-change'));
    router.push('/');
  };

  const item = (href: string, label: string) => (
    <Link
      href={href}
      onClick={() => setOpen(false)}
      style={{
        fontWeight: 650,
        color: path === href ? '#176b45' : 'inherit',
      }}
    >
      {label}
    </Link>
  );

  return (
    <header
      style={{
        background: '#fff',
        borderBottom: '1px solid #e7ece6',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <nav
        className="container"
        style={{
          minHeight: 76,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
        }}
      >
        <Link href="/" style={{ fontWeight: 900, fontSize: 23, color: '#176b45' }}>
          🌿 KrishiHaat
        </Link>

        <div
          style={{
            display: 'flex',
            gap: 22,
            alignItems: 'center',
            fontWeight: 600,
            fontSize: 14,
            flexWrap: 'wrap',
          }}
        >
          {item('/', 'Home')}
          {item('/batches', 'Harvests')}
          {item('/about', 'About')}
          {item('/assistant', 'AI Assistant')}

          {user ? (
            <>
              <Link className="btn secondary" href={dash}>
                Dashboard · {user.role}
              </Link>
              <button className="btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn secondary" href="/login">
                Login
              </Link>
              <Link className="btn" href="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
