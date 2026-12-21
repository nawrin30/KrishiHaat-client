
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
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

const money = (value: number) =>
  `৳${Number(value || 0).toLocaleString('en-BD')}`;

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100';

const buttonClass =
  'rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50';

const secondaryButton =
  'rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50';

function getArray(result: any): Row[] {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.batches)) return result.batches;
  if (Array.isArray(result?.orders)) return result.orders;
  if (Array.isArray(result?.payments)) return result.payments;
  if (Array.isArray(result?.users)) return result.users;
  if (Array.isArray(result?.crops)) return result.crops;
  return [];
}

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string | number;
  description?: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
      {description && (
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      )}
    </div>
  );
}

function Status({ value }: { value?: string }) {
  const status = String(value || 'unknown').toLowerCase();
  const green = ['open', 'delivered', 'paid', 'valid', 'demo_valid', 'confirmed'];
  const red = ['cancelled', 'failed', 'rejected'];
  const yellow = ['pending', 'unpaid', 'refund_pending', 'dispatched'];

  const color = green.includes(status)
    ? 'bg-green-100 text-green-800'
    : red.includes(status)
      ? 'bg-red-100 text-red-800'
      : yellow.includes(status)
        ? 'bg-yellow-100 text-yellow-800'
        : 'bg-gray-100 text-gray-700';

  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${color}`}>
      {status.replaceAll('_', ' ')}
    </span>
  );
}

export default function DashboardPage() {
  const params = useParams<{ segments: string[] }>();
  const router = useRouter();

  const path = Array.isArray(params?.segments)
    ? params.segments.join('/')
    : '';

  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<any>(null);
  const [crops, setCrops] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const [form, setForm] = useState<Row>({});
  const [editingBatch, setEditingBatch] = useState<Row | null>(null);
  const [selectedOrders, setSelectedOrders] = useState<Row[] | null>(null);

  const isProfile = path === 'profile';
  const isAddBatch = path === 'operator/add-batch';
  const isUser = user?.role === 'user';
  const isOperator = user?.role === 'operator';
  const isAdmin = user?.role === 'admin';

  const loadData = useCallback(async (role: string, currentPath: string) => {
    let endpoint = '';

    if (role === 'user') {
      if (currentPath === 'user') endpoint = '/orders/stats';
      else if (currentPath === 'user/orders') endpoint = '/orders/my';
      else if (currentPath === 'user/payments') endpoint = '/payments/my';
    }

    if (role === 'operator') {
      if (currentPath === 'operator') endpoint = '/operator/stats';
      else if (currentPath === 'operator/my-batches') {
        endpoint = '/batches/mine/operator';
      }
    }

    if (role === 'admin') {
      if (currentPath === 'admin') endpoint = '/admin/stats';
      else if (currentPath === 'admin/crops') endpoint = '/crops';
      else if (currentPath === 'admin/users') endpoint = '/admin/users';
      else if (currentPath === 'admin/batches') endpoint = '/admin/batches';
      else if (currentPath === 'admin/transactions') endpoint = '/admin/payments';
    }

    if (!endpoint) {
      setData(null);
      return;
    }

    const result = await api<any>(endpoint);
    setData(result);
  }, []);

  const refresh = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      await loadData(user.role, path);
    } catch (err: any) {
      setError(err?.message || 'Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [user, path, loadData]);

  useEffect(() => {
    const stored = localStorage.getItem('kh_user');

    if (!stored) {
      router.replace('/login');
      return;
    }

    try {
      const parsed = JSON.parse(stored) as User;
      setUser(parsed);
    } catch {
      localStorage.removeItem('kh_user');
      router.replace('/login');
    }
  }, [router]);

  useEffect(() => {
    if (!user) return;

    const correctPath =
      user.role === 'user'
        ? ['user', 'user/orders', 'user/payments', 'profile']
        : user.role === 'operator'
          ? ['operator', 'operator/add-batch', 'operator/my-batches', 'profile']
          : ['admin', 'admin/crops', 'admin/users', 'admin/batches', 'admin/transactions', 'profile'];

    if (!correctPath.includes(path)) {
      router.replace(`/dashboard/${user.role}`);
      return;
    }

    if (isProfile || isAddBatch) {
      setLoading(false);
      return;
    }

    refresh();
  }, [user, path, router, refresh, isProfile, isAddBatch]);

  useEffect(() => {
    if (!user || user.role !== 'operator' || !isAddBatch) return;

    api<any>('/crops')
      .then((result) => {
        setCrops(getArray(result).filter((crop) => crop.isActive !== false));
      })
      .catch((err: any) => setError(err?.message || 'Could not load crops.'));
  }, [user, isAddBatch]);

  const logout = () => {
    localStorage.removeItem('kh_token');
    localStorage.removeItem('kh_user');
    window.dispatchEvent(new Event('kh-auth-change'));
    router.replace('/login');
  };

  const updateField = (key: string, value: any) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const submitProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    try {
      const updated = await api<any>('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(form),
      });

      const updatedUser = updated?.user || updated?.data || updated;

      const nextUser = {
        ...user,
        ...updatedUser,
        role: user?.role,
      } as User;

      setUser(nextUser);
      localStorage.setItem('kh_user', JSON.stringify(nextUser));
      setNotice('Profile updated successfully.');
    } catch (err: any) {
      setError(err?.message || 'Profile update failed.');
    } finally {
      setBusy(false);
    }
  };

  const submitBatch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    try {
      const payload = {
        ...form,
        totalKg: Number(form.totalKg),
        pricePerKg: Number(form.pricePerKg),
        minOrderKg: Number(form.minOrderKg || 1),
        deliveryCharge: Number(form.deliveryCharge || 0),
      };

      await api('/batches', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setNotice('Batch created successfully.');
      setForm({});
      router.push('/dashboard/operator/my-batches');
    } catch (err: any) {
      setError(err?.message || 'Could not create batch.');
    } finally {
      setBusy(false);
    }
  };

  const saveBatchEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingBatch?._id) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await api(`/batches/${editingBatch._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...form,
          pricePerKg: Number(form.pricePerKg),
          minOrderKg: Number(form.minOrderKg),
          deliveryCharge: Number(form.deliveryCharge || 0),
        }),
      });

      setEditingBatch(null);
      setForm({});
      setNotice('Batch updated successfully.');
      await refresh();
    } catch (err: any) {
      setError(err?.message || 'Could not update batch.');
    } finally {
      setBusy(false);
    }
  };

  const deleteBatch = async (batch: Row) => {
    if (!batch?._id) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${batch.title}"?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await api(`/batches/${batch._id}`, { method: 'DELETE' });
      setNotice('Batch deleted successfully.');
      await refresh();
    } catch (err: any) {
      setError(err?.message || 'Could not delete batch.');
    } finally {
      setBusy(false);
    }
  };

  const changeBatchStatus = async (batch: Row, status: string) => {
    if (!batch?._id) return;

    const confirmed = window.confirm(`Change batch status to ${status}?`);
    if (!confirmed) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await api(`/batches/${batch._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });

      setNotice(`Batch status changed to ${status}.`);
      await refresh();
    } catch (err: any) {
      setError(err?.message || 'Could not change batch status.');
    } finally {
      setBusy(false);
    }
  };

  const viewBatchOrders = async (batch: Row) => {
    if (!batch?._id) return;

    setBusy(true);
    setError('');

    try {
      const result = await api<any>(`/batches/${batch._id}/orders`);
      setSelectedOrders(getArray(result));
    } catch (err: any) {
      setError(err?.message || 'Could not load batch orders.');
    } finally {
      setBusy(false);
    }
  };

  const verifyUser = async (item: Row) => {
    if (!item?._id) return;

    setBusy(true);
    setError('');

    try {
      await api(`/admin/users/${item._id}/verify`, { method: 'PATCH' });
      setNotice('User verification updated.');
      await refresh();
    } catch (err: any) {
      setError(err?.message || 'Could not verify user.');
    } finally {
      setBusy(false);
    }
  };

  const rows = useMemo(() => getArray(data), [data]);

  const filteredRows = useMemo(() => {
    return rows.filter((item) => {
      const text = [
        item.title,
        item.batchTitle,
        item.cropName,
        item.farmName,
        item.name,
        item.email,
        item.tranId,
        item.status,
        item.paymentStatus,
        item.district,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());

      const status = String(
        item.status || item.paymentStatus || ''
      ).toLowerCase();

      const matchesFilter =
        filter === 'all' ||
        status === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [rows, search, filter]);

  const navItems =
    user?.role === 'operator'
      ? [
          { label: 'Overview', href: '/dashboard/operator' },
          { label: 'Add Batch', href: '/dashboard/operator/add-batch' },
          { label: 'My Batches', href: '/dashboard/operator/my-batches' },
        ]
      : user?.role === 'user'
        ? [
            { label: 'Overview', href: '/dashboard/user' },
            { label: 'My Orders', href: '/dashboard/user/orders' },
            { label: 'Payment History', href: '/dashboard/user/payments' },
          ]
        : [
            { label: 'Overview', href: '/dashboard/admin' },
            { label: 'Crops', href: '/dashboard/admin/crops' },
            { label: 'Users', href: '/dashboard/admin/users' },
            { label: 'All Batches', href: '/dashboard/admin/batches' },
            { label: 'Transactions', href: '/dashboard/admin/transactions' },
          ];

  if (!user || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  const pageTitle = isProfile
    ? 'My Profile'
    : isAddBatch
      ? 'Add New Batch'
      : path.split('/').pop()?.replaceAll('-', ' ') || 'Overview';

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <aside className="w-full border-b border-gray-200 bg-white p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <Link href="/" className="text-2xl font-bold text-green-700">
          KrishiHaat
        </Link>

        <div className="mt-6 rounded-xl bg-green-50 p-3">
          <p className="font-semibold text-gray-900">{user.name}</p>
          <p className="mt-1 break-all text-xs text-gray-500">{user.email}</p>
          <div className="mt-2 flex items-center gap-2">
            <Status value={user.role} />
            {isOperator && (
              <Status value={user.isVerified ? 'verified' : 'pending'} />
            )}
          </div>
        </div>

        <nav className="mt-6 flex gap-2 overflow-x-auto md:flex-col">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                path === item.href.replace('/dashboard/', '')
                  ? 'bg-green-700 text-white'
                  : 'text-gray-700 hover:bg-green-50 hover:text-green-800'
              }`}
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/dashboard/profile"
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
              isProfile
                ? 'bg-green-700 text-white'
                : 'text-gray-700 hover:bg-green-50'
            }`}
          >
            My Profile
          </Link>

          <Link
            href="/"
            className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Back to Website
          </Link>

          <button
            onClick={logout}
            className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Logout
          </button>
        </nav>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold capitalize text-gray-900">
                {pageTitle}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Welcome back, {user.name}.
              </p>
            </div>

            {!isProfile && !isAddBatch && (
              <button onClick={refresh} className={secondaryButton}>
                Refresh
              </button>
            )}
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
              <button
                onClick={() => setError('')}
                className="ml-3 font-bold"
              >
                ×
              </button>
            </div>
          )}

          {notice && (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              {notice}
              <button
                onClick={() => setNotice('')}
                className="ml-3 font-bold"
              >
                ×
              </button>
            </div>
          )}

          {isProfile && (
            <form
              onSubmit={submitProfile}
              className="max-w-2xl space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-gray-900">
                Update Personal Information
              </h2>

              {[
                ['name', 'Full Name'],
                ['phone', 'Phone Number'],
                ['district', 'District'],
                ['address', 'Address'],
                ...(isOperator ? [['farmName', 'Farm Name']] : []),
                ['image', 'Profile Image URL'],
              ].map(([key, label]) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">
                    {label}
                  </span>
                  <input
                    className={inputClass}
                    value={form[key] ?? (user as any)[key] ?? ''}
                    onChange={(event) => updateField(key, event.target.value)}
                    placeholder={label}
                  />
                </label>
              ))}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  className={`${inputClass} bg-gray-100`}
                  value={user.email}
                  disabled
                />
              </div>

              <button className={buttonClass} disabled={busy}>
                {busy ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          )}

          {isAddBatch && (
            <form
              onSubmit={submitBatch}
              className="max-w-3xl space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-gray-900">
                Batch Information
              </h2>

              <label className="block">
                <span className="mb-1 block text-sm font-medium text-gray-700">
                  Select Crop
                </span>
                <select
                  required
                  className={inputClass}
                  value={form.cropId || ''}
                  onChange={(event) => updateField('cropId', event.target.value)}
                >
                  <option value="">Choose a crop</option>
                  {crops.map((crop) => (
                    <option key={crop._id} value={crop._id}>
                      {crop.name}
                    </option>
                  ))}
                </select>
              </label>

              {[
                ['title', 'Batch Title', 'text'],
                ['description', 'Description', 'text'],
                ['image', 'Image URL', 'url'],
                ['district', 'District', 'text'],
                ['harvestDate', 'Harvest Date', 'date'],
                ['totalKg', 'Total Quantity (KG)', 'number'],
                ['pricePerKg', 'Price per KG (৳)', 'number'],
                ['minOrderKg', 'Minimum Order (KG)', 'number'],
                ['deliveryCharge', 'Delivery Charge (৳)', 'number'],
              ].map(([key, label, type]) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">
                    {label}
                  </span>
                  <input
                    required={key !== 'image' && key !== 'deliveryCharge'}
                    type={type}
                    min={type === 'number' ? '0' : undefined}
                    className={inputClass}
                    value={form[key] ?? ''}
                    onChange={(event) =>
                      updateField(
                        key,
                        type === 'number' ? event.target.value : event.target.value
                      )
                    }
                    placeholder={label}
                  />
                </label>
              ))}

              <button className={buttonClass} disabled={busy}>
                {busy ? 'Creating...' : 'Create Batch'}
              </button>
            </form>
          )}

          {!isProfile && !isAddBatch && isUser && path === 'user' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Total Orders" value={data?.totalOrders ?? 0} />
                <StatCard title="Active Orders" value={data?.activeOrders ?? 0} />
                <StatCard
                  title="Total KG Purchased"
                  value={`${Number(data?.totalKgPurchased || 0).toLocaleString()} KG`}
                />
                <StatCard
                  title="Total Spent"
                  value={money(data?.totalSpent || 0)}
                />
              </div>

              <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Quick Actions
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/dashboard/user/orders" className={buttonClass}>
                    View My Orders
                  </Link>
                  <Link href="/dashboard/user/payments" className={secondaryButton}>
                    Payment History
                  </Link>
                </div>
              </div>
            </>
          )}

          {!isProfile && !isAddBatch && isOperator && path === 'operator' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Total Batches" value={data?.totalBatches ?? 0} />
                <StatCard title="Open Batches" value={data?.openBatches ?? 0} />
                <StatCard
                  title="Total KG Sold"
                  value={`${Number(data?.totalKgSold || 0).toLocaleString()} KG`}
                />
                <StatCard
                  title="Total Revenue"
                  value={money(data?.revenue || 0)}
                  description="Successful payments recorded"
                />
              </div>

              <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Manage Your Farm
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/dashboard/operator/add-batch" className={buttonClass}>
                    + Add New Batch
                  </Link>
                  <Link
                    href="/dashboard/operator/my-batches"
                    className={secondaryButton}
                  >
                    Manage My Batches
                  </Link>
                </div>
              </div>
            </>
          )}

          {!isProfile && !isAddBatch && isOperator && path === 'operator/my-batches' && (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-gray-500">
                  Manage, edit, delete and view orders for your batches.
                </p>
                <Link href="/dashboard/operator/add-batch" className={buttonClass}>
                  + Add Batch
                </Link>
              </div>

              <div className="mb-4 flex flex-wrap gap-3">
                <input
                  className={`${inputClass} max-w-sm`}
                  placeholder="Search batches..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <select
                  className={`${inputClass} max-w-xs`}
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="open">Open</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                {filteredRows.map((batch) => (
                  <div
                    key={batch._id}
                    className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {batch.title || batch.cropName}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {batch.cropName} · {batch.district}
                        </p>
                      </div>
                      <Status value={batch.status} />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-500">Total Quantity</p>
                        <p className="font-semibold text-gray-900">
                          {batch.totalKg} KG
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Available</p>
                        <p className="font-semibold text-gray-900">
                          {batch.availableKg} KG
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Price / KG</p>
                        <p className="font-semibold text-gray-900">
                          {money(batch.pricePerKg)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Harvest Date</p>
                        <p className="font-semibold text-gray-900">
                          {batch.harvestDate
                            ? new Date(batch.harvestDate).toLocaleDateString()
                            : '—'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        className={secondaryButton}
                        onClick={() => viewBatchOrders(batch)}
                        disabled={busy}
                      >
                        View Orders
                      </button>

                      {batch.status === 'open' && (
                        <>
                          <button
                            className={secondaryButton}
                            onClick={() => {
                              setEditingBatch(batch);
                              setForm({
                                title: batch.title || '',
                                description: batch.description || '',
                                image: batch.image || '',
                                district: batch.district || '',
                                harvestDate: batch.harvestDate
                                  ? String(batch.harvestDate).slice(0, 10)
                                  : '',
                                pricePerKg: batch.pricePerKg ?? '',
                                minOrderKg: batch.minOrderKg ?? 1,
                                deliveryCharge: batch.deliveryCharge ?? 0,
                              });
                            }}
                          >
                            Edit
                          </button>

                          <button
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                            onClick={() => deleteBatch(batch)}
                            disabled={busy}
                          >
                            Delete
                          </button>

                          <button
                            className={buttonClass}
                            onClick={() => changeBatchStatus(batch, 'dispatched')}
                            disabled={busy}
                          >
                            Mark Dispatched
                          </button>

                          <button
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                            onClick={() => changeBatchStatus(batch, 'cancelled')}
                            disabled={busy}
                          >
                            Cancel Batch
                          </button>
                        </>
                      )}

                      {batch.status === 'dispatched' && (
                        <button
                          className={buttonClass}
                          onClick={() => changeBatchStatus(batch, 'delivered')}
                          disabled={busy}
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {filteredRows.length === 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-500">
                  No batches found.
                </div>
              )}
            </>
          )}

          {!isProfile && !isAddBatch && isUser && path === 'user/orders' && (
            <>
              <div className="mb-4 flex flex-wrap gap-3">
                <input
                  className={`${inputClass} max-w-sm`}
                  placeholder="Search orders..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <select
                  className={`${inputClass} max-w-xs`}
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-4">Product / Batch</th>
                      <th className="p-4">Quantity</th>
                      <th className="p-4">Total Amount</th>
                      <th className="p-4">Order Status</th>
                      <th className="p-4">Payment</th>
                      <th className="p-4">Harvest Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((order) => (
                      <tr key={order._id} className="border-t border-gray-100">
                        <td className="p-4">
                          <p className="font-medium text-gray-900">
                            {order.batchTitle || order.cropName || 'Order'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.farmName || order.operatorEmail || ''}
                          </p>
                        </td>
                        <td className="p-4">{order.quantityKg} KG</td>
                        <td className="p-4 font-medium">
                          {money(order.totalAmount)}
                        </td>
                        <td className="p-4"><Status value={order.status} /></td>
                        <td className="p-4">
                          <Status value={order.paymentStatus} />
                        </td>
                        <td className="p-4">
                          {order.harvestDate
                            ? new Date(order.harvestDate).toLocaleDateString()
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredRows.length === 0 && (
                <p className="mt-6 text-center text-gray-500">
                  No orders found.
                </p>
              )}
            </>
          )}

          {!isProfile && !isAddBatch && isUser && path === 'user/payments' && (
            <>
              <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                  title="Total Payments"
                  value={rows.length}
                  description="Payment records"
                />
                <StatCard
                  title="Successful Payments"
                  value={rows.filter((p) =>
                    ['VALID', 'DEMO_VALID'].includes(p.status)
                  ).length}
                />
                <StatCard
                  title="Successful Amount"
                  value={money(
                    rows
                      .filter((p) =>
                        ['VALID', 'DEMO_VALID'].includes(p.status)
                      )
                      .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                  )}
                />
              </div>

              <div className="mb-4 flex flex-wrap gap-3">
                <input
                  className={`${inputClass} max-w-sm`}
                  placeholder="Search payment or transaction..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <select
                  className={`${inputClass} max-w-xs`}
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  <option value="all">All Payments</option>
                  <option value="valid">Valid</option>
                  <option value="demo_valid">Demo Valid</option>
                  <option value="failed">Failed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-4">Transaction ID</th>
                      <th className="p-4">Crop</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Method</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((payment) => (
                      <tr key={payment._id} className="border-t border-gray-100">
                        <td className="p-4 font-medium">
                          {payment.tranId || '—'}
                        </td>
                        <td className="p-4">{payment.cropName || '—'}</td>
                        <td className="p-4">{money(payment.amount)}</td>
                        <td className="p-4">{payment.cardType || '—'}</td>
                        <td className="p-4"><Status value={payment.status} /></td>
                        <td className="p-4">
                          {payment.createdAt
                            ? new Date(payment.createdAt).toLocaleDateString()
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredRows.length === 0 && (
                <p className="mt-6 text-center text-gray-500">
                  No payment records found.
                </p>
              )}
            </>
          )}

          {!isProfile && !isAddBatch && isAdmin && path === 'admin' && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard title="Total Users" value={data?.users ?? 0} />
              <StatCard title="Total Batches" value={data?.batches ?? 0} />
              <StatCard title="Revenue" value={money(data?.revenue || 0)} />
            </div>
          )}

          {!isProfile && !isAddBatch && isAdmin && path.startsWith('admin/') && (
            <>
              {path === 'admin/crops' && (
                <form
                  className="mb-6 grid gap-3 rounded-xl border border-gray-200 bg-white p-5 sm:grid-cols-2"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    setBusy(true);
                    setError('');
                    try {
                      await api('/crops', {
                        method: 'POST',
                        body: JSON.stringify(form),
                      });
                      setForm({});
                      setNotice('Crop added successfully.');
                      await refresh();
                    } catch (err: any) {
                      setError(err?.message || 'Could not add crop.');
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <input
                    className={inputClass}
                    placeholder="Crop name"
                    required
                    value={form.name || ''}
                    onChange={(e) => updateField('name', e.target.value)}
                  />
                  <input
                    className={inputClass}
                    placeholder="Category"
                    value={form.category || ''}
                    onChange={(e) => updateField('category', e.target.value)}
                  />
                  <input
                    className={inputClass}
                    placeholder="Season"
                    value={form.season || ''}
                    onChange={(e) => updateField('season', e.target.value)}
                  />
                  <button className={buttonClass} disabled={busy}>
                    Add Crop
                  </button>
                </form>
              )}

              <div className="mb-4">
                <input
                  className={`${inputClass} max-w-sm`}
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      {(path === 'admin/users'
                        ? ['Name', 'Email', 'Role', 'District', 'Verification', 'Action']
                        : path === 'admin/transactions'
                          ? ['Transaction', 'Buyer', 'Operator', 'Crop', 'Amount', 'Method', 'Status']
                          : path === 'admin/batches'
                            ? ['Batch', 'Crop', 'District', 'Harvest', 'Quantity', 'Status']
                            : ['Crop', 'Category', 'Season', 'Active']
                      ).map((heading) => (
                        <th key={heading} className="p-4">{heading}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((item) => (
                      <tr key={item._id} className="border-t border-gray-100">
                        {path === 'admin/users' ? (
                          <>
                            <td className="p-4">{item.name}</td>
                            <td className="p-4">{item.email}</td>
                            <td className="p-4">{item.role}</td>
                            <td className="p-4">{item.district || '—'}</td>
                            <td className="p-4">
                              <Status value={item.isVerified ? 'verified' : 'pending'} />
                            </td>
                            <td className="p-4">
                              {item.role === 'operator' && !item.isVerified && (
                                <button
                                  className={buttonClass}
                                  onClick={() => verifyUser(item)}
                                  disabled={busy}
                                >
                                  Verify
                                </button>
                              )}
                            </td>
                          </>
                        ) : path === 'admin/transactions' ? (
                          <>
                            <td className="p-4">{item.tranId}</td>
                            <td className="p-4">{item.buyerEmail}</td>
                            <td className="p-4">{item.operatorEmail}</td>
                            <td className="p-4">{item.cropName}</td>
                            <td className="p-4">{money(item.amount)}</td>
                            <td className="p-4">{item.cardType}</td>
                            <td className="p-4"><Status value={item.status} /></td>
                          </>
                        ) : path === 'admin/batches' ? (
                          <>
                            <td className="p-4">{item.title}</td>
                            <td className="p-4">{item.cropName}</td>
                            <td className="p-4">{item.district}</td>
                            <td className="p-4">
                              {item.harvestDate
                                ? new Date(item.harvestDate).toLocaleDateString()
                                : '—'}
                            </td>
                            <td className="p-4">{item.totalKg} KG</td>
                            <td className="p-4"><Status value={item.status} /></td>
                          </>
                        ) : (
                          <>
                            <td className="p-4">{item.name}</td>
                            <td className="p-4">{item.category}</td>
                            <td className="p-4">{item.season}</td>
                            <td className="p-4">
                              <Status value={item.isActive ? 'active' : 'inactive'} />
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredRows.length === 0 && (
                <p className="mt-6 text-center text-gray-500">
                  No records found.
                </p>
              )}
            </>
          )}

          {editingBatch && (
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
              <form
                onSubmit={saveBatchEdit}
                className="my-8 w-full max-w-xl space-y-3 rounded-xl bg-white p-6 shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Edit Batch</h2>
                  <button
                    type="button"
                    onClick={() => setEditingBatch(null)}
                    className="text-2xl text-gray-500"
                  >
                    ×
                  </button>
                </div>

                {[
                  ['title', 'Batch Title'],
                  ['description', 'Description'],
                  ['image', 'Image URL'],
                  ['district', 'District'],
                  ['harvestDate', 'Harvest Date'],
                  ['pricePerKg', 'Price per KG'],
                  ['minOrderKg', 'Minimum Order KG'],
                  ['deliveryCharge', 'Delivery Charge'],
                ].map(([key, label]) => (
                  <label key={key} className="block">
                    <span className="mb-1 block text-sm text-gray-700">{label}</span>
                    <input
                      className={inputClass}
                      type={key === 'harvestDate' ? 'date' : 'text'}
                      value={form[key] ?? ''}
                      onChange={(event) => updateField(key, event.target.value)}
                    />
                  </label>
                ))}

                <div className="flex gap-2 pt-2">
                  <button className={buttonClass} disabled={busy}>
                    {busy ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    className={secondaryButton}
                    onClick={() => setEditingBatch(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {selectedOrders && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="max-h-[85vh] w-full max-w-3xl overflow-auto rounded-xl bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">
                    Batch Orders
                  </h2>
                  <button
                    onClick={() => setSelectedOrders(null)}
                    className="text-2xl text-gray-500"
                  >
                    ×
                  </button>
                </div>

                {selectedOrders.length === 0 ? (
                  <p className="py-8 text-center text-gray-500">
                    No orders have been placed for this batch yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="p-3">Buyer</th>
                          <th className="p-3">Quantity</th>
                          <th className="p-3">Amount</th>
                          <th className="p-3">Order Status</th>
                          <th className="p-3">Payment</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrders.map((order) => (
                          <tr key={order._id} className="border-t">
                            <td className="p-3">
                              {order.buyerName || order.buyerEmail}
                              <p className="text-xs text-gray-500">
                                {order.buyerPhone || ''}
                              </p>
                            </td>
                            <td className="p-3">{order.quantityKg} KG</td>
                            <td className="p-3">{money(order.totalAmount)}</td>
                            <td className="p-3"><Status value={order.status} /></td>
                            <td className="p-3"><Status value={order.paymentStatus} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
