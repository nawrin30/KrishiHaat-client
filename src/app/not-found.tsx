import Link from 'next/link';
export default function NotFound(){return <main className="container" style={{padding:'110px 0',textAlign:'center'}}><div style={{fontSize:64}}>🌾</div><h1 style={{fontSize:42}}>This path has no harvest</h1><p className="muted">The page may have moved or does not exist.</p><Link className="btn" href="/">Back to Home</Link></main>}
