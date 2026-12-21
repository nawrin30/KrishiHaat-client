import Link from 'next/link';
export default function Home(){
 return <main>
  <section style={{background:'linear-gradient(110deg,#123d2aee,#176b45cc),url(https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1800) center/cover',color:'white',padding:'100px 0 110px'}}>
   <div className="container"><p style={{fontWeight:800,letterSpacing:'.15em'}}>FARM FRESH · FAIR TRADE</p>
    <h1 style={{fontSize:'clamp(42px,6vw,70px)',maxWidth:760,lineHeight:1.08,margin:'18px 0'}}>Pre-order this season’s harvest, straight from the farmer.</h1>
    <p style={{fontSize:18,maxWidth:620,lineHeight:1.7,color:'#e2eee5'}}>Know where your food comes from. Support local growers and reserve fresh produce before harvest.</p>
    <div style={{display:'flex',gap:12,marginTop:30,flexWrap:'wrap'}}><Link className="btn" style={{background:'#f3c96b',color:'#183322'}} href="/batches">Browse Harvests</Link><Link className="btn secondary" href="/register">Sell Your Harvest</Link></div>
   </div>
  </section>
  <section className="container" style={{padding:'70px 0'}}><p className="muted">SIMPLE, TRANSPARENT, LOCAL</p><h2 style={{fontSize:36}}>How KrishiHaat works</h2>
   <div className="grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',marginTop:25}}>
    {['Choose a harvest','Pre-order in kg','Pay securely','Get it after harvest'].map((s,i)=><article className="card" style={{padding:24}} key={s}><b style={{color:'#176b45'}}>0{i+1}</b><h3>{s}</h3><p className="muted">A simple way to connect buyers with trusted farmer groups.</p></article>)}
   </div>
  </section>
  <section style={{background:'#eaf1e9',padding:'60px 0'}}><div className="container"><h2 style={{fontSize:34}}>A better harvest journey</h2><p className="muted" style={{maxWidth:650,lineHeight:1.8}}>Pre-ordering helps farmers plan demand and helps families access fresh produce with clear origin, fair pricing and reliable updates.</p><Link className="btn" href="/batches">Explore available batches</Link></div></section>
 </main>;
}
