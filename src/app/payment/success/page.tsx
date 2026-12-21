import Link from 'next/link';

export default async function Success({
  searchParams,
}: {
  searchParams: Promise<{ tranId?: string; status?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
      <div className="card" style={{ maxWidth: 650, margin: 'auto', padding: 32 }}>
        <div style={{ fontSize: 52, color: '#16834b' }}>✓</div>
        <h1>Payment Successful</h1>
        <p>Your demo payment has been recorded and your order is confirmed.</p>
        {params.tranId && <p><strong>Transaction ID:</strong> {params.tranId}</p>}
        {params.status === 'sold-out-refund-pending' && <p>Stock was unavailable. The order is marked for refund review.</p>}
        <p className="muted">This is a simulated demo payment. No real money was charged.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
          <Link className="btn" href="/dashboard/user/orders">View My Orders</Link>
          <Link className="btn secondary" href="/dashboard/user/payments">Payment History</Link>
        </div>
      </div>
    </main>
  );
}
