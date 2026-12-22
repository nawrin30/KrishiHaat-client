import Link from 'next/link';
export default function Fail(){return <main className="container" style={{padding:'100px 0',textAlign:'center'}}><h1>Payment was not completed</h1><p>No successful payment was confirmed. You can return to the harvest and try again.</p><Link className="btn" href="/batches">Back to harvests</Link></main>}
