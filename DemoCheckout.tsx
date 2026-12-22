'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

type CheckoutOrder = {
  orderId: string;
  tranId: string;
  cropName: string;
  quantityKg: number;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  alreadyPaid: boolean;
};

const methods = ['bKash', 'Nagad', 'Rocket', 'Visa', 'Mastercard'];

export default function DemoCheckout({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [method, setMethod] = useState('bKash');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) {
      setError('Order ID is missing. Please return to harvests and try again.');
      return;
    }
    api<CheckoutOrder>(`/payments/demo/${orderId}`)
      .then((data) => {
        setOrder(data);
        if (data.alreadyPaid) router.replace(`/payment/success?tranId=${encodeURIComponent(data.tranId)}`);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load checkout.'));
  }, [orderId, router]);

  async function pay(result: 'success' | 'fail' | 'cancel') {
    if (!order || busy) return;
    setBusy(true);
    setError('');
    try {
      const response = await api<any>(`/payments/demo/${orderId}`, {
        method: 'POST',
        body: JSON.stringify({ result, method }),
      });
      if (response.paid) {
        router.push(`/payment/success?tranId=${encodeURIComponent(response.tranId)}`);
      } else if (result === 'cancel') {
        router.push('/payment/cancel');
      } else {
        router.push('/payment/fail');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payment could not be processed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 720, padding: '55px 0 80px' }}>
      <div className="card" style={{ padding: 28 }}>
        <p className="muted" style={{ textAlign: 'center' }}>KRISHIHAAT · SANDBOX DEMO</p>
        <h1 style={{ textAlign: 'center', fontSize: 30 }}>Secure Demo Checkout</h1>
        <p style={{ textAlign: 'center', color: '#52665a' }}>
          Simulated payment only. No real money is charged and no OTP is required.
        </p>
        {!order && !error && <p>Loading order…</p>}
        {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
        {order && (
          <>
            <div style={{ background: '#f5f8f5', borderRadius: 12, padding: 18, margin: '18px 0' }}>
              <p><strong>Harvest:</strong> {order.cropName}</p>
              <p><strong>Quantity:</strong> {order.quantityKg} kg</p>
              <p><strong>Transaction reference:</strong> {order.tranId}</p>
              <h2 style={{ fontSize: 28, color: '#176b45', marginTop: 12 }}>
                ৳{Number(order.totalAmount).toLocaleString('en-BD')}
              </h2>
            </div>
            <h2 style={{ fontSize: 20 }}>Choose payment method</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))', gap: 10, margin: '14px 0 22px' }}>
              {methods.map((item) => (
                <button key={item} type="button" className={method === item ? 'btn' : 'btn secondary'}
                  onClick={() => setMethod(item)} aria-pressed={method === item}>
                  {item}
                </button>
              ))}
            </div>
            <button className="btn" style={{ width: '100%', marginBottom: 10 }} disabled={busy}
              onClick={() => pay('success')}>
              {busy ? 'Processing…' : `Pay ৳${Number(order.totalAmount).toLocaleString('en-BD')} with ${method}`}
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button className="btn secondary" disabled={busy} onClick={() => pay('fail')}>Simulate Failure</button>
              <button className="btn secondary" disabled={busy} onClick={() => pay('cancel')}>Cancel Payment</button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
