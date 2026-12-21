
'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';

type User = {
  name: string;
  email: string;
  role: 'user' | 'operator' | 'admin';
  isVerified?: boolean;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  image?: string;
};

type Row = Record<string, any>;

const money = (n: number) =>
  `৳${Number(n || 0).toLocaleString('en-BD')}`;

export default function DashboardPage() {
  const params = useParams<{ segments: string[] }>();
  const router = useRouter();

  const path = (params.segments || []).join('/');

  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<Row[] | Row | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState<Row>({});
  const [crops, setCrops] = useState<Row[]>([]);
  const [loadingCrops, setLoadingCrops] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('kh_user');

      if (!raw) {
        router.replace('/login');
        return;
      }

      const u = JSON.parse(raw) as User;
      setUser(u);

      api<User>('/auth/me')
        .then((x) => {
          setUser(x);
          localStorage.setItem('kh_user', JSON.stringify(x));
        })
        .catch(() => {});
    } catch {
      router.replace('/login');
    }
  }, [router]);

  const home =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'operator'
        ? '/dashboard/operator'
        : '/dashboard/user';

  const endpoint = useMemo(() => {
    if (path === 'user') return '/orders/stats';
    if (path === 'user/orders') return '/orders/my';
    if (path === 'user/payments') return '/payments/my';

    if (path === 'operator/my-batches') return '/batches/mine/operator';

    if (path === 'admin/crops') return '/crops';
    if (path === 'admin/users') return '/admin/users';
    if (path === 'admin/batches') return '/admin/batches';
    if (path === 'admin/transactions') return '/admin/payments';

    if (path === 'operator') return '/operator/stats';
    if (path === 'admin') return '/admin/stats';

    return '';
  }, [path]);

  useEffect(() => {
    if (!user || !endpoint) return;

    api<any>(endpoint)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [user, endpoint]);

  // Load active crops for operator batch form
  useEffect(() => {
    if (!user || path !== 'operator/add-batch') return;

    setLoadingCrops(true);
    setError('');

    api<Row[]>('/crops')
      .then((items) => {
        const activeCrops = Array.isArray(items)
          ? items.filter((crop) => crop.isActive === true)
          : [];

        setCrops(activeCrops);
      })
      .catch((err) => {
        setError(err.message || 'Could not load crops.');
      })
      .finally(() => {
        setLoadingCrops(false);
      });
  }, [path, user]);

  const title =
    path === 'profile'
      ? 'My Profile'
      : path
          .split('/')
          .pop()
          ?.replaceAll('-', ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Dashboard';

  const links =
    user?.role === 'admin'
      ? [
          ['Overview', '/dashboard/admin'],
          ['Crops', '/dashboard/admin/crops'],
          ['Users', '/dashboard/admin/users'],
          ['All Batches', '/dashboard/admin/batches'],
          ['Transactions', '/dashboard/admin/transactions'],
        ]
      : user?.role === 'operator'
        ? [
            ['Overview', '/dashboard/operator'],
            ['Add Batch', '/dashboard/operator/add-batch'],
            ['My Batches', '/dashboard/operator/my-batches'],
          ]
        : [
            ['Overview', '/dashboard/user'],
            ['My Orders', '/dashboard/user/orders'],
            ['Payment History', '/dashboard/user/payments'],
          ];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    try {
      if (path === 'profile') {
        const updated = await api<User>('/auth/me', {
          method: 'PATCH',
          body: JSON.stringify(form),
        });

        setUser(updated);
        localStorage.setItem('kh_user', JSON.stringify(updated));
        setNotice('Profile updated successfully.');
      } else if (path === 'admin/crops') {
        await api('/crops', {
          method: 'POST',
          body: JSON.stringify(form),
        });

        setNotice('Crop added.');
        setForm({});
        setData(await api<Row[]>('/crops'));
      } else if (path === 'operator/add-batch') {
        if (!form.cropId) {
          setError('Please select a crop.');
          return;
        }

        await api('/batches', {
          method: 'POST',
          body: JSON.stringify(form),
        });

        setNotice('Harvest batch created.');
        router.push('/dashboard/operator/my-batches');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Request failed'
      );
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <main className="container" style={{ padding: 60 }}>
        Loading dashboard…
      </main>
    );
  }

  // Profile page
  if (path === 'profile') {
    return (
      <main
        className="container"
        style={{ padding: '45px 0', maxWidth: 850 }}
      >
        <h1>My Profile</h1>

        <form
          className="card grid"
          style={{ padding: 26 }}
          onSubmit={submit}
        >
          {[
            'name',
            'image',
            'phone',
            'district',
            'address',
            ...(user.role === 'operator' ? ['farmName'] : []),
          ].map((k) => (
            <label
              key={k}
              style={{
                display: 'grid',
                gap: 6,
                textTransform: 'capitalize',
              }}
            >
              {k}

              <input
                className="field"
                defaultValue={(user as any)[k] || ''}
                onChange={(e) =>
                  setForm((v) => ({
                    ...v,
                    [k]: e.target.value,
                  }))
                }
              />
            </label>
          ))}

          <p className="muted">
            Email: {user.email} · Role: {user.role} (read-only)
          </p>

          <button className="btn" disabled={busy}>
            Save Profile
          </button>

          {notice && <p>{notice}</p>}
          {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
        </form>
      </main>
    );
  }

  // Operator Add Batch page
  if (path === 'operator/add-batch') {
    return (
      <main
        className="container"
        style={{ padding: '45px 0', maxWidth: 850 }}
      >
        <h1>Add Harvest Batch</h1>

        {error && (
          <p role="alert" style={{ color: '#b42318' }}>
            {error}
          </p>
        )}

        {!user.isVerified ? (
          <p className="card" style={{ padding: 20 }}>
            Your account is waiting for admin verification.
            You can create batches after you are verified.
          </p>
        ) : (
          <form
            className="card grid"
            style={{ padding: 26 }}
            onSubmit={submit}
          >
            <label>
              Select Crop

              <select
                className="field"
                required
                value={form.cropId || ''}
                disabled={loadingCrops || crops.length === 0}
                onChange={(e) =>
                  setForm((v) => ({
                    ...v,
                    cropId: e.target.value,
                  }))
                }
              >
                <option value="">
                  {loadingCrops
                    ? 'Loading crops...'
                    : '-- Select a crop --'}
                </option>

                {crops.map((crop) => (
                  <option key={crop._id} value={crop._id}>
                    {crop.name}
                  </option>
                ))}
              </select>
            </label>

            {!loadingCrops && crops.length === 0 && (
              <p className="muted">
                No active crops found. Ask admin to add or activate crops.
              </p>
            )}

            {[
              ['title', 'Title'],
              ['description', 'Description'],
              ['image', 'Image URL'],
              ['district', 'District'],
              ['harvestDate', 'Harvest Date'],
              ['totalKg', 'Total kg'],
              ['pricePerKg', 'Price per kg'],
              ['minOrderKg', 'Minimum order kg'],
              ['deliveryCharge', 'Delivery charge'],
            ].map(([k, l]) => (
              <label key={k}>
                {l}

                <input
                  className="field"
                  required={k !== 'deliveryCharge'}
                  value={form[k] || ''}
                  type={
                    k === 'harvestDate'
                      ? 'date'
                      : [
                          'totalKg',
                          'pricePerKg',
                          'minOrderKg',
                          'deliveryCharge',
                        ].includes(k)
                        ? 'number'
                        : 'text'
                  }
                  min={
                    [
                      'totalKg',
                      'pricePerKg',
                      'minOrderKg',
                      'deliveryCharge',
                    ].includes(k)
                      ? '0'
                      : undefined
                  }
                  onChange={(e) =>
                    setForm((v) => ({
                      ...v,
                      [k]: e.target.value,
                    }))
                  }
                />
              </label>
            ))}

            <button
              className="btn"
              disabled={busy || loadingCrops || crops.length === 0}
            >
              {busy ? 'Creating...' : 'Create Batch'}
            </button>
          </form>
        )}
      </main>
    );
  }

  // Main Dashboard
  return (
    <main
      className="container"
      style={{ padding: '38px 0 70px' }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '240px minmax(0,1fr)',
          gap: 24,
        }}
      >
        <aside
          className="card"
          style={{
            padding: 20,
            height: 'fit-content',
          }}
        >
          <h2 style={{ fontSize: 22 }}>KrishiHaat</h2>

          <p className="muted">
            {user.name}
            <br />
            {user.role}
          </p>

          {links.map(([label, url]) => (
            <Link
              key={url}
              href={url}
              className="btn secondary"
              style={{
                display: 'flex',
                margin: '8px 0',
                justifyContent: 'flex-start',
              }}
            >
              {label}
            </Link>
          ))}

          <Link
            href="/dashboard/profile"
            className="btn secondary"
            style={{
              display: 'flex',
              marginTop: 8,
            }}
          >
            Profile
          </Link>

          <Link
            href="/"
            className="btn secondary"
            style={{
              display: 'flex',
              marginTop: 8,
            }}
          >
            Back to Home
          </Link>

          <button
            className="btn"
            style={{
              width: '100%',
              marginTop: 8,
            }}
            onClick={() => {
              localStorage.removeItem('kh_token');
              localStorage.removeItem('kh_user');
              window.dispatchEvent(new Event('kh-auth-change'));
              router.push('/login');
            }}
          >
            Logout
          </button>
        </aside>

        <section>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <p className="muted">DASHBOARD</p>
              <h1 style={{ textTransform: 'capitalize' }}>
                {title}
              </h1>
            </div>

            <div style={{ textAlign: 'right' }}>
              <strong
                style={{
                  display: 'block',
                  fontSize: 16,
                  color: '#1d3021',
                }}
              >
                Welcome, {user.name || 'User'}
              </strong>

              <span
                className="muted"
                style={{ fontSize: 13 }}
              >
                {user.email} · {user.role}
              </span>
            </div>
          </div>

          {user.role === 'operator' && !user.isVerified && (
            <p className="card" style={{ padding: 18 }}>
              Your account is waiting for admin verification.
              You can create batches after you are verified.
            </p>
          )}

          {error && (
            <p role="alert" style={{ color: '#b42318' }}>
              {error}
            </p>
          )}

          {notice && <p>{notice}</p>}

          {path === 'user' && (
            <Stats
              data={data as Row}
              fields={[
                'totalOrders',
                'activeOrders',
                'totalKgPurchased',
                'totalSpent',
              ]}
            />
          )}

          {path === 'operator' && (
            <Stats
              data={data as Row}
              fields={[
                'totalBatches',
                'openBatches',
                'totalKgSold',
                'revenue',
              ]}
            />
          )}

          {path === 'admin' && (
            <Stats
              data={data as Row}
              fields={['users', 'batches', 'revenue']}
            />
          )}

          {path === 'admin/crops' && (
            <form
              className="card grid"
              style={{
                padding: 18,
                gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
                marginTop: 18,
              }}
              onSubmit={submit}
            >
              <input
                className="field"
                placeholder="Crop name"
                required
                value={form.name || ''}
                onChange={(e) =>
                  setForm((v) => ({
                    ...v,
                    name: e.target.value,
                  }))
                }
              />

              <select
                className="field"
                value={form.category || 'Fruit'}
                onChange={(e) =>
                  setForm((v) => ({
                    ...v,
                    category: e.target.value,
                  }))
                }
              >
                {[
                  'Fruit',
                  'Vegetable',
                  'Rice & Grain',
                  'Fish',
                  'Honey & Dairy',
                  'Spice',
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>

              <input
                className="field"
                placeholder="Season"
                value={form.season || ''}
                onChange={(e) =>
                  setForm((v) => ({
                    ...v,
                    season: e.target.value,
                  }))
                }
              />

              <input
                className="field"
                placeholder="Image URL"
                value={form.image || ''}
                onChange={(e) =>
                  setForm((v) => ({
                    ...v,
                    image: e.target.value,
                  }))
                }
              />

              <button className="btn" disabled={busy}>
                Add Crop
              </button>
            </form>
          )}

          {Array.isArray(data) && (
            <DataTable
              rows={data}
              path={path}
              onAction={async (id, verified) => {
                try {
                  await api(`/admin/users/${id}/verify`, {
                    method: 'PATCH',
                    body: JSON.stringify({
                      isVerified: verified,
                    }),
                  });

                  setData(await api<Row[]>('/admin/users'));
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            />
          )}

          {!endpoint && (
            <div className="card" style={{ padding: 25 }}>
              <h2>Welcome to your dashboard</h2>
              <p className="muted">
                Choose a section from the sidebar to manage your
                KrishiHaat account.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Stats({
  data,
  fields,
}: {
  data?: Row;
  fields: string[];
}) {
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
        margin: '20px 0',
      }}
    >
      {fields.map((k) => (
        <article
          className="card"
          style={{ padding: 20 }}
          key={k}
        >
          <p
            className="muted"
            style={{ textTransform: 'capitalize' }}
          >
            {k.replace(/([A-Z])/g, ' $1')}
          </p>

          <h2>
            {k.toLowerCase().includes('revenue')
              ? money(data?.[k])
              : Number(data?.[k] || 0).toLocaleString()}
          </h2>
        </article>
      ))}
    </div>
  );
}

function DataTable({
  rows,
  path,
  onAction,
}: {
  rows: Row[];
  path: string;
  onAction: (id: string, v: boolean) => void;
}) {
  if (!rows.length) {
    return (
      <div className="card" style={{ padding: 25 }}>
        No records found yet.
      </div>
    );
  }

  const keys =
    path === 'admin/users'
      ? ['name', 'email', 'role', 'district', 'isVerified']
      : path.includes('transactions')
        ? [
            'tranId',
            'buyerEmail',
            'operatorEmail',
            'cropName',
            'amount',
            'cardType',
            'status',
          ]
        : path.includes('batches')
          ? [
              'title',
              'cropName',
              'district',
              'harvestDate',
              'totalKg',
              'availableKg',
              'status',
            ]
          : path.includes('payments')
            ? [
                'cropName',
                'amount',
                'tranId',
                'cardType',
                'status',
                'createdAt',
              ]
            : path.includes('crops')
              ? ['name', 'category', 'season', 'isActive']
              : [
                  'batchTitle',
                  'farmName',
                  'quantityKg',
                  'totalAmount',
                  'status',
                  'paymentStatus',
                  'harvestDate',
                ];

  return (
    <div
      className="card"
      style={{
        overflowX: 'auto',
        marginTop: 20,
      }}
    >
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: 14,
        }}
      >
        <thead>
          <tr>
            {keys.map((k) => (
              <th
                key={k}
                style={{
                  textAlign: 'left',
                  padding: 14,
                  background: '#edf4ed',
                  textTransform: 'capitalize',
                }}
              >
                {k.replace(/([A-Z])/g, ' $1')}
              </th>
            ))}

            {(path === 'admin/users' ||
              path === 'operator/my-batches') && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {rows.map((r, i) => (
            <tr key={r._id || i}>
              {keys.map((k) => (
                <td
                  key={k}
                  style={{
                    padding: 14,
                    borderTop: '1px solid #e8eee8',
                  }}
                >
                  {typeof r[k] === 'boolean'
                    ? String(r[k])
                    : k === 'status' && r[k] === 'DEMO_VALID'
                      ? 'SUCCESS (DEMO)'
                      : k.toLowerCase().includes('amount')
                        ? money(r[k])
                        : String(r[k] ?? '—')}
                </td>
              ))}

              {path === 'admin/users' && (
                <td style={{ padding: 14 }}>
                  {r.role === 'operator' && (
                    <button
                      className="btn"
                      onClick={() => onAction(r._id, !r.isVerified)}
                    >
                      {r.isVerified ? 'Unverify' : 'Verify'}
                    </button>
                  )}
                </td>
              )}

              {path === 'operator/my-batches' && (
                <td style={{ padding: 14 }}>
                  {r.status === 'open' && (
                    <button
                      className="btn"
                      onClick={async () => {
                        try {
                          await api(`/batches/${r._id}/status`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                              status: 'dispatched',
                            }),
                          });

                          location.reload();
                        } catch {}
                      }}
                    >
                      Mark Dispatched
                    </button>
                  )}

                  {r.status === 'dispatched' && (
                    <button
                      className="btn"
                      onClick={async () => {
                        try {
                          await api(`/batches/${r._id}/status`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                              status: 'delivered',
                            }),
                          });

                          location.reload();
                        } catch {}
                      }}
                    >
                      Mark Delivered
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
