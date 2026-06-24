import { useState, useEffect, useRef } from 'react'
import Sidebar from './Sidebar.jsx'
import * as api from '../api.js'

const BASE = import.meta.env.VITE_API_URL || 'https://reviewrise-production-2347.up.railway.app'

const Icons = {
  brands: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>,
  overview: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>,
  customers: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
  ads: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"></rect><polyline points="17 2 12 7 7 2"></polyline></svg>,
  reviews: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>,
  feedback: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>,
  qr: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>,
  trash: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2v2"></path></svg>,
  edit: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>,
  admin: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>,
  camera: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>,
  logo: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>,
}
function Modal({ onClose, children, maxWidth=480 }) {
  return (
    <div className="modal-overlay" onClick={onClose} style={{
      position:'fixed',top:0,left:0,right:0,bottom:0,
      background:'rgba(0,0,0,0.7)',backdropFilter:'blur(12px)',
      display:'flex',alignItems:'center',justifyContent:'center',zIndex:99999,padding:20
    }}>
      <div className="modal-box" style={{maxWidth,background:'rgba(10,10,10,0.98)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:0,padding:40,boxShadow:'0 40px 100px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.05)',animation:'pop 0.3s cubic-bezier(0.16,1,0.3,1) both'}} onClick={e=>e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

export default function SuperAdmin({ user, onLogout }) {
  const [tab,        setTab]      = useState('brands')
  const [brands,     setBrands]   = useState([])
  const [customers,  setCust]     = useState([])
  const [ads,        setAds]      = useState([])
  const [banners,    setBanners]  = useState([])
  const [feedback,   setFeedback] = useState([])
  const [reviews,    setReviews]  = useState([])
  const [stats,      setStats]    = useState(null)
  const [loading,    setLoading]  = useState(true)
  const [err,        setErr]      = useState('')
  const [modal,      setModal]    = useState(null)
  const [editBrand,  setEditBrand]= useState(null)
  const [editAd,     setEditAd]   = useState(null)
  const [editBanner, setEditBanner]= useState(null)
  const [newCreds,   setNewCreds] = useState(null)
  const [confirm,    setConfirm]  = useState(null)
  const [resetting,  setResetting]= useState(false)
  const [deleting,   setDeleting] = useState(null)

  const load = async () => {
    setLoading(true); setErr('')
    try {
      const [b,c,a,bn,s,fb,rv] = await Promise.all([
        api.getAllBrands(), api.getCustomers(),
        api.getAllAds(), api.getAllBanners(), api.getPlatformStats(),
        api.getAllFeedback().catch(()=>[]),
        api.getAllReviews().catch(()=>[])
      ])
      const seen = new Set()
      setBrands(b.filter(x => seen.has(x.id) ? false : seen.add(x.id)))
      setCust(c); setAds(a); setBanners(bn); setStats(s); setFeedback(fb); setReviews(rv)
    } catch(e) { setErr(e.message) }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const TABS = [
    {id:'brands',    icon:Icons.brands, label:'Brand Management'},
    {id:'overview',  icon:Icons.overview, label:'Platform Overview'},
    {id:'customers', icon:Icons.customers, label:'Global Customers'},
    {id:'ads',       icon:Icons.ads, label:'Ads & Banners'},
    {id:'reviews',   icon:Icons.reviews, label:'All Reviews'},
    {id:'feedback',  icon:Icons.feedback, label:'All Feedback'},
    {id:'qr',        icon:Icons.qr, label:'QR Generator'},
  ]

  const handleAddBrand = async (formData) => {
    const r = await api.createBrand(formData)
    setModal(null); setNewCreds(r.owner_credentials); load()
  }

  const handleEditBrand = async (formData) => {
    await api.updateBrand(editBrand.id, formData)
    setModal(null); setEditBrand(null); load()
  }

  const handleDelete = async (id) => {
    setDeleting(id)
    try { await api.deleteBrand(id); setBrands(p=>p.filter(b=>b.id!==id)); setConfirm(null) }
    catch(e) { alert('Delete failed: '+e.message) }
    setDeleting(null)
  }

  const handleResetAll = async () => {
    setResetting(true)
    try {
      const res = await fetch(`${BASE}/api/admin/reset-all`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ secret:'softcraft-reset-2024' })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error||'Reset failed')
      setBrands([]); setCust([]); setAds([]); setBanners([])
      setConfirm(null); alert('✅ All data wiped successfully!')
    } catch(e) { alert('Reset failed: '+e.message) }
    setResetting(false)
  }

  if (loading) return (
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'100vh',color:'#888',background:'#0A0A0A'}}>
      <div style={{width:32,height:32,borderRadius:'50%',border:'3px solid rgba(245,195,98,.2)',borderTopColor:'#F5C362',animation:'spin 1s linear infinite',marginBottom:16}}/>
      <div style={{fontFamily:"'Inter',sans-serif",fontSize:14,fontWeight:500}}>Loading Super Admin...</div>
    </div>
  )

  return (
    <div className="dash-layout fade" style={{position:'relative'}}>
      <Sidebar
        logo={{title:'ReviewRise',sub:'SUPER ADMIN', icon:Icons.logo}}
        profile={{avatar:Icons.admin,name:user?.name||'System Admin',role:'Platform Administrator'}}
        nav={TABS.map(t=>({...t,active:tab===t.id,onClick:()=>setTab(t.id)}))}
        footer="SoftCraft Solutions"
        onLogout={onLogout}
      />

      <div className="main-area" style={{position:'relative', background:'#050505'}}>
        {/* Background ambient glow removed for pure minimal aesthetic */}
        
        <div className="topbar" style={{background:'rgba(5,5,5,0.8)',backdropFilter:'blur(24px)',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
          <div className="topbar-l">
            <div className="t1" style={{color:'#fff', fontFamily:"'Playfair Display', serif", fontSize:28, fontWeight:600, letterSpacing:'-0.02em'}}>{TABS.find(t=>t.id===tab)?.label}</div>
            <div className="t2" style={{fontFamily:"'Inter',sans-serif", fontSize:13, color:'#888', marginTop:6}}>SoftCraft Solutions · {brands.length} active brand{brands.length!==1?'s':''}</div>
          </div>
          <div className="topbar-r" style={{display:'flex',alignItems:'center',gap:12}}>
            {tab==='brands' && <>
              <button className="btn danger" onClick={()=>setConfirm('RESET_ALL')} style={{background:'rgba(240,119,119,0.08)',borderColor:'rgba(240,119,119,0.2)'}}>🗑 Clear DB</button>
              <button className="btn primary" style={{background:'#E9B84A',color:'#000',fontWeight:600}} onClick={()=>setModal('brand')}>+ Add Brand</button>
            </>}
            {tab==='ads' && <>
              <button className="btn" style={{background:'rgba(255,255,255,0.05)',borderColor:'rgba(255,255,255,0.1)',color:'#fff'}} onClick={()=>setModal('banner')}>+ Add Banner</button>
              <button className="btn primary" style={{background:'#E9B84A',color:'#000',fontWeight:600}} onClick={()=>setModal('ad')}>+ Add Ad</button>
            </>}
          </div>
        </div>

        <div className="content-area" style={{position:'relative',zIndex:1}}>
          {err && <div style={{background:'rgba(240,119,119,.08)',border:'1px solid rgba(240,119,119,.2)',borderRadius:0,padding:'12px 16px',fontSize:13,color:'#F07777',marginBottom:24,display:'flex',gap:12,alignItems:'center',fontFamily:"'Inter',sans-serif"}}>
            ⚠ {err} <button className="btn sm" style={{background:'rgba(240,119,119,.15)',borderColor:'transparent',color:'#F07777'}} onClick={load}>Retry Connection</button>
          </div>}

          {/* BRANDS */}
          {tab==='brands' && (
            <div className="fade">
              {brands.length === 0 ? (
                <div style={{textAlign:'center',padding:'120px 20px',background:'linear-gradient(180deg, rgba(10,10,10,0.8) 0%, rgba(5,5,5,0) 100%)',border:'1px solid rgba(255,255,255,0.04)',borderRadius:0,position:'relative'}}>
                  <div style={{position:'absolute',top:0,left:'20%',right:'20%',height:1,background:'linear-gradient(90deg, transparent, rgba(233,184,74,0.3), transparent)'}}></div>
                  <div style={{color:'#E9B84A',marginBottom:20,display:'flex',justifyContent:'center',opacity:0.9}}><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg></div>
                  <div style={{fontSize:28,fontWeight:500,marginBottom:12,fontFamily:"'Playfair Display', serif",color:'#fff',letterSpacing:'-0.02em'}}>No Brands Yet</div>
                  <div style={{color:'#888',fontSize:14,marginBottom:32,fontFamily:"'Inter',sans-serif",maxWidth:400,margin:'0 auto 32px'}}>Add your first client to start collecting reviews and managing their reputation.</div>
                  <button className="btn primary" style={{fontSize:13,padding:'12px 28px',borderRadius:0,background:'#E9B84A',color:'#000',fontWeight:600,letterSpacing:'0.02em',border:'none'}} onClick={()=>setModal('brand')}>+ Onboard First Brand</button>
                </div>
              ) : (
                <div className="table-wrap" style={{background:'#0A0A0A',backdropFilter:'blur(10px)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:0}}>
                  <div className="table-head" style={{gridTemplateColumns:'2.5fr 2fr 0.8fr 1fr 0.8fr auto',padding:'16px 24px',borderBottom:'1px solid rgba(255,255,255,0.06)',background:'rgba(0,0,0,0.2)'}}>
                    <span>Brand</span><span>Owner / Login</span><span>Plan</span><span>Joined</span><span>Status</span><span>Actions</span>
                  </div>
                  <div style={{display:'flex',flexDirection:'column'}}>
                    {brands.map((b,i) => (
                      <div key={b.id} className="table-row" style={{gridTemplateColumns:'2.5fr 2fr 0.8fr 1fr 0.8fr auto',padding:'16px 24px',borderBottom:i===brands.length-1?'none':'1px solid rgba(255,255,255,0.04)'}}>
                        <span style={{display:'flex',alignItems:'center',gap:14}}>
                          <span style={{width:44,height:44,borderRadius:0,background:'linear-gradient(135deg,#333,#222)',display:'flex',alignItems:'center',justifyContent:'center',color:'#E9B84A',boxShadow:'0 4px 12px rgba(0,0,0,0.2)',border:'1px solid rgba(255,255,255,0.08)'}}>{Icons.brands}</span>
                          <span>
                            <div style={{fontWeight:600,fontSize:14,color:'#fff',fontFamily:"'Inter',sans-serif"}}>{b.name}</div>
                            <div style={{fontSize:12,color:'#888',marginTop:2,fontFamily:"'Inter',sans-serif"}}>{b.category} · {b.location}</div>
                            {b.google_place_id && <div style={{fontSize:10,color:'#3DD68C',fontFamily:'monospace',marginTop:4,background:'rgba(61,214,140,0.1)',display:'inline-block',padding:'2px 8px',borderRadius:4}}>📍 Place ID set</div>}
                          </span>
                        </span>
                        <span>
                          <div style={{fontSize:13,fontWeight:600,color:'#EDEDED',fontFamily:"'Inter',sans-serif"}}>{b.owner_name}</div>
                          <div style={{fontSize:12,color:'#F5C362',fontFamily:'monospace',marginTop:2}}>{b.owner_email}</div>
                        </span>
                        <span>
                          <span style={{padding:'4px 10px',borderRadius:100,fontSize:11,fontWeight:700,background:b.plan==='Pro'?'rgba(245,195,98,.1)':'rgba(106,163,248,.1)',color:b.plan==='Pro'?'#F5C362':'#6AA3F8',border:`1px solid ${b.plan==='Pro'?'rgba(245,195,98,.2)':'rgba(106,163,248,.2)'}`}}>{b.plan}</span>
                        </span>
                        <span style={{fontSize:13,color:'#888',fontFamily:"'Inter',sans-serif"}}>{new Date(b.joined_at).toLocaleDateString('en-IN')}</span>
                        <span>
                          <span style={{display:'inline-flex',alignItems:'center',gap:6,padding:'4px 10px',borderRadius:100,fontSize:11,fontWeight:600,background:b.active?'rgba(61,214,140,.1)':'rgba(255,255,255,.05)',color:b.active?'#3DD68C':'#888',border:`1px solid ${b.active?'rgba(61,214,140,.2)':'rgba(255,255,255,.1)'}`}}>
                            <span style={{width:6,height:6,borderRadius:'50%',background:'currentColor'}}/>{b.active?'Active':'Inactive'}
                          </span>
                        </span>
                        <span style={{display:'flex',gap:8}}>
                          <button className="btn sm" style={{background:'rgba(255,255,255,0.05)',borderColor:'rgba(255,255,255,0.1)',color:'#fff'}} onClick={()=>{setEditBrand(b);setModal('edit')}}><span style={{marginRight:6}}>{Icons.edit}</span> Edit</button>
                          <button className="btn sm" style={{background:b.gmb_connected?'rgba(61,214,140,.1)':'rgba(66,133,244,.1)',border:`1px solid ${b.gmb_connected?'rgba(61,214,140,.25)':'rgba(66,133,244,.25)'}`,color:b.gmb_connected?'#3DD68C':'#6ab0ff'}}
                            onClick={async()=>{
                              try {
                                const r = await api.getGMBConnectURL(b.id)
                                window.open(r.oauth_url,'_blank')
                              } catch(e) { alert(e.message) }
                            }}>
                            {b.gmb_connected ? '✓ GMB' : '🔗 GMB'}
                          </button>
                          <button className="btn sm danger" style={{background:'transparent',borderColor:'transparent'}} disabled={deleting===b.id} onClick={()=>setConfirm(b.id)}>
                            {deleting===b.id?'...':Icons.trash}
                          </button>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* OVERVIEW */}
          {tab==='overview' && stats && (
            <div className="fade">
              <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:1,marginBottom:32,border:'1px solid rgba(255,255,255,0.06)',background:'rgba(255,255,255,0.06)'}}>
                {[
                  {svg:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>, val:stats.brands?.active||0, lbl:'Active Brands', color:'#E9B84A'},
                  {svg:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>, val:stats.customers?.total||0, lbl:'Global Customers', color:'#3DD68C'},
                  {svg:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>, val:stats.reviews?.total||0, lbl:'Total Reviews', color:'#6AA3F8'},
                  {svg:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>, val:'₹'+Math.round((stats.mrr||0)/1000)+'K', lbl:'Platform MRR', color:'#B47CFF'},
                ].map((s,i)=>(
                  <div key={s.lbl} style={{background:'#0A0A0A',padding:'28px 24px',position:'relative',overflow:'hidden'}}>
                    <div style={{position:'absolute',top:0,left:0,right:0,height:1,background:`linear-gradient(90deg,transparent,${s.color}66,transparent)`}}/>
                    <div style={{color:s.color,marginBottom:20,opacity:0.8}}>{s.svg}</div>
                    <div style={{fontFamily:"'Inter',sans-serif",fontSize:40,fontWeight:300,color:'#fff',letterSpacing:'-0.04em',lineHeight:1,marginBottom:10}}>{s.val}</div>
                    <div style={{fontSize:11,color:'#555',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.1em',fontFamily:"'Inter',sans-serif"}}>{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {tab==='customers' && (
            <div className="fade">
              <div style={{fontWeight:700,fontSize:18,marginBottom:16,fontFamily:"'Playfair Display', serif",color:'#fff'}}>Global Customer Directory</div>
              {customers.length===0
                ? <div style={{textAlign:'center',padding:'80px 20px',background:'linear-gradient(180deg, rgba(10,10,10,0.8) 0%, rgba(5,5,5,0) 100%)',border:'1px solid rgba(255,255,255,0.04)',color:'#888',fontFamily:"'Inter',sans-serif"}}>No customers across any brand yet.</div>
                : <div className="table-wrap" style={{background:'#0A0A0A',backdropFilter:'blur(10px)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:0}}>
                    <div className="table-head" style={{gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr',padding:'16px 24px',borderBottom:'1px solid rgba(255,255,255,0.06)',background:'rgba(0,0,0,0.2)'}}>
                      <span>Customer</span><span>Total Visits</span><span>Total Reviews</span><span>Coupons Earned</span><span>Last Active</span>
                    </div>
                    <div style={{display:'flex',flexDirection:'column'}}>
                      {customers.map((c,i)=>(
                        <div key={c.id} className="table-row" style={{gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr',padding:'16px 24px',borderBottom:i===customers.length-1?'none':'1px solid rgba(255,255,255,0.04)'}}>
                          <span><div style={{fontWeight:600,color:'#fff',fontFamily:"'Inter',sans-serif"}}>{c.name}</div><div style={{fontSize:12,color:'#888',marginTop:2,fontFamily:"'Inter',sans-serif"}}>{c.email}</div></span>
                          <span style={{fontSize:14,fontFamily:"'Inter',sans-serif"}}>{c.total_visits||0}</span>
                          <span style={{color:'#F5C362',fontWeight:700,fontSize:14,fontFamily:"'Inter',sans-serif"}}>{c.total_reviews||0}</span>
                          <span style={{color:'#3DD68C',fontWeight:700,fontSize:14,fontFamily:"'Inter',sans-serif"}}>{c.total_coupons||0}</span>
                          <span style={{fontSize:13,color:'#888',fontFamily:"'Inter',sans-serif"}}>{c.last_visit?new Date(c.last_visit).toLocaleDateString('en-IN'):'—'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
              }
            </div>
          )}

          {/* ADS & BANNERS */}
          {tab==='ads' && (
            <div className="fade">
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
                <div style={{fontWeight:700,fontSize:18,fontFamily:"'Playfair Display', serif",color:'#fff'}}>Ad Campaigns <span style={{fontSize:13,fontWeight:400,color:'#888',fontFamily:"'Inter',sans-serif",marginLeft:8}}>({ads.length}/3 slots used)</span></div>
              </div>
              <div className="table-wrap" style={{marginBottom:32,background:'#0A0A0A',backdropFilter:'blur(10px)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:0}}>
                <div className="table-head" style={{gridTemplateColumns:'2fr 1.5fr 1fr 1fr auto',padding:'16px 24px',borderBottom:'1px solid rgba(255,255,255,0.06)',background:'rgba(0,0,0,0.2)'}}>
                  <span>Campaign Title</span><span>Target Brand</span><span>Total Views</span><span>Status</span><span>Actions</span>
                </div>
                {ads.map((a,i)=>(
                  <div key={a.id} className="table-row" style={{gridTemplateColumns:'2fr 1.5fr 1fr 1fr auto',padding:'16px 24px',borderBottom:i===ads.length-1?'none':'1px solid rgba(255,255,255,0.04)'}}>
                    <span>
                      <div style={{fontWeight:600,color:'#fff',fontFamily:"'Inter',sans-serif"}}>{a.title}</div>
                      {a.image_url && <div style={{fontSize:11,color:'#3DD68C',marginTop:4,display:'inline-flex',alignItems:'center',gap:4,background:'rgba(61,214,140,0.08)',padding:'2px 10px',border:'1px solid rgba(61,214,140,0.15)'}}>Image</div>}
                      {a.video_url && <div style={{fontSize:11,color:'#E9B84A',marginTop:4,display:'inline-flex',alignItems:'center',gap:4,background:'rgba(233,184,74,0.08)',padding:'2px 10px',border:'1px solid rgba(233,184,74,0.15)'}}>Video</div>}
                    </span>
                    <span style={{fontSize:13,fontFamily:"'Inter',sans-serif"}}>{a.brand_emoji} {a.brand_name}</span>
                    <span style={{fontSize:14,fontWeight:600,fontFamily:"'Inter',sans-serif"}}>{a.views||0}</span>
                    <span>
                      <span style={{display:'inline-flex',alignItems:'center',gap:6,padding:'4px 10px',borderRadius:100,fontSize:11,fontWeight:600,background:a.active?'rgba(61,214,140,.1)':'rgba(255,255,255,.05)',color:a.active?'#3DD68C':'#888',border:`1px solid ${a.active?'rgba(61,214,140,.2)':'rgba(255,255,255,.1)'}`}}>
                        <span style={{width:6,height:6,borderRadius:'50%',background:'currentColor'}}/>{a.active?'Live':'Paused'}
                      </span>
                    </span>
                    <span style={{display:'flex',gap:8}}>
                      <button className="btn sm" style={{background:'rgba(255,255,255,0.05)',borderColor:'rgba(255,255,255,0.1)',color:'#fff'}} onClick={()=>{setEditAd(a);setModal('editAd')}}>Edit</button>
                      <button className={`btn sm ${a.active?'danger':'success'}`} style={{background:a.active?'rgba(240,119,119,0.1)':'rgba(61,214,140,0.1)',borderColor:a.active?'rgba(240,119,119,0.2)':'rgba(61,214,140,0.2)',color:a.active?'#F07777':'#3DD68C'}} onClick={async()=>{await api.toggleAd(a.id);load()}}>{a.active?'Pause':'Resume'}</button>
                    </span>
                  </div>
                ))}
                {ads.length===0&&<div style={{padding:'60px 20px',textAlign:'center',background:'linear-gradient(180deg, rgba(10,10,10,0.8) 0%, rgba(5,5,5,0) 100%)',border:'1px solid rgba(255,255,255,0.04)',color:'#888',fontFamily:"'Inter',sans-serif"}}>No ad campaigns active.</div>}
              </div>

              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
                <div style={{fontWeight:700,fontSize:18,fontFamily:"'Playfair Display', serif",color:'#fff'}}>Promotional Banners <span style={{fontSize:13,fontWeight:400,color:'#888',fontFamily:"'Inter',sans-serif",marginLeft:8}}>Hero carousel</span></div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:20}}>
                {banners.map(b=>(
                  <div key={b.id} className="card-box" style={{background:'#0A0A0A',backdropFilter:'blur(10px)',border:`1px solid ${b.active?'rgba(245,195,98,0.3)':'rgba(255,255,255,0.06)'}`,borderRadius:0,overflow:'hidden',padding:0}}>
                    {b.image_url ? (
                      <div style={{height:120,background:`url(${b.image_url}) center/cover`}}/>
                    ) : (
                      <div style={{height:120,background:'linear-gradient(135deg,#333,#111)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:40}}>{b.brand_emoji}</div>
                    )}
                    <div style={{padding:20}}>
                      <div style={{fontWeight:700,fontSize:15,marginBottom:6,color:'#fff',fontFamily:"'Inter',sans-serif",lineHeight:1.4}}>{b.title}</div>
                      <div style={{fontSize:13,color:'#888',marginBottom:12,fontFamily:"'Inter',sans-serif"}}>{b.brand_name}</div>
                      <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:16,fontSize:12,fontWeight:600,color:b.active?'#3DD68C':'#888',fontFamily:"'Inter',sans-serif"}}>
                        <span style={{width:8,height:8,borderRadius:'50%',background:'currentColor'}}/>{b.active?'Live on Home':'Hidden'}
                      </div>
                      <div style={{display:'flex',gap:8}}>
                        <button className="btn sm" style={{flex:1,background:'rgba(255,255,255,0.05)',borderColor:'rgba(255,255,255,0.1)',color:'#fff'}} onClick={()=>{setEditBanner(b);setModal('editBanner')}}>Edit</button>
                        <button className={`btn sm ${b.active?'danger':'success'}`} style={{flex:1,background:b.active?'rgba(240,119,119,0.1)':'rgba(61,214,140,0.1)',borderColor:b.active?'rgba(240,119,119,0.2)':'rgba(61,214,140,0.2)',color:b.active?'#F07777':'#3DD68C'}} onClick={async()=>{await api.toggleBanner(b.id);load()}}>{b.active?'Hide':'Show'}</button>
                      </div>
                    </div>
                  </div>
                ))}
                {banners.length===0&&<div style={{color:'#888',fontSize:14,padding:'60px 20px',fontFamily:"'Inter',sans-serif",gridColumn:'1/-1',textAlign:'center',background:'linear-gradient(180deg, rgba(10,10,10,0.8) 0%, rgba(5,5,5,0) 100%)',borderRadius:0,border:'1px solid rgba(255,255,255,0.04)'}}>No banners created yet.</div>}
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {tab==='reviews' && (
            <div className="fade">
              <div style={{fontWeight:700,fontSize:18,marginBottom:6,fontFamily:"'Playfair Display', serif",color:'#fff'}}>Global Review Feed <span style={{fontSize:14,fontWeight:400,color:'#888',fontFamily:"'Inter',sans-serif",marginLeft:8}}>({reviews.length} total)</span></div>
              <div style={{fontSize:14,color:'#888',marginBottom:24,fontFamily:"'Inter',sans-serif"}}>Every verified Google review collected across all brands on the platform.</div>

              {reviews.length===0 ? (
                <div style={{textAlign:'center',padding:'80px 20px',color:'#888',background:'linear-gradient(180deg, rgba(10,10,10,0.8) 0%, rgba(5,5,5,0) 100%)',borderRadius:0,border:'1px solid rgba(255,255,255,0.04)'}}>No reviews yet.</div>
              ) : (
                <div style={{display:'flex',flexDirection:'column',gap:12}}>
                  {reviews.map(r=>(
                    <div key={r.id} className="card-box" style={{background:'#0A0A0A',borderRadius:0,border:'1px solid rgba(255,255,255,0.06)',padding:20}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12,gap:16}}>
                        <div style={{display:'flex',gap:14,flex:1,minWidth:0}}>
                          <div style={{width:44,height:44,borderRadius:'50%',background:'linear-gradient(135deg,#333,#222)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:18,flexShrink:0,color:'#fff',border:'1px solid rgba(255,255,255,0.1)'}}>
                            {(r.reviewer_name||r.user_email||'?')[0].toUpperCase()}
                          </div>
                          <div style={{minWidth:0}}>
                            <div style={{fontWeight:600,fontSize:15,color:'#fff',fontFamily:"'Inter',sans-serif"}}>{r.reviewer_name||'Anonymous'}</div>
                          <div style={{fontSize:13,color:'#888',marginTop:4,fontFamily:"'Inter',sans-serif",overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.user_email||'—'}</div>
                            <div style={{color:'#FBBC04',fontSize:14,marginTop:6}}>{'★'.repeat(r.stars||0)}{'☆'.repeat(5-(r.stars||0))}</div>
                          </div>
                        </div>
                        <div style={{textAlign:'right',flexShrink:0}}>
                          <div style={{fontSize:13,color:'#fff',fontFamily:"'Inter',sans-serif",fontWeight:500,background:'rgba(255,255,255,0.05)',padding:'4px 12px',border:'1px solid rgba(255,255,255,0.08)',display:'inline-block',marginBottom:6}}>{r.brand_name}</div>
                          <div style={{fontSize:12,color:'#888',fontFamily:"'Inter',sans-serif"}}>{new Date(r.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</div>
                          {r.coupon_code && (
                            <div style={{marginTop:8,background:'rgba(245,195,98,0.08)',border:'1px solid rgba(245,195,98,0.2)',borderRadius:8,padding:'6px 10px',display:'inline-block',textAlign:'right'}}>
                              <div style={{fontFamily:'monospace',fontSize:12,fontWeight:700,color:'#F5C362'}}>{r.coupon_code}</div>
                              <div style={{fontSize:10,marginTop:4,fontWeight:600,color:r.coupon_status==='redeemed'?'#F07777':r.coupon_status==='active'?'#3DD68C':'#888',fontFamily:"'Inter',sans-serif",display:'flex',alignItems:'center',gap:4}}>
                                <span style={{width:5,height:5,borderRadius:'50%',background:'currentColor',display:'inline-block'}}/>
                                {r.coupon_status==='redeemed'?'Used':r.coupon_status==='active'?'Active':'Expired'}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      {r.review_text && <div style={{fontSize:14,color:'#A1A1AA',lineHeight:1.7,fontStyle:'italic',borderTop:'1px solid rgba(255,255,255,0.06)',paddingTop:12,marginTop:8,fontFamily:"'Inter',sans-serif"}}>"{r.review_text}"</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FEEDBACK */}
          {tab==='feedback' && (
            <div className="fade">
              <div style={{fontWeight:700,fontSize:18,marginBottom:6,fontFamily:"'Playfair Display', serif",color:'#fff'}}>Global Private Feedback <span style={{fontSize:14,fontWeight:400,color:'#888',fontFamily:"'Inter',sans-serif",marginLeft:8}}>({feedback.length} total)</span></div>
              <div style={{fontSize:14,color:'#888',marginBottom:24,fontFamily:"'Inter',sans-serif"}}>Negative feedback (1-3 stars) intercepted before reaching Google Maps.</div>

              {feedback.length===0 ? (
                <div style={{textAlign:'center',padding:'80px 20px',color:'#888',background:'linear-gradient(180deg, rgba(10,10,10,0.8) 0%, rgba(5,5,5,0) 100%)',borderRadius:0,border:'1px solid rgba(255,255,255,0.04)'}}>No feedback received.</div>
              ) : (
                <div style={{display:'flex',flexDirection:'column',gap:12}}>
                  {feedback.map(f=>(
                    <div key={f.id} className="card-box" style={{background:'#0A0A0A',borderRadius:0,border:'1px solid rgba(255,255,255,0.06)',padding:20}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                        <div>
                          <div style={{fontWeight:600,fontSize:15,color:'#fff',fontFamily:"'Inter',sans-serif"}}>{f.user_name}</div>
                          <div style={{fontSize:12,color:'#888',fontFamily:"'Inter',sans-serif",marginTop:2}}>{f.user_email}</div>
                        </div>
                        <div style={{textAlign:'right'}}>
                          <div style={{fontSize:13,color:'#fff',fontFamily:"'Inter',sans-serif",fontWeight:500,background:'rgba(255,255,255,0.05)',padding:'4px 10px',borderRadius:8,display:'inline-block',marginBottom:6}}>{f.brand_emoji} {f.brand_name}</div>
                          <div style={{fontSize:12,color:'#888',fontFamily:"'Inter',sans-serif"}}>{new Date(f.created_at).toLocaleDateString('en-IN')}</div>
                        </div>
                      </div>
                      <div style={{color:'#F07777',marginBottom:10,fontSize:16}}>{'★'.repeat(f.stars)}{'☆'.repeat(5-f.stars)}</div>
                      {f.chips?.length>0 && (
                        <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:12}}>
                          {f.chips.map(c=><span key={c} style={{fontSize:12,fontWeight:500,background:'rgba(240,119,119,.1)',border:'1px solid rgba(240,119,119,.2)',borderRadius:100,padding:'4px 12px',color:'#F07777',fontFamily:"'Inter',sans-serif"}}>{c}</span>)}
                        </div>
                      )}
                      {f.message && <div style={{fontSize:14,color:'#EDEDED',lineHeight:1.7,fontFamily:"'Inter',sans-serif",background:'rgba(0,0,0,0.2)',padding:'12px 16px',borderRadius:0,border:'1px solid rgba(255,255,255,0.04)'}}>{f.message}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* QR */}
          {tab==='qr' && <QRGenerator brands={brands} onCreated={load}/>}
        </div>
      </div>

      {/* ── MODALS ── */}
      {newCreds && (
        <Modal onClose={()=>setNewCreds(null)} maxWidth={460}>
          <div style={{textAlign:'center',marginBottom:24}}>
            <div style={{color:'#E9B84A',marginBottom:16,display:'flex',justifyContent:'center'}}><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg></div>
            <div style={{fontSize:24,fontWeight:800,marginBottom:8,fontFamily:"'Playfair Display', serif",color:'#fff'}}>Brand Created!</div>
            <div style={{fontSize:14,color:'#888',fontFamily:"'Inter',sans-serif"}}>Share these login credentials securely with the brand owner.</div>
          </div>
          <div style={{background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:16,padding:20,marginBottom:24}}>
            <div style={{fontSize:12,color:'#A1A1AA',marginBottom:12,fontFamily:"'Inter',sans-serif"}}>PORTAL URL: <strong style={{color:'#F5C362',fontFamily:'monospace',fontSize:13}}>{window.location.origin}/brand</strong></div>
            <div style={{fontSize:14,marginBottom:10,fontFamily:"'Inter',sans-serif",display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{color:'#888'}}>Email:</span> <span style={{fontFamily:'monospace',color:'#F5C362',fontWeight:600}}>{newCreds.email}</span>
            </div>
            <div style={{fontSize:14,fontFamily:"'Inter',sans-serif",display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{color:'#888'}}>Password:</span> <span style={{fontFamily:'monospace',color:'#F5C362',fontWeight:600}}>{newCreds.password}</span>
            </div>
          </div>
          <button className="btn primary" style={{width:'100%',justifyContent:'center',padding:'14px',borderRadius:0,fontSize:15,background:'#E9B84A',color:'#000',fontWeight:600}} onClick={()=>{
            navigator.clipboard?.writeText(`ReviewRise Brand Portal\n\nLogin URL: ${window.location.origin}/brand\nEmail: ${newCreds.email}\nPassword: ${newCreds.password}\n\nPlease keep these credentials safe.`)
            alert('Copied to clipboard!')
          }}>📋 Copy Secure Message</button>
        </Modal>
      )}

      {modal==='brand' && (
        <Modal onClose={()=>setModal(null)} maxWidth={640}>
          <AddBrandForm onClose={()=>setModal(null)} onAdd={handleAddBrand}/>
        </Modal>
      )}

      {modal==='edit' && editBrand && (
        <Modal onClose={()=>{setModal(null);setEditBrand(null)}} maxWidth={640}>
          <EditBrandForm brand={editBrand} onClose={()=>{setModal(null);setEditBrand(null)}} onSave={handleEditBrand}/>
        </Modal>
      )}

      {modal==='ad' && (
        <Modal onClose={()=>setModal(null)} maxWidth={560}>
          <div style={{fontSize:28,fontWeight:500,marginBottom:8,fontFamily:"'Playfair Display', serif",color:'#fff',letterSpacing:'-0.02em'}}>Create Ad Campaign</div>
          <div style={{fontSize:14,color:'#888',marginBottom:32,fontFamily:"'Inter',sans-serif"}}>Max 3 active ads allowed on the platform simultaneously.</div>
          {ads.length >= 3 ? (
            <div style={{background:'rgba(240,119,119,.1)',border:'1px solid rgba(240,119,119,.2)',borderRadius:0,padding:'16px',fontSize:14,marginBottom:20,color:'#F07777',fontFamily:"'Inter',sans-serif"}}>
              ⚠ Maximum 3 ads reached. Please pause or edit an existing ad campaign first.
            </div>
          ) : (
            <AdForm onClose={()=>setModal(null)} onAdd={async d=>{await api.createAd(d);load();setModal(null)}} brands={brands}/>
          )}
          {ads.length >= 3 && <button className="btn" style={{width:'100%',justifyContent:'center',padding:'12px',borderRadius:0,background:'rgba(255,255,255,0.05)',color:'#fff',border:'1px solid rgba(255,255,255,0.1)'}} onClick={()=>setModal(null)}>Close</button>}
        </Modal>
      )}

      {modal==='editAd' && editAd && (
        <Modal onClose={()=>{setModal(null);setEditAd(null)}} maxWidth={560}>
          <div style={{fontSize:28,fontWeight:500,marginBottom:32,fontFamily:"'Playfair Display', serif",color:'#fff',letterSpacing:'-0.02em'}}>Edit Ad Campaign</div>
          <AdForm
            initial={editAd}
            brands={brands}
            onClose={()=>{setModal(null);setEditAd(null)}}
            onAdd={async d=>{await api.updateAd(editAd.id,d);load();setModal(null);setEditAd(null)}}
            submitLabel="Save Changes"
          />
        </Modal>
      )}

      {modal==='banner' && (
        <Modal onClose={()=>setModal(null)} maxWidth={560}>
          <div style={{fontSize:28,fontWeight:500,marginBottom:8,fontFamily:"'Playfair Display', serif",color:'#fff',letterSpacing:'-0.02em'}}>Add Promo Banner</div>
          <div style={{fontSize:14,color:'#888',marginBottom:32,fontFamily:"'Inter',sans-serif"}}>Appears in the hero carousel on the consumer app (rotates every 3 seconds).</div>
          <BannerForm onClose={()=>setModal(null)} onAdd={async d=>{await api.createBanner(d);load();setModal(null)}} brands={brands}/>
        </Modal>
      )}

      {modal==='editBanner' && editBanner && (
        <Modal onClose={()=>{setModal(null);setEditBanner(null)}} maxWidth={560}>
          <div style={{fontSize:28,fontWeight:500,marginBottom:32,fontFamily:"'Playfair Display', serif",color:'#fff',letterSpacing:'-0.02em'}}>Edit Promo Banner</div>
          <BannerForm
            initial={editBanner}
            brands={brands}
            onClose={()=>{setModal(null);setEditBanner(null)}}
            onAdd={async d=>{await api.updateBanner(editBanner.id,d);load();setModal(null);setEditBanner(null)}}
            submitLabel="Save Changes"
          />
        </Modal>
      )}

      {confirm && (
        <Modal onClose={()=>setConfirm(null)} maxWidth={420}>
          {confirm==='RESET_ALL' ? (
            <>
              <div style={{textAlign:'center',marginBottom:24}}>
                <div style={{color:'#F07777',marginBottom:16,display:'flex',justifyContent:'center'}}><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2v2"></path></svg></div>
                <div style={{fontSize:22,fontWeight:800,marginBottom:10,fontFamily:"'Playfair Display', serif",color:'#F07777'}}>Danger: Wipe Database?</div>
                <div style={{fontSize:14,color:'#A1A1AA',lineHeight:1.7,fontFamily:"'Inter',sans-serif"}}>
                  This will permanently delete all brands, customers, reviews, coupons, and ads.<br/>
                  <strong style={{color:'#3DD68C',marginTop:8,display:'block'}}>Your super admin account will remain safe.</strong>
                </div>
              </div>
              <div style={{display:'flex',gap:12}}>
                <button className="btn danger" style={{flex:1,justifyContent:'center',padding:14,fontSize:14,borderRadius:0,background:'rgba(240,119,119,0.15)',border:'1px solid rgba(240,119,119,0.3)',color:'#F07777'}} disabled={resetting} onClick={handleResetAll}>
                  {resetting?'Wiping...':'Yes, Delete Everything'}
                </button>
                <button className="btn" style={{flex:1,justifyContent:'center',padding:14,borderRadius:0,background:'rgba(255,255,255,0.05)',color:'#fff',border:'1px solid rgba(255,255,255,0.1)'}} onClick={()=>setConfirm(null)}>Cancel</button>
              </div>
            </>
          ) : (
            <>
              <div style={{textAlign:'center',marginBottom:24}}>
                <div style={{color:'#fff',marginBottom:16,display:'flex',justifyContent:'center'}}><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>
                <div style={{fontSize:20,fontWeight:800,marginBottom:10,fontFamily:"'Playfair Display', serif",color:'#fff'}}>Remove Brand?</div>
                <div style={{fontSize:14,color:'#888',lineHeight:1.7,fontFamily:"'Inter',sans-serif"}}>
                  Permanently deletes this brand and all its associated data (reviews, coupons, etc.). This cannot be undone.
                </div>
              </div>
              <div style={{display:'flex',gap:12}}>
                <button className="btn danger" style={{flex:1,justifyContent:'center',padding:14,borderRadius:0,background:'rgba(240,119,119,0.15)',border:'1px solid rgba(240,119,119,0.3)',color:'#F07777'}} disabled={deleting===confirm} onClick={()=>handleDelete(confirm)}>
                  {deleting===confirm?'Removing...':'Yes, Remove'}
                </button>
                <button className="btn" style={{flex:1,justifyContent:'center',padding:14,borderRadius:0,background:'rgba(255,255,255,0.05)',color:'#fff',border:'1px solid rgba(255,255,255,0.1)'}} onClick={()=>setConfirm(null)}>Cancel</button>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}

// ── QR Generator ────────────────────────────────────────────────
function QRGenerator({ brands, onCreated }) {
  const [brandId, setBrandId] = useState(brands[0]?.id||'')
  const [label,   setLabel]   = useState('Main Entrance')
  const [done,    setDone]    = useState(false)
  const brand  = brands.find(b=>b.id===brandId)
  const url    = `${window.location.origin}/review?brand=${brandId}&t=${encodeURIComponent(label)}`
  const qrImg  = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}&margin=10`

  if (!brands.length) return <div style={{textAlign:'center',padding:60,color:'#888',fontFamily:"'Inter',sans-serif"}}>Add brands first to generate QR codes.</div>
  return (
    <div className="fade" style={{display:'grid',gridTemplateColumns:'1.2fr 0.8fr',gap:32,alignItems:'start'}}>
      <div className="card-box" style={{background:'#0A0A0A',backdropFilter:'blur(10px)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:0}}>
        <div style={{fontWeight:800,fontSize:18,marginBottom:24,fontFamily:"'Playfair Display', serif",color:'#fff'}}>QR Code Details</div>
        <div className="form-row">
          <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Select Brand</label>
          <select className="input" style={{padding:'14px 16px',borderRadius:0,fontSize:15}} value={brandId} onChange={e=>{setBrandId(e.target.value);setDone(false)}}>
            {brands.map(b=><option key={b.id} value={b.id}>{b.emoji} {b.name}</option>)}
          </select>
        </div>
        <div className="form-row">
          <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Table / Location Label</label>
          <input className="input" style={{padding:'14px 16px',borderRadius:0,fontSize:15}} value={label} onChange={e=>{setLabel(e.target.value);setDone(false)}} placeholder="e.g. Table 4, Counter 1..."/>
        </div>
        <div className="form-row">
          <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Scan Destination URL</label>
          <div style={{fontFamily:'monospace',fontSize:12,color:'#F5C362',background:'rgba(245,195,98,0.06)',border:'1px dashed rgba(245,195,98,0.2)',padding:'12px 16px',borderRadius:0,wordBreak:'break-all'}}>{url}</div>
        </div>
        {brand?.google_place_id && (
          <div className="form-row">
            <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Target Google Place ID</label>
            <div style={{fontFamily:'monospace',fontSize:13,color:'#3DD68C',background:'rgba(61,214,140,0.06)',border:'1px solid rgba(61,214,140,0.2)',padding:'10px 16px',borderRadius:0,display:'inline-block'}}>{brand.google_place_id}</div>
          </div>
        )}
        <div style={{display:'flex',gap:12,marginTop:24}}>
          <button className="btn primary" style={{flex:1,justifyContent:'center',padding:'14px',borderRadius:0,fontSize:14,background:'#E9B84A',color:'#000',fontWeight:600}} onClick={async()=>{await api.createQR({brand_id:brandId,table_label:label});setDone(true);onCreated()}}>
            💾 Save QR to Database
          </button>
          <button className="btn" style={{flex:1,justifyContent:'center',padding:'14px',borderRadius:0,background:'rgba(255,255,255,0.05)',color:'#fff',border:'1px solid rgba(255,255,255,0.1)'}} onClick={()=>{const a=document.createElement('a');a.href=qrImg;a.download=`QR-${brand?.name}-${label}.png`;a.click()}}>
            ⬇ Download Image
          </button>
        </div>
        {done && <div style={{marginTop:16,padding:'12px 16px',background:'rgba(61,214,140,0.1)',border:'1px solid rgba(61,214,140,0.2)',borderRadius:0,fontSize:13,color:'#3DD68C',fontWeight:600,fontFamily:"'Inter',sans-serif",display:'flex',alignItems:'center',gap:8}}>
          <span style={{width:8,height:8,borderRadius:'50%',background:'currentColor'}}/> Successfully saved to database!
        </div>}
      </div>
      <div style={{background:'linear-gradient(180deg,#ffffff,#f8f9fa)',borderRadius:0,padding:40,display:'flex',flexDirection:'column',alignItems:'center',gap:16,boxShadow:'0 24px 48px rgba(0,0,0,.4)'}}>
        <div style={{fontSize:12,color:'#888',textTransform:'uppercase',letterSpacing:'.15em',fontWeight:800,fontFamily:"'Inter',sans-serif"}}>ReviewRise</div>
        <div style={{background:'#fff',padding:12,borderRadius:16,boxShadow:'0 8px 24px rgba(0,0,0,0.1)'}}>
          <img src={qrImg} alt="QR" width={200} height={200} style={{borderRadius:8,display:'block'}}/>
        </div>
        <div style={{fontWeight:900,color:'#111',fontSize:20,fontFamily:"'Playfair Display', serif",marginTop:8}}>{brand?.name}</div>
        <div style={{fontSize:13,color:'#666',fontFamily:"'Inter',sans-serif",fontWeight:500}}>📍 {label}</div>
        <div style={{background:'linear-gradient(135deg,#fff3d6,#ffe082)',borderRadius:16,padding:'12px 24px',textAlign:'center',border:'2px solid #F5C362',width:'100%',marginTop:8,boxShadow:'0 8px 16px rgba(245,195,98,0.2)'}}>
          <div style={{fontSize:11,color:'#a07010',marginBottom:4,fontWeight:800,textTransform:'uppercase',letterSpacing:'.05em'}}>Scan & Earn</div>
          <div style={{fontWeight:900,fontSize:22,color:'#d89e34',fontFamily:"'Playfair Display', serif",letterSpacing:'-0.02em'}}>{brand?.reward_offer||'20% OFF'}</div>
        </div>
        <div style={{fontSize:11,color:'#aaa',textAlign:'center',marginTop:8,fontFamily:"'Inter',sans-serif",lineHeight:1.6}}>Scan Code → Post Review on Google → Instant Reward Unlocked</div>
      </div>
    </div>
  )
}

// ── Edit Brand Form ─────────────────────────────────────────────
function EditBrandForm({ brand, onClose, onSave }) {
  const EMOJIS = ['🏪','🍛','☕','💈','🍕','🏋️','👗','💊','🍰','🍣','🥐','🍔','🎂','🛍️','🍷','🌮','🏨','💻','📚','🎮']
  const [f, setF] = useState({
    name:                brand.name||'',
    category:            brand.category||'',
    emoji:               brand.emoji||'🏪',
    location:            brand.location||'',
    plan:                brand.plan||'Starter',
    google_place_id:     brand.google_place_id||'',
    reward_offer:        brand.reward_offer||'20% OFF',
    reward_min_order:    String(brand.reward_min_order||500),
    coupon_validity_days:String(brand.coupon_validity_days||30),
    owner_name:          brand.owner_name||'',
    owner_email:         brand.owner_email||'',
    owner_phone:         brand.owner_phone||'',
    new_password:        '',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const s = k => v => setF(p=>({...p,[k]:v}))

  const handleSave = async () => {
    if (!f.name.trim()) { setError('Brand name is required'); return }
    setLoading(true); setError('')
    try {
      const payload = { ...f }
      if (!payload.new_password) delete payload.new_password
      await onSave(payload)
    } catch(e) { setError(e.message); setLoading(false) }
  }

  return (
    <>
      <div style={{fontSize:22,fontWeight:800,marginBottom:6,fontFamily:"'Playfair Display', serif",color:'#fff'}}>Edit Brand</div>
      <div style={{fontSize:14,color:'#888',marginBottom:24,fontFamily:"'Inter',sans-serif"}}>{brand.name}</div>

      {error && <div style={{background:'rgba(240,119,119,.08)',border:'1px solid rgba(240,119,119,.2)',borderRadius:0,padding:'12px 16px',fontSize:13,color:'#F07777',marginBottom:20,fontFamily:"'Inter',sans-serif"}}>⚠ {error}</div>}

      <div style={{fontSize:12,fontWeight:800,color:'#A1A1AA',textTransform:'uppercase',letterSpacing:'.1em',marginBottom:16,fontFamily:"'Inter',sans-serif"}}>Brand Information</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 100px',gap:'0 16px'}}>
        <div className="form-row"><label className="label">Brand Name *</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.name} onChange={e=>s('name')(e.target.value)}/></div>
        <div className="form-row"><label className="label">Icon</label>
          <select className="input" value={f.emoji} onChange={e=>s('emoji')(e.target.value)} style={{fontSize:24,textAlign:'center',padding:'8px',borderRadius:10}}>
            {EMOJIS.map(e=><option key={e} value={e}>{e}</option>)}
          </select>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0 16px'}}>
        <div className="form-row"><label className="label">Category</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.category} onChange={e=>s('category')(e.target.value)}/></div>
        <div className="form-row"><label className="label">Plan</label>
          <select className="input" style={{padding:'12px',borderRadius:10}} value={f.plan} onChange={e=>s('plan')(e.target.value)}><option>Starter</option><option>Pro</option></select>
        </div>
      </div>
      <div className="form-row"><label className="label">Location</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.location} onChange={e=>s('location')(e.target.value)}/></div>
      <div className="form-row">
        <label className="label">Google Place ID <span style={{fontWeight:400,color:'#888',textTransform:'none'}}>(for GMB api)</span></label>
        <input className="input" style={{padding:'12px',borderRadius:10,fontFamily:'monospace',fontSize:13}} value={f.google_place_id} onChange={e=>s('google_place_id')(e.target.value)} placeholder="ChIJN1t_tDeuEmsRUsoy"/>
      </div>

      <div style={{height:1,background:'rgba(255,255,255,0.06)',margin:'20px 0 24px'}}/>
      <div style={{fontSize:12,fontWeight:800,color:'#A1A1AA',textTransform:'uppercase',letterSpacing:'.1em',marginBottom:16,fontFamily:"'Inter',sans-serif"}}>Reward Configuration</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'0 16px'}}>
        <div className="form-row"><label className="label">Offer</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.reward_offer} onChange={e=>s('reward_offer')(e.target.value)}/></div>
        <div className="form-row"><label className="label">Min (₹)</label><input className="input" style={{padding:'12px',borderRadius:10}} type="number" value={f.reward_min_order} onChange={e=>s('reward_min_order')(e.target.value)}/></div>
        <div className="form-row"><label className="label">Valid Days</label><input className="input" style={{padding:'12px',borderRadius:10}} type="number" value={f.coupon_validity_days} onChange={e=>s('coupon_validity_days')(e.target.value)}/></div>
      </div>

      <div style={{height:1,background:'rgba(255,255,255,0.06)',margin:'20px 0 24px'}}/>
      <div style={{fontSize:12,fontWeight:800,color:'#A1A1AA',textTransform:'uppercase',letterSpacing:'.1em',marginBottom:16,fontFamily:"'Inter',sans-serif"}}>Brand Owner Credentials</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0 16px'}}>
        <div className="form-row"><label className="label">Owner Name</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.owner_name} onChange={e=>s('owner_name')(e.target.value)}/></div>
        <div className="form-row"><label className="label">Email Address</label><input className="input" style={{padding:'12px',borderRadius:10}} type="email" value={f.owner_email} onChange={e=>s('owner_email')(e.target.value)}/></div>
        <div className="form-row"><label className="label">Phone Number</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.owner_phone} onChange={e=>s('owner_phone')(e.target.value)}/></div>
        <div className="form-row">
          <label className="label">New Password <span style={{fontWeight:400,color:'#888',textTransform:'none'}}>(blank to keep)</span></label>
          <input className="input" style={{padding:'12px',borderRadius:10}} type="password" value={f.new_password} onChange={e=>s('new_password')(e.target.value)} placeholder="••••••••"/>
        </div>
      </div>

      <div style={{display:'flex',gap:12,marginTop:16}}>
        <button className="btn primary" style={{flex:2,justifyContent:'center',padding:'14px',fontSize:14,borderRadius:0}} disabled={loading} onClick={handleSave}>
          {loading?'Saving...':'✓ Save Brand Settings'}
        </button>
        <button className="btn" style={{flex:1,justifyContent:'center',padding:'14px',borderRadius:0,background:'rgba(255,255,255,0.05)',color:'#fff',border:'1px solid rgba(255,255,255,0.1)'}} onClick={onClose}>Cancel</button>
      </div>
    </>
  )
}

// ── Add Brand Form ──────────────────────────────────────────────
function AddBrandForm({ onClose, onAdd }) {
  const EMOJIS = ['🏪','🍛','☕','💈','🍕','🏋️','👗','💊','🍰','🍣','🥐','🍔','🎂','🛍️','🍷','🌮','🏨','💻','📚','🎮']
  const [f,setF]=useState({name:'',category:'',emoji:'🏪',location:'',plan:'Starter',google_place_id:'',reward_offer:'20% OFF',reward_min_order:'500',coupon_validity_days:'30',owner_name:'',owner_email:'',owner_phone:'',owner_password:'Brand@123'})
  const [loading,setLoading]=useState(false)
  const [error,  setError  ]=useState('')
  const s = k => v => setF(p=>({...p,[k]:v}))
  return (
    <>
      <div style={{fontSize:28,fontWeight:500,marginBottom:8,fontFamily:"'Playfair Display', serif",color:'#fff',letterSpacing:'-0.02em'}}>Add New Brand</div>
      <div style={{fontSize:14,color:'#888',marginBottom:32,fontFamily:"'Inter',sans-serif"}}>Creates brand entity and owner dashboard login in one step.</div>
      {error && <div style={{background:'rgba(240,119,119,.08)',border:'1px solid rgba(240,119,119,.2)',borderRadius:0,padding:'12px 16px',fontSize:13,color:'#F07777',marginBottom:20,fontFamily:"'Inter',sans-serif"}}>⚠ {error}</div>}
      
      <div style={{fontSize:11,fontWeight:700,color:'#A1A1AA',textTransform:'uppercase',letterSpacing:'.15em',marginBottom:20,fontFamily:"'Inter',sans-serif",display:'flex',alignItems:'center',gap:12}}>
        Brand Information <div style={{flex:1,height:1,background:'linear-gradient(90deg, rgba(255,255,255,0.06), transparent)'}}/>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 100px',gap:'0 16px'}}>
        <div className="form-row"><label className="label">Brand Name *</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.name} onChange={e=>s('name')(e.target.value)} placeholder="e.g. The Spice Garden" autoFocus/></div>
        <div className="form-row"><label className="label">Icon</label>
          <select className="input" value={f.emoji} onChange={e=>s('emoji')(e.target.value)} style={{fontSize:24,textAlign:'center',padding:'8px',borderRadius:10}}>
            {EMOJIS.map(e=><option key={e} value={e}>{e}</option>)}
          </select>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0 16px'}}>
        <div className="form-row"><label className="label">Category</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.category} onChange={e=>s('category')(e.target.value)} placeholder="Restaurant, Café..."/></div>
        <div className="form-row"><label className="label">Subscription Plan</label><select className="input" style={{padding:'12px',borderRadius:10}} value={f.plan} onChange={e=>s('plan')(e.target.value)}><option>Starter</option><option>Pro</option></select></div>
      </div>
      <div className="form-row"><label className="label">Location</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.location} onChange={e=>s('location')(e.target.value)} placeholder="City, Area"/></div>
      <div className="form-row">
        <label className="label">Google Place ID</label>
        <input className="input" style={{padding:'12px',borderRadius:10,fontFamily:'monospace',fontSize:13}} value={f.google_place_id} onChange={e=>s('google_place_id')(e.target.value)} placeholder="ChIJN1t_tDeuEmsRUsoy"/>
      </div>
      
      <div style={{height:24}}/>
      <div style={{fontSize:11,fontWeight:700,color:'#A1A1AA',textTransform:'uppercase',letterSpacing:'.15em',marginBottom:20,fontFamily:"'Inter',sans-serif",display:'flex',alignItems:'center',gap:12}}>
        Reward Configuration <div style={{flex:1,height:1,background:'linear-gradient(90deg, rgba(255,255,255,0.06), transparent)'}}/>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'0 16px'}}>
        <div className="form-row"><label className="label">Offer</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.reward_offer} onChange={e=>s('reward_offer')(e.target.value)} placeholder="20% OFF"/></div>
        <div className="form-row"><label className="label">Min (₹)</label><input className="input" style={{padding:'12px',borderRadius:10}} type="number" value={f.reward_min_order} onChange={e=>s('reward_min_order')(e.target.value)}/></div>
        <div className="form-row"><label className="label">Valid Days</label><input className="input" style={{padding:'12px',borderRadius:10}} type="number" value={f.coupon_validity_days} onChange={e=>s('coupon_validity_days')(e.target.value)}/></div>
      </div>
      
      <div style={{height:24}}/>
      <div style={{fontSize:11,fontWeight:700,color:'#A1A1AA',textTransform:'uppercase',letterSpacing:'.15em',marginBottom:20,fontFamily:"'Inter',sans-serif",display:'flex',alignItems:'center',gap:12}}>
        Brand Owner Credentials <div style={{flex:1,height:1,background:'linear-gradient(90deg, rgba(255,255,255,0.06), transparent)'}}/>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0 16px'}}>
        <div className="form-row"><label className="label">Owner Name *</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.owner_name} onChange={e=>s('owner_name')(e.target.value)} placeholder="John Smith"/></div>
        <div className="form-row"><label className="label">Email Address *</label><input className="input" style={{padding:'12px',borderRadius:10}} type="email" value={f.owner_email} onChange={e=>s('owner_email')(e.target.value)} placeholder="owner@brand.com"/></div>
        <div className="form-row"><label className="label">Phone Number</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.owner_phone} onChange={e=>s('owner_phone')(e.target.value)} placeholder="+91 98765 43210"/></div>
        <div className="form-row"><label className="label">Temporary Password</label><input className="input" style={{padding:'12px',borderRadius:10}} value={f.owner_password} onChange={e=>s('owner_password')(e.target.value)} placeholder="Brand@123"/></div>
      </div>
      
      <div style={{display:'flex',gap:12,marginTop:32}}>
        <button className="btn primary" style={{flex:2,justifyContent:'center',padding:'16px',fontSize:14,borderRadius:0,border:'none',background:'#E9B84A',color:'#000',fontWeight:600,letterSpacing:'0.02em'}} disabled={loading} onClick={async()=>{
          if (!f.name.trim()) { setError('Brand name is required'); return }
          if (!f.owner_email.trim()) { setError('Owner email is required'); return }
          if (!f.owner_name.trim()) { setError('Owner name is required'); return }
          setLoading(true); setError('')
          try { await onAdd(f) }
          catch(e) { setError(e.message); setLoading(false) }
        }}>{loading?'Creating...':'Create New Brand'}</button>
        <button className="btn" style={{flex:1,justifyContent:'center',padding:'16px',borderRadius:0,background:'rgba(255,255,255,0.03)',color:'#fff',border:'1px solid rgba(255,255,255,0.08)',transition:'background 0.2s'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.06)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.03)'} onClick={onClose}>Cancel</button>
      </div>
    </>
  )
}

function ImageUploadField({ label, value, onChange, height=80 }) {
  const [uploading, setUploading] = useState(false)
  const [tab, setTab] = useState(value?.startsWith('http') || !value ? 'url' : 'url')
  const fileRef = useRef(null)

  const handleFile = async (file) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { alert('File too large. Max 5MB.'); return }
    setUploading(true)
    try {
      const reader = new FileReader()
      reader.onload = (e) => { onChange(e.target.result); setUploading(false) }
      reader.onerror = () => { alert('Failed to read file'); setUploading(false) }
      reader.readAsDataURL(file)
    } catch(e) { alert(e.message); setUploading(false) }
  }

  return (
    <div className="form-row">
      {label && <label className="label">{label}</label>}
      <div style={{display:'flex',gap:0,marginBottom:16,background:'rgba(0,0,0,0.5)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:0}}>
        {['url','upload'].map(t=>(
          <button key={t} onClick={()=>setTab(t)}
            style={{flex:1,padding:'12px',background:tab===t?'rgba(233,184,74,0.08)':'transparent',border:'none',color:tab===t?'#E9B84A':'#888',fontSize:11,fontWeight:700,cursor:'pointer',fontFamily:"'Inter',sans-serif",textTransform:'uppercase',letterSpacing:'.08em',transition:'all .2s'}}>
            {t==='url'?'🔗 Paste URL':'📁 Upload File'}
          </button>
        ))}
      </div>
      {tab==='url' ? (
        <input className="input" style={{padding:'12px',borderRadius:10}} placeholder="https://... direct image URL"
          value={value?.startsWith('data:') ? '' : (value||'')}
          onChange={e=>onChange(e.target.value)}/>
      ) : (
        <div
          onClick={()=>fileRef.current?.click()}
          onDragOver={e=>e.preventDefault()}
          onDrop={e=>{e.preventDefault();handleFile(e.dataTransfer.files[0])}}
          style={{border:'2px dashed rgba(245,195,98,.3)',borderRadius:0,padding:'32px 20px',textAlign:'center',cursor:'pointer',background:'rgba(245,195,98,.03)',transition:'all .2s'}}
          onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(245,195,98,.6)'}
          onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(245,195,98,.3)'}>
          <div style={{display:'flex',justifyContent:'center',marginBottom:8}}>{Icons.camera}</div>
          <div style={{fontSize:14,color:'#EDEDED',fontWeight:600,fontFamily:"'Inter',sans-serif",marginBottom:4}}>
            {uploading ? 'Processing Image...' : 'Click to browse or drag & drop'}
          </div>
          <div style={{fontSize:12,color:'#888',fontFamily:"'Inter',sans-serif"}}>JPG, PNG, WebP · Max 5MB</div>
          <input ref={fileRef} type="file" accept="image/*" style={{display:'none'}}
            onChange={e=>handleFile(e.target.files[0])}/>
        </div>
      )}
      {value && (
        <div style={{position:'relative',marginTop:12,borderRadius:0,overflow:'hidden',border:'1px solid rgba(255,255,255,0.1)'}}>
          <img src={value} alt="" style={{width:'100%',height,objectFit:'cover',display:'block'}}
            onError={e=>e.target.style.display='none'}/>
          <button onClick={()=>onChange('')}
            style={{position:'absolute',top:8,right:8,background:'rgba(0,0,0,.7)',border:'none',borderRadius:'50%',width:28,height:28,color:'white',cursor:'pointer',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(4px)'}}>
            ✕
          </button>
        </div>
      )}
    </div>
  )
}

function AdForm({ onClose, onAdd, brands, initial, submitLabel='Create Campaign' }) {
  const [f,setF] = useState({
    brand_id:    initial?.brand_id    || brands[0]?.id || '',
    title:       initial?.title       || '',
    description: initial?.description || '',
    image_url:   initial?.image_url   || '',
    video_url:   initial?.video_url   || '',
  })
  const [saving,  setSaving]  = useState(false)
  const [mediaTab,setMediaTab]= useState(initial?.video_url ? 'video' : 'image')

  const ytId = (url) => {
    const m = url?.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?\s]{11})/)
    return m ? m[1] : null
  }

  return (
    <>
      <div className="form-row"><label className="label">Target Brand</label>
        <select className="input" style={{padding:'12px',borderRadius:10}} value={f.brand_id} onChange={e=>setF(p=>({...p,brand_id:e.target.value}))}>
          {brands.map(b=><option key={b.id} value={b.id}>{b.emoji} {b.name}</option>)}
        </select>
      </div>
      <div className="form-row"><label className="label">Campaign Headline</label>
        <input className="input" style={{padding:'12px',borderRadius:10}} placeholder="e.g. Summer Special — 30% OFF" value={f.title} onChange={e=>setF(p=>({...p,title:e.target.value}))}/>
      </div>
      <div className="form-row"><label className="label">Description / Subtext</label>
        <textarea className="input" style={{height:80,resize:'none',padding:'12px',borderRadius:10}} placeholder="Short promotional text shown beneath the media..." value={f.description} onChange={e=>setF(p=>({...p,description:e.target.value}))}/>
      </div>

      <div className="form-row">
        <label className="label">Ad Media Content</label>
        <div style={{display:'flex',gap:0,marginBottom:16,background:'rgba(0,0,0,0.5)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:0}}>
          {[{id:'image',lbl:'🖼 Image Upload'},{id:'video',lbl:'▶ YouTube Link'}].map(t=>(
            <button key={t.id} onClick={()=>setMediaTab(t.id)}
              style={{flex:1,padding:'12px',background:mediaTab===t.id?'rgba(233,184,74,0.08)':'transparent',border:'none',color:mediaTab===t.id?'#E9B84A':'#888',fontSize:11,fontWeight:700,cursor:'pointer',fontFamily:"'Inter',sans-serif",textTransform:'uppercase',letterSpacing:'.08em',transition:'all .2s'}}>
              {t.lbl}
            </button>
          ))}
        </div>
        {mediaTab==='image' ? (
          <ImageUploadField label="" value={f.image_url} onChange={v=>setF(p=>({...p,image_url:v}))} height={140}/>
        ) : (
          <div style={{background:'rgba(255,255,255,0.02)',padding:16,borderRadius:0,border:'1px solid rgba(255,255,255,0.05)'}}>
            <input className="input" style={{padding:'12px',borderRadius:10}} placeholder="https://youtube.com/watch?v=..."
              value={f.video_url} onChange={e=>setF(p=>({...p,video_url:e.target.value}))}/>
            <div style={{fontSize:12,color:'#888',marginTop:8,fontFamily:"'Inter',sans-serif"}}>Paste any public YouTube link. It will embed cleanly into the ad card.</div>
            {ytId(f.video_url) && (
              <div style={{marginTop:16,borderRadius:0,overflow:'hidden',aspectRatio:'16/9',border:'1px solid rgba(255,255,255,0.1)'}}>
                <iframe width="100%" height="100%" style={{border:'none',display:'block'}}
                  src={`https://www.youtube.com/embed/${ytId(f.video_url)}?autoplay=0&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen title="preview"/>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{display:'flex',gap:12,marginTop:32}}>
        <button className="btn primary" style={{flex:2,justifyContent:'center',padding:'16px',borderRadius:0,fontSize:14,border:'none',background:'#E9B84A',color:'#000',fontWeight:600,letterSpacing:'0.02em'}} disabled={saving}
          onClick={async()=>{setSaving(true);try{await onAdd(f)}catch(e){alert(e.message)}setSaving(false)}}>
          {saving?'Saving...':submitLabel}
        </button>
        <button className="btn" style={{flex:1,justifyContent:'center',padding:'16px',borderRadius:0,background:'rgba(255,255,255,0.03)',color:'#fff',border:'1px solid rgba(255,255,255,0.08)',transition:'background 0.2s'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.06)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.03)'} onClick={onClose}>Cancel</button>
      </div>
    </>
  )
}

function BannerForm({ onClose, onAdd, brands, initial, submitLabel='Save Banner' }) {
  const [f,setF] = useState({
    brand_id:  initial?.brand_id  || brands[0]?.id || '',
    title:     initial?.title     || '',
    subtitle:  initial?.subtitle  || '',
    image_url: initial?.image_url || '',
  })
  const [saving, setSaving] = useState(false)
  return (
    <>
      <div style={{background:'linear-gradient(135deg,rgba(245,195,98,0.05),transparent)',border:'1px solid rgba(245,195,98,.2)',borderRadius:0,padding:'16px',fontSize:13,color:'#A1A1AA',marginBottom:20,lineHeight:1.7,fontFamily:"'Inter',sans-serif"}}>
        <strong style={{color:'#F5C362',display:'block',marginBottom:4}}>📐 Recommended aspect ratio: 2.4:1 (e.g. 1200×500px)</strong>
        Supports JPG, PNG, WebP up to 5MB. Banners rotate automatically every 3 seconds on the consumer discovery page.
      </div>
      <div className="form-row"><label className="label">Target Brand</label>
        <select className="input" style={{padding:'12px',borderRadius:10}} value={f.brand_id} onChange={e=>setF(p=>({...p,brand_id:e.target.value}))}>
          {brands.map(b=><option key={b.id} value={b.id}>{b.emoji} {b.name}</option>)}
        </select>
      </div>
      <div className="form-row"><label className="label">Headline Text</label>
        <input className="input" style={{padding:'12px',borderRadius:10}} placeholder="e.g. Get 30% OFF this weekend only!" value={f.title} onChange={e=>setF(p=>({...p,title:e.target.value}))}/>
      </div>
      <div className="form-row"><label className="label">Sub-text <span style={{color:'#888',fontWeight:400}}>(optional)</span></label>
        <input className="input" style={{padding:'12px',borderRadius:10}} placeholder="e.g. Valid till Sunday · Min ₹500" value={f.subtitle} onChange={e=>setF(p=>({...p,subtitle:e.target.value}))}/>
      </div>
      
      <div style={{marginTop:8}}>
        <ImageUploadField label="Banner Background Image" value={f.image_url} onChange={v=>setF(p=>({...p,image_url:v}))} height={160}/>
      </div>
      
      <div style={{display:'flex',gap:12,marginTop:32}}>
        <button className="btn primary" style={{flex:2,justifyContent:'center',padding:'16px',borderRadius:0,fontSize:14,border:'none',background:'#E9B84A',color:'#000',fontWeight:600,letterSpacing:'0.02em'}} disabled={saving}
          onClick={async()=>{setSaving(true);try{await onAdd(f)}catch(e){alert(e.message)}setSaving(false)}}>
          {saving?'Saving...':submitLabel}
        </button>
        <button className="btn" style={{flex:1,justifyContent:'center',padding:'16px',borderRadius:0,background:'rgba(255,255,255,0.03)',color:'#fff',border:'1px solid rgba(255,255,255,0.08)',transition:'background 0.2s'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.06)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.03)'} onClick={onClose}>Cancel</button>
      </div>
    </>
  )
}
