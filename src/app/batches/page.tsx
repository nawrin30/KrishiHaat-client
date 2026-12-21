'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
type Batch={_id:string;title:string;cropName:string;district:string;harvestDate:string;pricePerKg:number;availableKg:number;totalKg:number;image?:string;farmName?:string};
export default function Batches(){
 const [items,setItems]=useState<Batch[]>([]),[search,setSearch]=useState(''),[category,setCategory]=useState(''),[district,setDistrict]=useState(''),[sort,setSort]=useState('harvest-asc'),[page,setPage]=useState(1),[totalPages,setTotalPages]=useState(1),[error,setError]=useState('');
 useEffect(()=>{const p=new URLSearchParams({page:String(page),limit:'9',sort});if(search)p.set('search',search);if(category)p.set('category',category);if(district)p.set('district',district);
  window.history.replaceState(null,'',`?${p.toString()}`);
  api<{batches:Batch[];totalPages:number}>(`/batches?${p}`).then(d=>{setItems(d.batches);setTotalPages(d.totalPages);setError('')}).catch(e=>setError(e.message));
 },[search,category,district,sort,page]);
 const change=(fn:()=>void)=>{fn();setPage(1)};
 return <main className="container" style={{padding:'55px 0'}}>
  <p className="muted">FROM LOCAL FARMS TO YOUR HOME</p><h1 style={{fontSize:42,margin:'8px 0'}}>Upcoming harvests</h1><p className="muted">Reserve the quantity you need before the harvest date.</p>
  <div className="card" style={{padding:18,display:'flex',gap:12,flexWrap:'wrap',margin:'28px 0'}}>
   <input aria-label="Search" placeholder="Search crop or batch..." value={search} onChange={e=>change(()=>setSearch(e.target.value))} style={{padding:12,border:'1px solid #dce5dc',borderRadius:10,flex:'2 1 220px'}}/>
   <select value={category} onChange={e=>change(()=>setCategory(e.target.value))} style={{padding:12,borderRadius:10,border:'1px solid #dce5dc'}}><option value="">All categories</option>{['Fruit','Vegetable','Rice & Grain','Fish','Honey & Dairy','Spice'].map(x=><option key={x}>{x}</option>)}</select>
   <input placeholder="District" value={district} onChange={e=>change(()=>setDistrict(e.target.value))} style={{padding:12,border:'1px solid #dce5dc',borderRadius:10}}/>
   <select value={sort} onChange={e=>change(()=>setSort(e.target.value))} style={{padding:12,borderRadius:10,border:'1px solid #dce5dc'}}><option value="harvest-asc">Harvest soonest</option><option value="price-asc">Price low to high</option><option value="price-desc">Price high to low</option></select>
  </div>
  {error&&<p role="alert">{error}</p>}
  <div className="grid batch-grid">{items.map(b=><article className="card" key={b._id}>
   <img src={b.image||'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=900'} alt={b.cropName} style={{width:'100%',height:205,objectFit:'cover'}}/>
   <div style={{padding:20}}><small className="muted">{b.cropName} · {b.district}</small><h3 style={{fontSize:20,minHeight:52}}>{b.title}</h3><p><b style={{color:'#176b45'}}>৳{b.pricePerKg}/kg</b> <span className="muted">· {b.availableKg} kg available</span></p><p className="muted">Harvest: {new Date(b.harvestDate).toLocaleDateString()}</p><a className="btn" href={`/batches/${b._id}`}>View Details</a></div>
  </article>)}</div>
  {!items.length&&!error&&<p className="card" style={{padding:30,textAlign:'center'}}>No harvest batches match your search yet.</p>}
  <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:18,marginTop:30}}><button className="btn secondary" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} of {totalPages}</span><button className="btn" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)}>Next</button></div>
 </main>;
}
