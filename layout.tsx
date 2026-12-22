import './globals.css';
import Navbar from './components/Navbar';
export const metadata = { title: 'KrishiHaat | Farm to Home', description: 'Pre-order fresh harvest directly from farmers.' };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>
    <Navbar/>
    {children}
    <footer style={{marginTop:80,background:'#142c20',color:'#eaf3ec',padding:'48px 0'}}>
      <div className="container"><h2>🌿 KrishiHaat</h2><p style={{color:'#b9c9bd'}}>Fresh harvest. Fair price. Direct from the farm.</p>
      <p style={{color:'#b9c9bd'}}>Home · Harvest Batches · About · AI Assistant</p><small>© {new Date().getFullYear()} KrishiHaat</small></div>
    </footer>
  </body></html>;
}
