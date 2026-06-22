import { useState, useEffect } from 'react'
import Sidebar from './Sidebar.jsx'
import * as api from '../api.js'

export default function BrandDashboard({ user, onLogout }) {
  const [tab,      setTab]      = useState('coupons')
  const [brand,    setBrand]    = useState(()=>{ try{return JSON.parse(localStorage.getItem('rr_brand'))}catch{return null} })
  const [coupons,  setCoupons]  = useState([])
  const [reviews,  setReviews]  = useState([])
  const [feedback, setFeedback] = useState([])
  const [stats,    setStats]    = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [err,      setErr]      = useState('')

  const load = async () => {
    setLoading(true); setErr('')
    try {
      // Find this user's brand
      let myBrand = brand
      if (!myBrand) {
        const all = await api.getAllBrands()
        myBrand = all.find(b => b.owner_email?.toLowerCase() === user?.email?.toLowerCase()) || all[0]
        if (myBrand) { setBrand(myBrand); localStorage.setItem('rr_brand', JSON.stringify(myBrand)) }
      }
      if (!myBrand) { setErr('No brand linked to your account. Contact super admin.'); setLoading(false); return }

      const [cp, rv, fb, st] = await Promise.all([
        api.getBrandCoupons(myBrand.id),
        api.getBrandReviews(myBrand.id),
        api.getBrandFeedback(myBrand.id),
        api.getBrandStats(myBrand.id),
      ])
      setCoupons(cp); setReviews(rv); setFeedback(fb); setStats(st)
    } catch(e) { setErr(e.message) }
    setLoading(false)
  }

  useEffect(()=>{ load() },[])

  const unread = feedback.filter(f=>!f.is_read).length

  const TABS = [
    {id:'overview', icon:'📊', label:'Overview'},
    {id:'reviews',  icon:'⭐', label:'Google Reviews'},
    {id:'feedback', icon:'💬', label:'Private Feedback', badge:unread},
    {id:'coupons',  icon:'🎟️', label:'Coupon Manager'},
    {id:'settings', icon:'⚙️', label:'Settings'},
  ]

  if (loading) return (
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'100vh',color:'#888',background:'#0A0A0A'}}>
      <div style={{width:32,height:32,borderRadius:'50%',border:'3px solid rgba(245,195,98,.2)',borderTopColor:'#F5C362',animation:'spin 1s linear infinite',marginBottom:16}}/>
      <div style={{fontFamily:"'Inter',sans-serif",fontSize:14,fontWeight:500}}>Loading Brand Portal...</div>
    </div>
  )
  if (err) return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',flexDirection:'column',gap:16,background:'#0A0A0A'}}>
      <div style={{fontSize:48}}>⚠️</div>
      <div style={{color:'#F07777',fontSize:15,fontFamily:"'Inter',sans-serif",padding:'16px 24px',background:'rgba(240,119,119,.08)',borderRadius:12,border:'1px solid rgba(240,119,119,.2)'}}>{err}</div>
      <button className="btn primary" onClick={load}>Retry Connection</button>
    </div>
  )

  return (
    <div className="dash-layout fade">
      <Sidebar
        logo={{title:'ReviewRise',sub:'BRAND PORTAL'}}
        profile={{avatar:brand?.emoji||'🏪', name:brand?.name||'Brand', role:'Business Owner'}}
        nav={TABS.map(t=>({...t,active:tab===t.id,onClick:()=>setTab(t.id)}))}
        footer={brand?.location||''}
        onLogout={onLogout}
      />
      <div className="main-area" style={{position:'relative'}}>
        {/* Background ambient glow */}
        <div style={{position:'absolute',top:'-10%',right:'-10%',width:'600px',height:'600px',borderRadius:'50%',background:'radial-gradient(circle,rgba(245,195,98,.03),transparent 70%)',pointerEvents:'none'}}/>
        
        <div className="topbar" style={{background:'rgba(10,10,10,0.75)',backdropFilter:'blur(20px)',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
          <div className="topbar-l">
            <div className="t1" style={{color:'#fff'}}>{TABS.find(t=>t.id===tab)?.label}</div>
            <div className="t2" style={{fontFamily:"'Inter',sans-serif"}}>{brand?.name} · {brand?.location}</div>
          </div>
          <div className="topbar-r" style={{background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:100,padding:'6px 14px',display:'flex',alignItems:'center',gap:8}}>
            <span style={{fontSize:12,color:'#888',fontFamily:"'Inter',sans-serif"}}>Google Rating:</span>
            <span style={{fontSize:14,fontWeight:700,color:'#F5C362',fontFamily:"'Inter',sans-serif",display:'flex',alignItems:'center',gap:4}}>
              ★ {brand?.google_rating}
            </span>
          </div>
        </div>
        <div className="content-area" style={{position:'relative',zIndex:1}}>
          {tab==='overview'  && <Overview brand={brand} stats={stats}/>}
          {tab==='reviews'   && <Reviews reviews={reviews} reload={load}/>}
          {tab==='feedback'  && <Feedback feedback={feedback} reload={load}/>}
          {tab==='coupons'   && <Coupons brand={brand} coupons={coupons} reload={load}/>}
          {tab==='settings'  && <Settings brand={brand} reload={load}/>}
        </div>
      </div>
    </div>
  )
}

function Overview({ brand, stats }) {
  return (
    <div className="fade">
      <div className="stat-row" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
        {[
          {val:brand?.total_reviews||0, lbl:'Google Reviews', color:'#F5C362'},
          {val:'★ '+(brand?.google_rating||0), lbl:'Current Rating', color:'#3DD68C'},
          {val:stats?.coupons?.active||0, lbl:'Active Coupons', color:'#6AA3F8'},
          {val:stats?.coupons?.redeemed||0, lbl:'Redeemed', color:'#B47CFF'},
        ].map(s=>(
          <div key={s.lbl} className="stat-item" style={{textAlign:'center',background:'rgba(23,23,23,0.8)',backdropFilter:'blur(10px)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:24,boxShadow:'0 8px 32px rgba(0,0,0,0.15)'}}>
            <div style={{position:'absolute',top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${s.color},transparent)`,opacity:0.6}}/>
            <div className="stat-val" style={{color:s.color,fontSize:38}}>{s.val}</div>
            <div className="stat-lbl" style={{fontFamily:"'Inter',sans-serif",color:'#888',fontSize:13}}>{s.lbl}</div>
          </div>
        ))}
      </div>
      
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        <div className="card-box" style={{background:'rgba(23,23,23,0.8)',backdropFilter:'blur(10px)',borderRadius:24,border:'1px solid rgba(255,255,255,0.06)'}}>
          <div style={{fontWeight:700,marginBottom:12,fontFamily:"'Outfit',sans-serif",fontSize:16,color:'#fff'}}>Your Reward Offer</div>
          <div style={{fontSize:42,fontWeight:800,color:'#F5C362',marginBottom:8,fontFamily:"'Outfit',sans-serif",letterSpacing:'-0.02em'}}>{brand?.reward_offer}</div>
          <div style={{fontSize:14,color:'#888',fontFamily:"'Inter',sans-serif"}}>Min. order ₹{brand?.reward_min_order} · Valid {brand?.coupon_validity_days} days</div>
          <button className="btn sec" style={{marginTop:20,width:'fit-content'}} onClick={()=>document.querySelector('.nav-i:nth-child(5)').click()}>
            Edit Reward Settings
          </button>
        </div>
        
        <div className="card-box" style={{background:'rgba(23,23,23,0.8)',backdropFilter:'blur(10px)',borderRadius:24,border:'1px solid rgba(255,255,255,0.06)'}}>
          <div style={{fontWeight:700,marginBottom:12,fontFamily:"'Outfit',sans-serif",fontSize:16,color:'#fff'}}>Customer QR Scan Link</div>
          <div style={{fontSize:13,color:'#A1A1AA',lineHeight:1.6,marginBottom:16,fontFamily:"'Inter',sans-serif"}}>
            Print this link as a QR code and place it on tables. Customers scan it to write reviews and earn the reward above.
          </div>
          <div style={{fontFamily:'monospace',fontSize:13,color:'#F5C362',background:'rgba(245,195,98,.06)',border:'1px dashed rgba(245,195,98,.25)',padding:'12px 16px',borderRadius:12,wordBreak:'break-all',marginBottom:16}}>
            {`${window.location.origin}/review?brand=${brand?.id}`}
          </div>
          <button className="btn primary" onClick={()=>{navigator.clipboard?.writeText(`${window.location.origin}/review?brand=${brand?.id}`);alert('Link copied!')}}>📋 Copy Link</button>
        </div>
      </div>
    </div>
  )
}

function Reviews({ reviews, reload }) {
  const total   = reviews.length
  const avg     = total ? (reviews.reduce((s,r)=>s+(r.stars||0),0)/total).toFixed(1) : '—'
  const highStar = reviews.filter(r=>r.stars>=4).length

  return (
    <div className="fade">
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginBottom:24}}>
        {[
          {v:total,    l:'Total Reviews Collected', c:'#F5C362'},
          {v:avg,      l:'Average Rating',    c:'#FBBC04'},
          {v:highStar, l:'4★+ Reviews',  c:'#3DD68C'},
        ].map(s=>(
          <div key={s.l} className="card-box" style={{textAlign:'center',padding:20,background:'rgba(23,23,23,0.8)',borderRadius:20,border:'1px solid rgba(255,255,255,0.06)'}}>
            <div style={{fontWeight:800,fontSize:28,color:s.c,fontFamily:"'Outfit',sans-serif"}}>{s.v}</div>
            <div style={{fontSize:13,color:'#888',marginTop:4,fontFamily:"'Inter',sans-serif",fontWeight:500}}>{s.l}</div>
          </div>
        ))}
      </div>
      
      <div style={{fontWeight:700,fontSize:18,marginBottom:6,fontFamily:"'Outfit',sans-serif",color:'#fff'}}>Google Reviews via ReviewRise</div>
      <div style={{fontSize:14,color:'#888',marginBottom:20,lineHeight:1.6,fontFamily:"'Inter',sans-serif"}}>Every review below was collected through your QR code. It shows the customer's email and coupon status.</div>
      
      {reviews.length===0 && <div style={{padding:60,textAlign:'center',color:'#666',background:'rgba(23,23,23,0.5)',borderRadius:20,border:'1px dashed rgba(255,255,255,0.1)',fontFamily:"'Inter',sans-serif"}}>No reviews yet. Share your QR code to get started!</div>}
      
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {reviews.map((r,i)=>(
          <div key={r.id||i} className="card-box" style={{padding:20,background:'rgba(23,23,23,0.8)',borderRadius:20,border:'1px solid rgba(255,255,255,0.06)',boxShadow:'0 4px 16px rgba(0,0,0,0.1)'}}>
            <div style={{display:'flex',gap:14,marginBottom:8,alignItems:'flex-start'}}>
              <div style={{width:44,height:44,borderRadius:'50%',background:'linear-gradient(135deg,#333,#222)',border:'1px solid rgba(255,255,255,0.1)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:18,flexShrink:0,color:'#fff'}}>
                {(r.reviewer_name||r.user_email||'?')[0].toUpperCase()}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:15,color:'#fff',fontFamily:"'Inter',sans-serif"}}>{r.reviewer_name||'Anonymous'}</div>
                {r.user_email && <div style={{fontSize:12,color:'#F5C362',marginTop:2,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontFamily:"'Inter',sans-serif"}}>📧 {r.user_email}</div>}
                <div style={{display:'flex',gap:8,alignItems:'center',marginTop:6,flexWrap:'wrap'}}>
                  <span style={{color:'#FBBC04',fontSize:14}}>{'★'.repeat(r.stars||0)}{'☆'.repeat(5-(r.stars||0))}</span>
                  <span style={{fontSize:12,color:'#888',fontFamily:"'Inter',sans-serif"}}>{new Date(r.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</span>
                  <span className="badge green" style={{padding:'4px 10px'}}>✓ Verified</span>
                  {r.replied && <span className="badge blue" style={{padding:'4px 10px'}}>Replied</span>}
                </div>
              </div>
              {r.coupon_code && (
                <div style={{flexShrink:0,textAlign:'right',background:'rgba(255,255,255,0.02)',padding:'10px 14px',borderRadius:14,border:'1px solid rgba(255,255,255,0.04)'}}>
                  <div style={{fontFamily:'monospace',fontSize:13,fontWeight:700,color:'#F5C362',background:'rgba(245,195,98,.08)',border:'1px solid rgba(245,195,98,.2)',borderRadius:8,padding:'4px 10px',display:'inline-block'}}>{r.coupon_code}</div>
                  <div style={{fontSize:12,color:'#A1A1AA',marginTop:4,fontFamily:"'Inter',sans-serif",fontWeight:500}}>{r.coupon_discount}</div>
                  <div style={{fontSize:11,marginTop:4,fontWeight:600,fontFamily:"'Inter',sans-serif",display:'flex',alignItems:'center',justifyContent:'flex-end',gap:4,color:r.coupon_status==='redeemed'?'#F07777':r.coupon_status==='active'?'#3DD68C':'#888'}}>
                    <span style={{width:6,height:6,borderRadius:'50%',background:'currentColor'}}/>
                    {r.coupon_status==='redeemed'?'Redeemed':r.coupon_status==='active'?'Active':'—'}
                  </div>
                </div>
              )}
            </div>
            {r.review_text && <p style={{fontSize:14,color:'#A1A1AA',lineHeight:1.7,marginBottom:12,marginTop:6,paddingLeft:58,fontFamily:"'Inter',sans-serif",fontStyle:'italic'}}>"{r.review_text}"</p>}
            {!r.replied && <button className="btn sm" style={{marginLeft:58,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',color:'#fff'}} onClick={async()=>{await api.markReplied(r.id);reload()}}>Mark as Replied on Google ✓</button>}
          </div>
        ))}
      </div>
    </div>
  )
}

function Feedback({ feedback, reload }) {
  return (
    <div className="fade">
      <div style={{fontWeight:700,fontSize:18,marginBottom:6,fontFamily:"'Outfit',sans-serif",color:'#fff'}}>Private Feedback Inbox</div>
      <div style={{fontSize:14,color:'#888',marginBottom:24,fontFamily:"'Inter',sans-serif"}}>1–3 star feedback sent privately by customers. These are never shown publicly.</div>
      
      {feedback.length===0 && <div style={{padding:60,textAlign:'center',color:'#666',background:'rgba(23,23,23,0.5)',borderRadius:20,border:'1px dashed rgba(255,255,255,0.1)',fontFamily:"'Inter',sans-serif"}}>No private feedback yet. 🎉</div>}
      
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {feedback.map((f,i)=>(
          <div key={f.id||i} className="card-box" style={{padding:20,background:'rgba(23,23,23,0.8)',borderRadius:20,borderLeft:!f.is_read?'4px solid #F07777':'1px solid rgba(255,255,255,0.06)',borderTop:'1px solid rgba(255,255,255,0.06)',borderRight:'1px solid rgba(255,255,255,0.06)',borderBottom:'1px solid rgba(255,255,255,0.06)',cursor:'pointer',transition:'all .2s'}}
            onClick={async()=>{if(!f.is_read){await api.markFeedbackRead(f.id);reload()}}}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
              {!f.is_read && <div style={{width:8,height:8,borderRadius:'50%',background:'#F07777',flexShrink:0,boxShadow:'0 0 8px rgba(240,119,119,0.5)'}}/>}
              <span style={{color:'#F07777',fontSize:15}}>{'★'.repeat(f.stars||0)+'☆'.repeat(5-(f.stars||0))}</span>
              <span style={{fontSize:12,color:'#888',marginLeft:'auto',fontFamily:"'Inter',sans-serif"}}>{new Date(f.created_at).toLocaleDateString('en-IN')}</span>
            </div>
            {f.chips?.length>0 && (
              <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:12}}>
                {f.chips.map(c=><span key={c} style={{padding:'4px 12px',borderRadius:100,background:'rgba(240,119,119,0.08)',border:'1px solid rgba(240,119,119,.2)',fontSize:12,fontWeight:500,color:'#F07777',fontFamily:"'Inter',sans-serif"}}>{c}</span>)}
              </div>
            )}
            {f.message && <div style={{fontSize:14,color:'#EDEDED',lineHeight:1.7,fontFamily:"'Inter',sans-serif",background:'rgba(0,0,0,0.2)',padding:'12px 16px',borderRadius:12,border:'1px solid rgba(255,255,255,0.04)'}}>{f.message}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}

function Coupons({ brand, coupons, reload }) {
  const [code,     setCode]     = useState('')
  const [result,   setResult]   = useState(null)
  const [checking, setChecking] = useState(false)
  const [redeeming,setRedeeming]= useState(false)
  const [discount, setDiscount] = useState(brand?.reward_offer||'20% OFF')
  const [minOrder, setMinOrder] = useState(brand?.reward_min_order||500)
  const [validity, setValidity] = useState(brand?.coupon_validity_days||30)
  const [forUser,  setForUser]  = useState('')
  const [generated,setGenerated]= useState(null)
  const [genLoading,setGenLoading]=useState(false)

  const verify = async () => {
    if (!code.trim()) return
    setChecking(true); setResult(null)
    try {
      const r = await api.verifyCoupon(code.trim())
      setResult(r)
    } catch(e) { setResult({valid:false,reason:e.message}) }
    setChecking(false)
  }

  const redeem = async () => {
    setRedeeming(true)
    try {
      await api.redeemCoupon(result.coupon.id)
      setResult(p=>({...p,coupon:{...p.coupon,status:'redeemed'}}))
      setCode(''); reload()
    } catch(e) { alert('Redeem failed: '+e.message) }
    setRedeeming(false)
  }

  const generate = async () => {
    setGenLoading(true)
    try {
      const r = await api.generateCoupon({ brand_id:brand.id, discount, min_order:minOrder, validity_days:validity, for_user_name:forUser })
      setGenerated(r); reload()
    } catch(e) { alert('Failed: '+e.message) }
    setGenLoading(false)
  }

  return (
    <div className="fade">
      <div style={{display:'grid',gridTemplateColumns:'1.1fr 0.9fr',gap:24,marginBottom:32}}>

        {/* VERIFY PANEL */}
        <div className="card-box" style={{background:'rgba(23,23,23,0.8)',backdropFilter:'blur(10px)',borderRadius:24,border:'1px solid rgba(255,255,255,0.06)'}}>
          <div style={{fontWeight:700,fontSize:18,marginBottom:6,fontFamily:"'Outfit',sans-serif",color:'#fff'}}>🔍 Verify & Redeem Coupon</div>
          <div style={{fontSize:13,color:'#888',marginBottom:20,fontFamily:"'Inter',sans-serif"}}>Type customer's code here to validate and apply the discount.</div>
          
          <div style={{display:'flex',gap:10,marginBottom:20}}>
            <input className="input" value={code} onChange={e=>{setCode(e.target.value.toUpperCase());setResult(null)}}
              onKeyDown={e=>e.key==='Enter'&&verify()}
              placeholder="e.g. SPICE4K9M" style={{flex:1,fontFamily:'monospace',fontSize:16,letterSpacing:'.1em',padding:'14px 16px',borderRadius:14}}/>
            <button className="btn primary" onClick={verify} disabled={checking} style={{padding:'0 24px',borderRadius:14}}>
              {checking?'Verifying...':'Verify Code'}
            </button>
          </div>

          {/* VALID */}
          {result?.valid && result.coupon?.status!=='redeemed' && (
            <div style={{background:'rgba(61,214,140,0.06)',border:'1px solid rgba(61,214,140,.3)',borderRadius:16,padding:20,animation:'pop .3s cubic-bezier(0.16,1,0.3,1)'}}>
              <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:16}}>
                <div style={{width:40,height:40,borderRadius:'50%',background:'rgba(61,214,140,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,color:'#3DD68C'}}>✓</div>
                <div>
                  <div style={{fontWeight:700,color:'#3DD68C',fontSize:16,fontFamily:"'Inter',sans-serif"}}>Valid Coupon!</div>
                  <div style={{fontSize:12,color:'#A1A1AA',fontFamily:"'Inter',sans-serif",marginTop:2}}>Earned via {result.coupon.source}</div>
                </div>
              </div>
              <div style={{background:'rgba(0,0,0,0.3)',border:'1px solid rgba(255,255,255,0.05)',borderRadius:12,padding:'16px',marginBottom:16,display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
                {[['Customer',result.coupon.user_name||'Anonymous'],['Discount',result.coupon.discount],['Min. Order','₹'+result.coupon.min_order],['Expires',new Date(result.coupon.expires_at).toLocaleDateString('en-IN')]].map(([l,v])=>(
                  <div key={l}>
                    <div style={{fontSize:11,color:'#888',textTransform:'uppercase',letterSpacing:'.08em',marginBottom:4,fontFamily:"'Inter',sans-serif"}}>{l}</div>
                    <div style={{fontSize:14,fontWeight:600,color:'#fff',fontFamily:"'Inter',sans-serif"}}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{background:'rgba(245,195,98,.08)',border:'1px solid rgba(245,195,98,.25)',borderRadius:12,padding:'16px',marginBottom:16,textAlign:'center'}}>
                <div style={{fontSize:11,color:'#F5C362',marginBottom:4,fontWeight:600,letterSpacing:'.05em',fontFamily:"'Inter',sans-serif"}}>APPLY THIS DISCOUNT</div>
                <div style={{fontSize:28,fontWeight:800,color:'#F5C362',fontFamily:"'Outfit',sans-serif",letterSpacing:'-0.02em'}}>{result.coupon.discount}</div>
                <div style={{fontSize:13,color:'#A1A1AA',marginTop:4,fontFamily:"'Inter',sans-serif"}}>on minimum order of ₹{result.coupon.min_order}</div>
              </div>
              <button className="btn success" style={{width:'100%',justifyContent:'center',padding:'14px',fontSize:15,borderRadius:12,background:'linear-gradient(135deg,#1a7a3a,#3DD68C)',color:'#000',fontWeight:700}} onClick={redeem} disabled={redeeming}>
                {redeeming?'Processing...':'✓ Apply Discount & Mark as Used'}
              </button>
            </div>
          )}

          {/* ALREADY REDEEMED */}
          {result?.coupon?.status==='redeemed' && (
            <div style={{background:'rgba(106,163,248,.08)',border:'1px solid rgba(106,163,248,.25)',borderRadius:16,padding:20,display:'flex',gap:14,alignItems:'center',animation:'pop .3s cubic-bezier(0.16,1,0.3,1)'}}>
              <div style={{width:40,height:40,borderRadius:'50%',background:'rgba(106,163,248,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,color:'#6AA3F8',flexShrink:0}}>ℹ️</div>
              <div>
                <div style={{fontWeight:700,color:'#6AA3F8',fontSize:16,fontFamily:"'Inter',sans-serif",marginBottom:4}}>Already Redeemed</div>
                <div style={{fontSize:13,color:'#A1A1AA',fontFamily:"'Inter',sans-serif",lineHeight:1.6}}>This coupon code was already used and cannot be applied again.</div>
              </div>
            </div>
          )}

          {/* INVALID */}
          {result && !result.valid && (
            <div style={{background:'rgba(240,119,119,.08)',border:'1px solid rgba(240,119,119,.25)',borderRadius:16,padding:20,display:'flex',gap:14,alignItems:'center',animation:'pop .3s cubic-bezier(0.16,1,0.3,1)'}}>
              <div style={{width:40,height:40,borderRadius:'50%',background:'rgba(240,119,119,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,color:'#F07777',flexShrink:0}}>❌</div>
              <div>
                <div style={{fontWeight:700,color:'#F07777',fontSize:16,fontFamily:"'Inter',sans-serif",marginBottom:4}}>Invalid Code</div>
                <div style={{fontSize:13,color:'#A1A1AA',fontFamily:"'Inter',sans-serif",lineHeight:1.6}}>{result.reason}</div>
              </div>
            </div>
          )}
        </div>

        {/* GENERATE PANEL */}
        <div className="card-box" style={{background:'rgba(23,23,23,0.8)',backdropFilter:'blur(10px)',borderRadius:24,border:'1px solid rgba(255,255,255,0.06)'}}>
          <div style={{fontWeight:700,fontSize:18,marginBottom:6,fontFamily:"'Outfit',sans-serif",color:'#fff'}}>🎟️ Generate Custom Coupon</div>
          <div style={{fontSize:13,color:'#888',marginBottom:20,fontFamily:"'Inter',sans-serif"}}>Create a manual one-time discount code for a VIP customer or issue resolution.</div>
          
          <div className="form-row">
            <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Discount Offer</label>
            <input className="input" style={{padding:'12px 14px',borderRadius:12}} value={discount} onChange={e=>setDiscount(e.target.value)} placeholder="20% OFF or ₹200 OFF"/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            <div className="form-row">
              <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Min. Order (₹)</label>
              <input className="input" style={{padding:'12px 14px',borderRadius:12}} type="number" value={minOrder} onChange={e=>setMinOrder(e.target.value)}/>
            </div>
            <div className="form-row">
              <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Valid for (days)</label>
              <input className="input" style={{padding:'12px 14px',borderRadius:12}} type="number" value={validity} onChange={e=>setValidity(e.target.value)}/>
            </div>
          </div>
          <div className="form-row">
            <label className="label" style={{color:'#A1A1AA',fontSize:13}}>For Customer (optional)</label>
            <input className="input" style={{padding:'12px 14px',borderRadius:12}} value={forUser} onChange={e=>setForUser(e.target.value)} placeholder="Customer name"/>
          </div>
          
          <button className="btn" style={{width:'100%',justifyContent:'center',padding:'14px',borderRadius:12,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',color:'#fff'}} onClick={generate} disabled={genLoading}>
            {genLoading?'Generating...':'+ Generate New Code'}
          </button>
          
          {generated && (
            <div style={{marginTop:20,background:'rgba(245,195,98,.04)',border:'2px dashed rgba(245,195,98,.25)',borderRadius:16,padding:'20px',textAlign:'center',animation:'pop .3s cubic-bezier(0.16,1,0.3,1)'}}>
              <div style={{fontSize:12,color:'#A1A1AA',marginBottom:8,textTransform:'uppercase',letterSpacing:'.08em',fontFamily:"'Inter',sans-serif",fontWeight:600}}>Success! Code Created:</div>
              <div style={{fontFamily:'monospace',fontSize:32,fontWeight:800,color:'#F5C362',letterSpacing:'.1em',marginBottom:8}}>{generated.code}</div>
              <div style={{fontSize:14,color:'#EDEDED',fontFamily:"'Inter',sans-serif",marginBottom:12}}>{generated.discount} <span style={{color:'#888'}}>· Min ₹{generated.min_order}</span></div>
              <button className="btn sm primary" style={{padding:'8px 20px',borderRadius:10}} onClick={()=>{navigator.clipboard?.writeText(generated.code);alert('Copied!')}}>📋 Copy Code</button>
            </div>
          )}
        </div>
      </div>

      {/* COUPON TABLE */}
      <div style={{fontWeight:700,fontSize:18,marginBottom:16,fontFamily:"'Outfit',sans-serif",color:'#fff'}}>All Issued Coupons <span style={{fontWeight:400,color:'#888',fontSize:14,fontFamily:"'Inter',sans-serif"}}>({coupons.length})</span></div>
      <div className="table-wrap" style={{background:'rgba(23,23,23,0.8)',backdropFilter:'blur(10px)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:20}}>
        <div className="table-head" style={{gridTemplateColumns:'1.2fr 1.5fr 1fr 1fr 0.8fr 0.8fr',padding:'16px 24px',borderBottom:'1px solid rgba(255,255,255,0.06)',background:'rgba(0,0,0,0.2)'}}>
          <span>Code</span><span>Customer</span><span>Discount</span><span>Issued Date</span><span>Source</span><span>Status</span>
        </div>
        {coupons.length===0 && <div style={{padding:40,textAlign:'center',color:'#888',fontFamily:"'Inter',sans-serif"}}>No coupons issued yet.</div>}
        <div style={{display:'flex',flexDirection:'column'}}>
          {coupons.map((c,i)=>(
            <div key={c.id} className="table-row" style={{gridTemplateColumns:'1.2fr 1.5fr 1fr 1fr 0.8fr 0.8fr',padding:'16px 24px',borderBottom:i===coupons.length-1?'none':'1px solid rgba(255,255,255,0.04)'}}>
              <span style={{fontFamily:'monospace',fontSize:14,color:'#F5C362',fontWeight:700,letterSpacing:'.05em'}}>{c.code}</span>
              <span style={{fontSize:14,fontFamily:"'Inter',sans-serif",color:'#EDEDED'}}>{c.user_name||'—'}</span>
              <span style={{fontWeight:600,fontFamily:"'Inter',sans-serif",color:'#fff'}}>{c.discount}</span>
              <span style={{fontSize:13,color:'#888',fontFamily:"'Inter',sans-serif"}}>{new Date(c.issued_at).toLocaleDateString('en-IN')}</span>
              <span><span className={`badge ${c.source==='review'?'gold':c.source==='ads'?'blue':'purple'}`} style={{padding:'4px 10px'}}>{c.source}</span></span>
              <span>
                <span style={{
                  display:'inline-flex',alignItems:'center',gap:6,padding:'4px 12px',borderRadius:100,fontSize:11,fontWeight:600,fontFamily:"'Inter',sans-serif",
                  background:c.status==='active'?'rgba(61,214,140,0.1)':c.status==='redeemed'?'rgba(255,255,255,0.05)':'rgba(255,255,255,0.05)',
                  color:c.status==='active'?'#3DD68C':c.status==='redeemed'?'#888':'#888',
                  border:`1px solid ${c.status==='active'?'rgba(61,214,140,0.2)':c.status==='redeemed'?'rgba(255,255,255,0.1)':'rgba(255,255,255,0.1)'}`
                }}>
                  <span style={{width:6,height:6,borderRadius:'50%',background:'currentColor'}}/>
                  {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Settings({ brand, reload }) {
  const [f,setF]           = useState({reward_offer:brand?.reward_offer||'',reward_min_order:brand?.reward_min_order||500,coupon_validity_days:brand?.coupon_validity_days||30})
  const [saved,setSaved]   = useState(false)
  const [gmbStatus,setGMB] = useState(null)
  const [gmbLoading,setGL] = useState(false)
  const [gmbMsg,setGMBMsg] = useState('')

  useEffect(()=>{
    if (!brand?.id) return
    api.getGMBStatus(brand.id).then(setGMB).catch(()=>{})
    // Check if returning from OAuth
    const p = new URLSearchParams(window.location.search)
    if (p.get('gmb')==='success') { setGMBMsg('✅ Google Business connected successfully!'); api.getGMBStatus(brand.id).then(setGMB); window.history.replaceState({},'',window.location.pathname) }
    if (p.get('gmb')==='error')   { setGMBMsg('❌ Connection failed: ' + (p.get('reason')||'unknown error')); window.history.replaceState({},'',window.location.pathname) }
  },[brand?.id])

  const save = async () => { await api.updateBrand(brand.id,f); setSaved(true); setTimeout(()=>setSaved(false),2000); reload() }

  const connectGMB = async () => {
    setGL(true)
    try {
      const r = await api.getGMBConnectURL(brand.id)
      window.location.href = r.oauth_url
    } catch(e) { setGMBMsg('Error: ' + e.message); setGL(false) }
  }

  const disconnectGMB = async () => {
    if (!confirm('Disconnect Google Business account?')) return
    await api.disconnectGMB(brand.id)
    setGMB(s=>({...s, connected:false}))
    setGMBMsg('Disconnected.')
  }

  return (
    <div className="fade">

      {/* ── Google Business Connect ── */}
      <div className="card-box" style={{marginBottom:24,background:'rgba(23,23,23,0.8)',backdropFilter:'blur(10px)',borderRadius:24,border:'1px solid rgba(255,255,255,0.06)'}}>
        <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:16}}>
          <div style={{width:48,height:48,borderRadius:14,background:'linear-gradient(135deg,#4285F4,#2B6CE0)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,flexShrink:0,boxShadow:'0 4px 16px rgba(66,133,244,0.3)',color:'#fff'}}>G</div>
          <div>
            <div style={{fontWeight:700,fontSize:18,fontFamily:"'Outfit',sans-serif",color:'#fff'}}>Google Business Profile API</div>
            <div style={{fontSize:13,color:'#888',fontFamily:"'Inter',sans-serif",marginTop:2}}>Connect to enable instant review verification via official Google APIs.</div>
          </div>
          {gmbStatus?.connected && (
            <div style={{marginLeft:'auto',background:'rgba(61,214,140,.08)',border:'1px solid rgba(61,214,140,.25)',borderRadius:100,padding:'6px 16px',fontSize:12,fontWeight:700,color:'#3DD68C',whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:6}}>
              <span style={{width:6,height:6,borderRadius:'50%',background:'currentColor'}}/> Connected
            </div>
          )}
        </div>

        {gmbMsg && (
          <div style={{background: gmbMsg.startsWith('✅')?'rgba(61,214,140,.08)':'rgba(240,119,119,.08)', border:`1px solid ${gmbMsg.startsWith('✅')?'rgba(61,214,140,.2)':'rgba(240,119,119,.2)'}`, borderRadius:12, padding:'12px 16px', fontSize:13, marginBottom:16, color: gmbMsg.startsWith('✅')?'#3DD68C':'#F07777',fontFamily:"'Inter',sans-serif"}}>
            {gmbMsg}
          </div>
        )}

        {gmbStatus?.connected ? (
          <div>
            <div style={{background:'rgba(0,0,0,0.2)',borderRadius:12,padding:'14px 16px',fontSize:13,marginBottom:16,border:'1px solid rgba(255,255,255,0.04)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div style={{color:'#888',fontFamily:"'Inter',sans-serif"}}>Connected since</div>
              <div style={{fontWeight:600,color:'#fff',fontFamily:"'Inter',sans-serif"}}>{gmbStatus.connected_at ? new Date(gmbStatus.connected_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—'}</div>
            </div>
            <div style={{background:'linear-gradient(135deg,rgba(61,214,140,.05),transparent)',border:'1px solid rgba(61,214,140,.2)',borderRadius:16,padding:'16px 20px',fontSize:13,marginBottom:20,lineHeight:1.8,fontFamily:"'Inter',sans-serif"}}>
              <div style={{fontWeight:700,color:'#3DD68C',marginBottom:6,fontSize:14,display:'flex',alignItems:'center',gap:6}}><span style={{fontSize:16}}>⚡</span> Instant verification active</div>
              <span style={{color:'#A1A1AA'}}>When a customer posts a review on Google Maps, we detect it within 60 seconds and issue the reward automatically — no polling, no delays, 100% accurate.</span>
            </div>
            <button className="btn sec" style={{fontSize:13,padding:'10px 18px',borderRadius:10}} onClick={disconnectGMB}>
              Disconnect Google Business Account
            </button>
          </div>
        ) : (
          <div>
            <div style={{background:'rgba(0,0,0,0.2)',border:'1px solid rgba(255,255,255,0.04)',borderRadius:16,padding:'20px',fontSize:13,marginBottom:20,lineHeight:1.8,fontFamily:"'Inter',sans-serif",display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
              <div>
                <div style={{fontWeight:700,color:'#A1A1AA',marginBottom:8}}>Without connection:</div>
                <div style={{color:'#888',display:'flex',gap:8,marginBottom:6}}><span style={{color:'#666'}}>→</span> Review detected after 5–30 min (due to Google cache)</div>
                <div style={{color:'#888',display:'flex',gap:8}}><span style={{color:'#666'}}>→</span> May miss reviews posted after session expires</div>
              </div>
              <div style={{borderLeft:'1px solid rgba(255,255,255,0.06)',paddingLeft:20}}>
                <div style={{fontWeight:700,color:'#3DD68C',marginBottom:8}}>After connecting:</div>
                <div style={{color:'#A1A1AA',display:'flex',gap:8,marginBottom:6}}><span style={{color:'#3DD68C'}}>✓</span> Review detected in ~60 seconds</div>
                <div style={{color:'#A1A1AA',display:'flex',gap:8,marginBottom:6}}><span style={{color:'#3DD68C'}}>✓</span> 100% accurate — matched by exact account</div>
                <div style={{color:'#A1A1AA',display:'flex',gap:8}}><span style={{color:'#3DD68C'}}>✓</span> No trust required, fully automated</div>
              </div>
            </div>
            <button className="btn primary" disabled={gmbLoading} onClick={connectGMB}
              style={{display:'flex',alignItems:'center',gap:10,justifyContent:'center',padding:'14px 24px',fontSize:14,borderRadius:12,width:'fit-content'}}>
              {gmbLoading ? 'Redirecting to Google...' : '🔗 Connect Google Business Account'}
            </button>
            <div style={{fontSize:12,color:'#666',marginTop:12,fontFamily:"'Inter',sans-serif"}}>
              Sign in with your Google Business account — takes 30 seconds, done once.
            </div>
          </div>
        )}
      </div>

      {/* ── Reward Settings ── */}
      <div className="card-box" style={{maxWidth:600,background:'rgba(23,23,23,0.8)',backdropFilter:'blur(10px)',borderRadius:24,border:'1px solid rgba(255,255,255,0.06)'}}>
        <div style={{fontWeight:700,fontSize:18,marginBottom:6,fontFamily:"'Outfit',sans-serif",color:'#fff'}}>Reward Settings</div>
        <div style={{fontSize:13,color:'#888',marginBottom:24,fontFamily:"'Inter',sans-serif"}}>Configure the reward customers see when they scan your QR code.</div>
        
        <div className="form-row">
          <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Reward Offer Displayed</label>
          <input className="input" style={{padding:'12px 16px',borderRadius:12,fontSize:15}} value={f.reward_offer} onChange={e=>setF(p=>({...p,reward_offer:e.target.value}))}/>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:8}}>
          <div className="form-row">
            <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Min. Order Required (₹)</label>
            <input className="input" style={{padding:'12px 16px',borderRadius:12,fontSize:15}} type="number" value={f.reward_min_order} onChange={e=>setF(p=>({...p,reward_min_order:parseInt(e.target.value)||0}))}/>
          </div>
          <div className="form-row">
            <label className="label" style={{color:'#A1A1AA',fontSize:13}}>Coupon Valid For (days)</label>
            <input className="input" style={{padding:'12px 16px',borderRadius:12,fontSize:15}} type="number" value={f.coupon_validity_days} onChange={e=>setF(p=>({...p,coupon_validity_days:parseInt(e.target.value)||7}))}/>
          </div>
        </div>
        
        <div style={{paddingTop:8,borderTop:'1px solid rgba(255,255,255,0.06)'}}>
          <button className="btn primary" style={{padding:'12px 24px',borderRadius:12,fontSize:14}} onClick={save}>
            {saved?'✓ Settings Saved':'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
