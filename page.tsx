import Link from 'next/link';
export default function Cancel(){return <main className="container" style={{padding:'100px 0',textAlign:'center'}}><h1>Payment cancelled</h1><p>Your payment session was cancelled.</p><Link className="btn" href="/batches">Back to harvests</Link></main>}
