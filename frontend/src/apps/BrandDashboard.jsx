import { useState, useEffect } from 'react'
import Sidebar from './Sidebar.jsx'
import * as api from '../api.js'

function StatCard({ val, lbl, color, className }) {
  return (
    <div className={`stat-item ${className ?? ''}`} style={{ position: 'relative', overflow: 'hidden', textAlign: 'center', background: 'rgba(23,23,23,0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 24, boxShadow: '0 8px 32px rgba(0,0,0,0.15)', padding: '24px 16px' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${color},transparent)`, opacity: 0.6 }} />
      <div className="stat-val" style={{ color: color, fontSize: 32, fontWeight: 700, marginBottom: 4 }}>{val}</div>
      <div className="stat-lbl" style={{ fontFamily: "'Inter',sans-serif", color: '#888', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{lbl}</div>
    </div>
  )
}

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
        logo={{title:'ReviewRise',sub:'BRAND PORTAL', icon:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>}}
        profile={{avatar:brand?.emoji||'🏪', name:brand?.name||'Brand', role:'Business Owner'}}
        nav={TABS.map(t=>({...t,active:tab===t.id,onClick:()=>setTab(t.id)}))}
        footer={brand?.location||''}
        onLogout={onLogout}
      />
      <div className="main-area">
        <div className="content-area">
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
  const STATS = [
    { val: brand?.total_reviews || 0,       lbl: 'Google Reviews',  color: '#E9B84A' },
    { val: '★ ' + (brand?.google_rating || '0'), lbl: 'Current Rating',  color: '#FBBC04' },
    { val: stats?.coupons?.active || 0,     lbl: 'Active Coupons',  color: '#EDEDED' },
    { val: stats?.coupons?.redeemed || 0,   lbl: 'Redeemed',        color: '#3DD68C' },
  ]

  return (
    <div className="fade">

      {/* ── Page header ── */}
      <div style={{ marginBottom: 48, position: 'relative' }}>
        <div style={{ position: 'absolute', top: -20, left: 0, width: 150, height: 150, background: '#E9B84A', filter: 'blur(100px)', opacity: 0.15, zIndex: 0, pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 12 }}>
            Business Overview
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 44, fontWeight: 500, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: 8 }}>
            {brand?.name || 'Your Brand'}
          </div>
          {brand?.location && (
            <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 15, color: '#A1A1AA', fontWeight: 300, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{color: '#E9B84A', opacity: 0.8}}>📍</span> {brand.location}
            </div>
          )}
        </div>
      </div>

      {/* ── Stats row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20, marginBottom: 48 }}>
        {STATS.map((s, i) => (
          <div key={s.lbl} style={{
            position: 'relative',
            padding: '32px 28px',
            background: 'linear-gradient(145deg, rgba(20,20,20,0.6) 0%, rgba(10,10,10,0.8) 100%)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            overflow: 'hidden',
            transition: 'all .3s cubic-bezier(0.16, 1, 0.3, 1)',
            cursor: 'default',
          }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-4px)'
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'
              e.currentTarget.style.boxShadow = `0 16px 48px rgba(0,0,0,0.4), inset 0 0 0 1px ${s.color}22`
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.2)'
            }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 3, background: `linear-gradient(90deg, ${s.color} 0%, transparent 100%)`, opacity: 0.8 }} />
            <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, background: s.color, filter: 'blur(70px)', opacity: 0.1, pointerEvents: 'none' }} />
            
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 42, fontWeight: 500, color: s.color, letterSpacing: '-0.02em', lineHeight: 1, marginBottom: 12, position: 'relative' }}>
              {s.val}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#A1A1AA', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', position: 'relative' }}>
              {s.lbl}
            </div>
          </div>
        ))}
      </div>

      {/* ── Cards row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20 }}>

        {/* Reward Offer */}
        <div style={{ 
          position: 'relative',
          background: 'linear-gradient(145deg, rgba(233,184,74,0.05) 0%, rgba(10,10,10,0.8) 100%)', 
          border: '1px solid rgba(233,184,74,0.15)',
          borderRadius: '24px',
          padding: '48px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.2), inset 0 1px 0 rgba(233,184,74,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', right: -60, bottom: -60, width: 250, height: 250, background: '#E9B84A', filter: 'blur(100px)', opacity: 0.08, pointerEvents: 'none' }} />
          
          <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{width: 6, height: 6, borderRadius: '50%', background: '#E9B84A', boxShadow: '0 0 12px #E9B84A'}}/> Your Reward Offer
          </div>
          
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 72, fontWeight: 400, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1, marginBottom: 20, textShadow: '0 4px 24px rgba(255,255,255,0.1)' }}>
            {brand?.reward_offer || '—'}
          </div>
          
          <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 15, color: '#A1A1AA', marginBottom: 48, lineHeight: 1.6, fontWeight: 300 }}>
            Minimum order requirement: <strong style={{color:'#EDEDED', fontWeight:500}}>₹{brand?.reward_min_order}</strong> &nbsp;·&nbsp; Validity: <strong style={{color:'#EDEDED', fontWeight:500}}>{brand?.coupon_validity_days} days</strong>
          </div>
          
          <button
            style={{ background: '#E9B84A', color: '#000', border: 'none', padding: '16px 32px', borderRadius: '12px', fontSize: 14, fontWeight: 700, fontFamily: 'Inter,sans-serif', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all .3s cubic-bezier(0.16, 1, 0.3, 1)', boxShadow: '0 4px 16px rgba(233,184,74,0.3)', display: 'inline-flex', alignItems: 'center', gap: 8 }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(233,184,74,0.5)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(233,184,74,0.3)' }}
            onClick={() => document.querySelector('.nav-i:nth-child(5)')?.click()}
          >
            Edit Reward Settings <span style={{fontSize: 16}}>→</span>
          </button>
        </div>

        {/* QR Link */}
        <div style={{ 
          position: 'relative',
          background: 'linear-gradient(145deg, rgba(20,20,20,0.8) 0%, rgba(10,10,10,0.9) 100%)', 
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '24px',
          padding: '48px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.3)'
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#fff', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 24 }}>
            Customer QR Link
          </div>
          
          <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 15, color: '#A1A1AA', lineHeight: 1.7, marginBottom: 32, fontWeight: 300 }}>
            Print this link as a QR code and place it on your tables. Customers scan it to write reviews and earn the reward above.
          </div>
          
          <div style={{ fontFamily: 'monospace', fontSize: 14, color: '#E9B84A', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '20px', wordBreak: 'break-all', marginBottom: 40, lineHeight: 1.6, boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.2)' }}>
            {`${window.location.origin}/review?brand=${brand?.id}`}
          </div>
          
          <button
            style={{ width: '100%', background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '16px 24px', borderRadius: '12px', fontSize: 14, fontWeight: 600, fontFamily: 'Inter,sans-serif', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all .3s cubic-bezier(0.16, 1, 0.3, 1)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; e.currentTarget.style.transform = 'translateY(0)' }}
            onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}/review?brand=${brand?.id}`); alert('Link copied!') }}
          >
            📋 Copy Scan Link
          </button>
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
      {/* ── Section header ── */}
      <div style={{ marginBottom: 40, paddingBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
          Google Reviews
        </div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 600, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
          Verified Testimonials
        </div>
        <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 14, color: '#555', fontWeight: 400, marginTop: 8 }}>
          Every review below was collected through your QR code. It shows the customer's email and coupon status.
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 0, marginBottom: 48, border: '1px solid rgba(255,255,255,0.08)' }}>
        {[
          {v:total,    l:'Total Reviews Collected', c:'#E9B84A'},
          {v:avg,      l:'Average Rating',    c:'#FBBC04'},
          {v:highStar, l:'4★+ Reviews',  c:'#3DD68C'},
        ].map((s,i)=>(
          <div key={s.l} style={{
            padding: '28px 24px',
            borderRight: i < 2 ? '1px solid rgba(255,255,255,0.08)' : 'none',
            background: '#050505',
            transition: 'background .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#0a0a0a'}
            onMouseLeave={e => e.currentTarget.style.background = '#050505'}
          >
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 40, fontWeight: 400, color: s.c, letterSpacing: '-0.02em', lineHeight: 1, marginBottom: 10 }}>{s.v}</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.l}</div>
          </div>
        ))}
      </div>
      
      {reviews.length===0 && <div style={{padding:'60px 24px',textAlign:'center',color:'#555',background:'#050505',border:'1px solid rgba(255,255,255,0.08)',fontFamily:"'Inter',sans-serif", fontSize: 14}}>No reviews yet. Share your QR code to get started!</div>}
      
      <div style={{display:'flex',flexDirection:'column',gap:1}}>
        {reviews.map((r,i)=>(
          <div key={r.id||i} style={{padding:'32px',background:'#050505',border:'1px solid rgba(255,255,255,0.08)', transition: 'background .2s'}}
            onMouseEnter={e => e.currentTarget.style.background = '#0a0a0a'}
            onMouseLeave={e => e.currentTarget.style.background = '#050505'}
          >
            <div style={{display:'flex',gap:20,marginBottom:16,alignItems:'flex-start'}}>
              <div style={{width:48,height:48,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.08)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:400,fontFamily: "'Playfair Display', serif",fontSize:20,flexShrink:0,color:'#E9B84A'}}>
                {(r.reviewer_name||r.user_email||'?')[0].toUpperCase()}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:15,color:'#EDEDED',fontFamily:"'Inter',sans-serif"}}>{r.reviewer_name||'Anonymous'}</div>
                {r.user_email && <div style={{fontSize:13,color:'#A1A1AA',marginTop:2,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontFamily:"'Inter',sans-serif"}}>{r.user_email}</div>}
                <div style={{display:'flex',gap:12,alignItems:'center',marginTop:8,flexWrap:'wrap'}}>
                  <span style={{color:'#E9B84A',fontSize:13, letterSpacing: '0.1em'}}>{'★'.repeat(r.stars||0)}{'☆'.repeat(5-(r.stars||0))}</span>
                  <span style={{fontSize:12,color:'#555',fontFamily:"'Inter',sans-serif"}}>{new Date(r.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</span>
                  <span style={{fontSize:10,fontWeight:700,fontFamily:"'Inter',sans-serif",textTransform:'uppercase',letterSpacing:'0.06em',padding:'4px 10px',border:'1px solid rgba(61,214,140,0.3)',color:'#3DD68C'}}>✓ Verified</span>
                  {r.replied && <span style={{fontSize:10,fontWeight:700,fontFamily:"'Inter',sans-serif",textTransform:'uppercase',letterSpacing:'0.06em',padding:'4px 10px',border:'1px solid rgba(106,163,248,0.3)',color:'#6AA3F8'}}>Replied</span>}
                </div>
              </div>
              {r.coupon_code && (
                <div style={{flexShrink:0,textAlign:'right',background:'rgba(255,255,255,0.02)',padding:'12px 16px',border:'1px solid rgba(255,255,255,0.04)'}}>
                  <div style={{fontFamily:'monospace',fontSize:14,fontWeight:700,color:'#E9B84A',letterSpacing:'.06em',marginBottom:4}}>{r.coupon_code}</div>
                  <div style={{fontSize:12,color:'#EDEDED',fontFamily:"'Inter',sans-serif",fontWeight:400}}>{r.coupon_discount}</div>
                  <div style={{fontSize:11,marginTop:6,fontWeight:600,fontFamily:"'Inter',sans-serif",display:'flex',alignItems:'center',justifyContent:'flex-end',gap:6,color:r.coupon_status==='redeemed'?'#F07777':r.coupon_status==='active'?'#3DD68C':'#555'}}>
                    <span style={{width:5,height:5,borderRadius:'50%',background:'currentColor'}}/>
                    {r.coupon_status==='redeemed'?'Redeemed':r.coupon_status==='active'?'Active':'—'}
                  </div>
                </div>
              )}
            </div>
            {r.review_text && <div style={{fontSize:14,color:'#A1A1AA',lineHeight:1.7,marginBottom:16,paddingLeft:68,fontFamily:"'Inter',sans-serif",fontStyle:'italic', fontWeight: 300}}>"{r.review_text}"</div>}
            {!r.replied && (
              <button 
                style={{marginLeft:68,background:'transparent',border:'1px solid #E9B84A',color:'#E9B84A',padding:'8px 16px',fontSize:12,fontWeight:600,fontFamily:"'Inter',sans-serif",cursor:'pointer',letterSpacing:'0.04em',transition:'all .2s'}}
                onMouseEnter={e => { e.currentTarget.style.background = '#E9B84A'; e.currentTarget.style.color = '#000' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#E9B84A' }}
                onClick={async()=>{await api.markReplied(r.id);reload()}}
              >
                ✓ Mark as Replied
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function Feedback({ feedback, reload }) {
  return (
    <div className="fade">
      {/* ── Section header ── */}
      <div style={{ marginBottom: 40, paddingBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
          Private Feedback
        </div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 600, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
          Direct Customer Inbox
        </div>
        <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 14, color: '#555', fontWeight: 400, marginTop: 8 }}>
          1–3 star feedback sent privately by customers. These are never shown publicly.
        </div>
      </div>
      
      {feedback.length===0 && <div style={{padding:'60px 24px',textAlign:'center',color:'#555',background:'#050505',border:'1px solid rgba(255,255,255,0.08)',fontFamily:"'Inter',sans-serif", fontSize: 14}}>No private feedback yet. 🎉</div>}
      
      <div style={{display:'flex',flexDirection:'column',gap:1}}>
        {feedback.map((f,i)=>(
          <div key={f.id||i} style={{padding:'24px 32px',background:'#050505',borderLeft:!f.is_read?'2px solid #F07777':'1px solid rgba(255,255,255,0.08)',borderTop:'1px solid rgba(255,255,255,0.08)',borderRight:'1px solid rgba(255,255,255,0.08)',borderBottom:'1px solid rgba(255,255,255,0.08)',cursor:'pointer',transition:'background .2s'}}
            onMouseEnter={e => e.currentTarget.style.background = '#0a0a0a'}
            onMouseLeave={e => e.currentTarget.style.background = '#050505'}
            onClick={async()=>{if(!f.is_read){await api.markFeedbackRead(f.id);reload()}}}>
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:12}}>
              {!f.is_read && <div style={{fontSize: 10, fontWeight: 700, color: '#F07777', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: 6}}><span style={{width:6,height:6,borderRadius:'50%',background:'#F07777'}}/> NEW</div>}
              <span style={{color:'#F07777',fontSize:13, letterSpacing: '0.1em'}}>{'★'.repeat(f.stars||0)+'☆'.repeat(5-(f.stars||0))}</span>
              <span style={{fontSize:12,color:'#555',marginLeft:'auto',fontFamily:"'Inter',sans-serif"}}>{new Date(f.created_at).toLocaleDateString('en-IN')}</span>
            </div>
            {f.chips?.length>0 && (
              <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:16}}>
                {f.chips.map(c=><span key={c} style={{padding:'4px 10px',border:'1px solid rgba(240,119,119,.3)',fontSize:11,fontWeight:600,color:'#F07777',fontFamily:"'Inter',sans-serif", textTransform: 'uppercase', letterSpacing: '0.04em'}}>{c}</span>)}
              </div>
            )}
            {f.message && <div style={{fontSize:14,color:'#A1A1AA',lineHeight:1.7,fontFamily:"'Inter',sans-serif",background:'rgba(255,255,255,0.02)',padding:'16px 20px',border:'1px solid rgba(255,255,255,0.04)', fontWeight: 300}}>"{f.message}"</div>}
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

      {/* ── Section header ── */}
      <div style={{ marginBottom: 40, paddingBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
          Coupon Manager
        </div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 600, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
          Verify, Redeem &amp; Generate
        </div>
      </div>

      {/* ── Two panels ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 1, background: 'rgba(255,255,255,0.08)', marginBottom: 1 }}>

        {/* VERIFY PANEL */}
        <div style={{ background: '#050505', padding: '36px 32px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>
            Verify &amp; Redeem Coupon
          </div>
          <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 14, color: '#555', lineHeight: 1.6, marginBottom: 24, fontWeight: 300 }}>
            Type the customer's code to validate and apply the discount.
          </div>

          <div style={{ display: 'flex', gap: 0, marginBottom: 24, border: '1px solid rgba(255,255,255,0.08)' }}>
            <input
              className="input"
              value={code}
              onChange={e => { setCode(e.target.value.toUpperCase()); setResult(null) }}
              onKeyDown={e => e.key === 'Enter' && verify()}
              placeholder="e.g. SPICE4K9M"
              style={{ flex: 1, fontFamily: 'monospace', fontSize: 15, letterSpacing: '.12em', padding: '14px 18px', border: 'none', background: 'transparent' }}
            />
            <button
              onClick={verify}
              disabled={checking}
              style={{ background: checking ? '#111' : '#E9B84A', color: checking ? '#555' : '#000', border: 'none', padding: '0 28px', fontSize: 13, fontWeight: 700, fontFamily: 'Inter,sans-serif', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all .2s', whiteSpace: 'nowrap' }}
            >
              {checking ? 'Verifying…' : 'Verify Code'}
            </button>
          </div>

          {/* VALID */}
          {result?.valid && result.coupon?.status !== 'redeemed' && (
            <div style={{ border: '1px solid rgba(61,214,140,0.25)', background: 'rgba(61,214,140,0.03)', padding: 24, animation: 'pop .3s cubic-bezier(0.16,1,0.3,1)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#3DD68C', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>
                ✓ Valid Coupon · Earned via {result.coupon.source}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, border: '1px solid rgba(255,255,255,0.06)', marginBottom: 20 }}>
                {[['Customer', result.coupon.user_name || 'Anonymous'], ['Discount', result.coupon.discount], ['Min. Order', '₹' + result.coupon.min_order], ['Expires', new Date(result.coupon.expires_at).toLocaleDateString('en-IN')]].map(([l, v], i) => (
                  <div key={l} style={{ padding: '16px 18px', borderRight: i % 2 === 0 ? '1px solid rgba(255,255,255,0.06)' : 'none', borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                    <div style={{ fontSize: 10, color: '#555', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 6, fontFamily: 'Inter,sans-serif', fontWeight: 600 }}>{l}</div>
                    <div style={{ fontSize: 15, fontWeight: 500, color: '#fff', fontFamily: 'Inter,sans-serif' }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ textAlign: 'center', padding: '20px', background: 'rgba(233,184,74,0.04)', border: '1px solid rgba(233,184,74,0.15)', marginBottom: 20 }}>
                <div style={{ fontSize: 10, color: '#E9B84A', marginBottom: 6, fontWeight: 700, letterSpacing: '.08em', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase' }}>Apply This Discount</div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 400, color: '#E9B84A', letterSpacing: '-0.01em' }}>{result.coupon.discount}</div>
                <div style={{ fontSize: 12, color: '#555', marginTop: 6, fontFamily: 'Inter,sans-serif' }}>on minimum order of ₹{result.coupon.min_order}</div>
              </div>
              <button
                onClick={redeem}
                disabled={redeeming}
                style={{ width: '100%', background: '#3DD68C', color: '#000', border: 'none', padding: '14px', fontSize: 14, fontWeight: 700, fontFamily: 'Inter,sans-serif', cursor: 'pointer', letterSpacing: '0.02em', transition: 'all .2s' }}
              >
                {redeeming ? 'Processing…' : '✓ Apply Discount & Mark as Used'}
              </button>
            </div>
          )}

          {/* ALREADY REDEEMED */}
          {result?.coupon?.status === 'redeemed' && (
            <div style={{ border: '1px solid rgba(255,255,255,0.08)', padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'center', animation: 'pop .3s cubic-bezier(0.16,1,0.3,1)' }}>
              <div style={{ fontSize: 24, flexShrink: 0 }}>ℹ️</div>
              <div>
                <div style={{ fontWeight: 600, color: '#EDEDED', fontSize: 14, fontFamily: 'Inter,sans-serif', marginBottom: 4 }}>Already Redeemed</div>
                <div style={{ fontSize: 13, color: '#555', fontFamily: 'Inter,sans-serif', lineHeight: 1.6 }}>This coupon code was already used and cannot be applied again.</div>
              </div>
            </div>
          )}

          {/* INVALID */}
          {result && !result.valid && (
            <div style={{ border: '1px solid rgba(240,119,119,0.25)', padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'center', animation: 'pop .3s cubic-bezier(0.16,1,0.3,1)' }}>
              <div style={{ fontSize: 24, flexShrink: 0 }}>✕</div>
              <div>
                <div style={{ fontWeight: 600, color: '#F07777', fontSize: 14, fontFamily: 'Inter,sans-serif', marginBottom: 4 }}>Invalid Code</div>
                <div style={{ fontSize: 13, color: '#555', fontFamily: 'Inter,sans-serif', lineHeight: 1.6 }}>{result.reason}</div>
              </div>
            </div>
          )}
        </div>

        {/* GENERATE PANEL */}
        <div style={{ background: '#050505', padding: '36px 32px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>
            Generate Custom Coupon
          </div>
          <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 14, color: '#555', lineHeight: 1.6, marginBottom: 28, fontWeight: 300 }}>
            Create a manual one-time code for a VIP customer or issue resolution.
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Discount Offer</div>
            <input className="input" value={discount} onChange={e => setDiscount(e.target.value)} placeholder="20% OFF or ₹200 OFF" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Min. Order (₹)</div>
              <input className="input" type="number" value={minOrder} onChange={e => setMinOrder(e.target.value)} />
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Valid for (days)</div>
              <input className="input" type="number" value={validity} onChange={e => setValidity(e.target.value)} />
            </div>
          </div>
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>For Customer (optional)</div>
            <input className="input" value={forUser} onChange={e => setForUser(e.target.value)} placeholder="Customer name" />
          </div>

          <button
            onClick={generate}
            disabled={genLoading}
            style={{ width: '100%', background: 'transparent', color: '#E9B84A', border: '1px solid #E9B84A', padding: '13px', fontSize: 13, fontWeight: 600, fontFamily: 'Inter,sans-serif', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all .2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#E9B84A'; e.currentTarget.style.color = '#000' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#E9B84A' }}
          >
            {genLoading ? 'Generating…' : '+ Generate New Code'}
          </button>

          {generated && (
            <div style={{ marginTop: 24, border: '1px solid rgba(233,184,74,0.2)', padding: '24px', textAlign: 'center', animation: 'pop .3s cubic-bezier(0.16,1,0.3,1)', background: 'rgba(233,184,74,0.03)' }}>
              <div style={{ fontSize: 10, color: '#E9B84A', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.08em', fontFamily: 'Inter,sans-serif', fontWeight: 700 }}>Code Created</div>
              <div style={{ fontFamily: 'monospace', fontSize: 28, fontWeight: 700, color: '#E9B84A', letterSpacing: '.12em', marginBottom: 8 }}>{generated.code}</div>
              <div style={{ fontSize: 13, color: '#555', fontFamily: 'Inter,sans-serif', marginBottom: 16 }}>{generated.discount} · Min ₹{generated.min_order}</div>
              <button
                style={{ background: '#E9B84A', color: '#000', border: 'none', padding: '9px 20px', fontSize: 12, fontWeight: 700, fontFamily: 'Inter,sans-serif', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all .2s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fff'}
                onMouseLeave={e => e.currentTarget.style.background = '#E9B84A'}
                onClick={() => { navigator.clipboard?.writeText(generated.code); alert('Copied!') }}
              >
                📋 Copy Code
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Coupon Table ── */}
      <div style={{ marginTop: 48 }}>
        <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 600, color: '#fff', letterSpacing: '-0.01em' }}>
            All Issued Coupons
          </div>
          <div style={{ fontSize: 13, color: '#555', fontFamily: 'Inter,sans-serif' }}>({coupons.length})</div>
        </div>

        <div style={{ border: '1px solid rgba(255,255,255,0.08)', background: '#050505', overflow: 'hidden' }}>
          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.5fr 1fr 1fr 0.8fr 0.8fr', padding: '12px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
            {['Code', 'Customer', 'Discount', 'Issued Date', 'Source', 'Status'].map(h => (
              <span key={h} style={{ fontSize: 10, fontWeight: 700, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</span>
            ))}
          </div>

          {coupons.length === 0 && (
            <div style={{ padding: '60px 24px', textAlign: 'center', color: '#555', fontFamily: 'Inter,sans-serif', fontSize: 14 }}>
              No coupons issued yet.
            </div>
          )}

          {coupons.map((c, i) => (
            <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.5fr 1fr 1fr 0.8fr 0.8fr', padding: '16px 24px', borderBottom: i === coupons.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.04)', alignItems: 'center', transition: 'background .15s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ fontFamily: 'monospace', fontSize: 13, color: '#E9B84A', fontWeight: 700, letterSpacing: '.06em' }}>{c.code}</span>
              <span style={{ fontSize: 13, fontFamily: 'Inter,sans-serif', color: '#EDEDED', fontWeight: 400 }}>{c.user_name || '—'}</span>
              <span style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Inter,sans-serif', color: '#fff' }}>{c.discount}</span>
              <span style={{ fontSize: 12, color: '#555', fontFamily: 'Inter,sans-serif' }}>{new Date(c.issued_at).toLocaleDateString('en-IN')}</span>
              <span>
                <span style={{ fontSize: 10, fontWeight: 700, fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '4px 10px', border: '1px solid', borderColor: c.source === 'review' ? 'rgba(233,184,74,0.3)' : c.source === 'ads' ? 'rgba(106,163,248,0.3)' : 'rgba(180,124,255,0.3)', color: c.source === 'review' ? '#E9B84A' : c.source === 'ads' ? '#6AA3F8' : '#B47CFF', background: 'transparent' }}>
                  {c.source}
                </span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, fontFamily: 'Inter,sans-serif', color: c.status === 'active' ? '#3DD68C' : '#555' }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', flexShrink: 0 }} />
                {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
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

      {/* ── Section header ── */}
      <div style={{ marginBottom: 40, paddingBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
          Brand Preferences
        </div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 600, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
          Account Settings
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 1, background: 'rgba(255,255,255,0.08)' }}>

        {/* ── Reward Settings ── */}
        <div style={{ background: '#050505', padding: '36px 32px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>
            Reward Configuration
          </div>
          <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 14, color: '#555', lineHeight: 1.6, marginBottom: 28, fontWeight: 300 }}>
            Configure the incentive customers receive when they scan your QR code and leave a review.
          </div>
          
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Reward Offer Displayed</div>
            <input className="input" style={{ width: '100%', fontFamily: 'Inter,sans-serif', fontSize: 15, padding: '14px 18px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', color: '#fff' }} value={f.reward_offer} onChange={e=>setF(p=>({...p,reward_offer:e.target.value}))}/>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 28 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Min. Order Required (₹)</div>
              <input className="input" type="number" style={{ width: '100%', fontFamily: 'Inter,sans-serif', fontSize: 15, padding: '14px 18px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', color: '#fff' }} value={f.reward_min_order} onChange={e=>setF(p=>({...p,reward_min_order:parseInt(e.target.value)||0}))}/>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Coupon Valid For (days)</div>
              <input className="input" type="number" style={{ width: '100%', fontFamily: 'Inter,sans-serif', fontSize: 15, padding: '14px 18px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', color: '#fff' }} value={f.coupon_validity_days} onChange={e=>setF(p=>({...p,coupon_validity_days:parseInt(e.target.value)||7}))}/>
            </div>
          </div>
          
          <button 
            style={{ background: saved ? '#3DD68C' : '#E9B84A', color: '#000', border: 'none', padding: '14px 28px', fontSize: 13, fontWeight: 700, fontFamily: 'Inter,sans-serif', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all .2s' }}
            onMouseEnter={e => { if(!saved) e.currentTarget.style.background = '#fff' }}
            onMouseLeave={e => { if(!saved) e.currentTarget.style.background = '#E9B84A' }}
            onClick={save}
          >
            {saved ? '✓ Settings Saved' : 'Save Changes'}
          </button>
        </div>

        {/* ── Google Business Connect ── */}
        <div style={{ background: '#050505', padding: '36px 32px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#E9B84A', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
                Google Business Profile API
              </div>
              <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 14, color: '#555', lineHeight: 1.6, fontWeight: 300 }}>
                Connect to enable instant review verification via official Google APIs.
              </div>
            </div>
            {gmbStatus?.connected && (
              <div style={{ border: '1px solid rgba(61,214,140,0.3)', padding: '6px 16px', fontSize: 10, fontWeight: 700, color: '#3DD68C', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }}/> Connected
              </div>
            )}
          </div>

          {gmbMsg && (
            <div style={{ border: `1px solid ${gmbMsg.startsWith('✅') ? 'rgba(61,214,140,0.3)' : 'rgba(240,119,119,0.3)'}`, background: gmbMsg.startsWith('✅') ? 'rgba(61,214,140,0.03)' : 'rgba(240,119,119,0.03)', padding: '14px 18px', fontSize: 13, marginBottom: 20, color: gmbMsg.startsWith('✅') ? '#3DD68C' : '#F07777', fontFamily: 'Inter,sans-serif', fontWeight: 500 }}>
              {gmbMsg}
            </div>
          )}

          {gmbStatus?.connected ? (
            <div>
              <div style={{ border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', padding: '20px 24px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 11, color: '#555', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Connected Since</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#EDEDED', fontFamily: 'Inter,sans-serif' }}>{gmbStatus.connected_at ? new Date(gmbStatus.connected_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—'}</div>
              </div>
              <div style={{ border: '1px solid rgba(61,214,140,0.25)', background: 'rgba(61,214,140,0.03)', padding: '24px', marginBottom: 24 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#3DD68C', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 14 }}>⚡</span> Instant Verification Active
                </div>
                <div style={{ fontSize: 13, color: '#A1A1AA', fontFamily: 'Inter,sans-serif', lineHeight: 1.6, fontWeight: 300 }}>
                  When a customer posts a review on Google Maps, we detect it within 60 seconds and issue the reward automatically — no polling, no delays, 100% accurate.
                </div>
              </div>
              <button 
                style={{ background: 'transparent', color: '#F07777', border: '1px solid #F07777', padding: '10px 20px', fontSize: 12, fontWeight: 600, fontFamily: 'Inter,sans-serif', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all .2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#F07777'; e.currentTarget.style.color = '#000' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#F07777' }}
                onClick={disconnectGMB}
              >
                Disconnect Account
              </button>
            </div>
          ) : (
            <div>
              <div style={{ border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', padding: '24px 32px', marginBottom: 24, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#A1A1AA', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Without Connection</div>
                  <div style={{ fontSize: 13, color: '#555', fontFamily: 'Inter,sans-serif', display: 'flex', gap: 10, marginBottom: 12, lineHeight: 1.5 }}><span style={{ color: '#555' }}>→</span> Review detected after 5–30 min (due to Google cache)</div>
                  <div style={{ fontSize: 13, color: '#555', fontFamily: 'Inter,sans-serif', display: 'flex', gap: 10, lineHeight: 1.5 }}><span style={{ color: '#555' }}>→</span> May miss reviews posted after session expires</div>
                </div>
                <div style={{ borderLeft: '1px solid rgba(255,255,255,0.08)', paddingLeft: 32 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#3DD68C', fontFamily: 'Inter,sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>After Connecting</div>
                  <div style={{ fontSize: 13, color: '#EDEDED', fontFamily: 'Inter,sans-serif', display: 'flex', gap: 10, marginBottom: 12, lineHeight: 1.5, fontWeight: 300 }}><span style={{ color: '#3DD68C' }}>✓</span> Review detected in ~60 seconds</div>
                  <div style={{ fontSize: 13, color: '#EDEDED', fontFamily: 'Inter,sans-serif', display: 'flex', gap: 10, marginBottom: 12, lineHeight: 1.5, fontWeight: 300 }}><span style={{ color: '#3DD68C' }}>✓</span> 100% accurate matching</div>
                  <div style={{ fontSize: 13, color: '#EDEDED', fontFamily: 'Inter,sans-serif', display: 'flex', gap: 10, lineHeight: 1.5, fontWeight: 300 }}><span style={{ color: '#3DD68C' }}>✓</span> Fully automated</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <button 
                  disabled={gmbLoading} 
                  onClick={connectGMB}
                  style={{ background: '#E9B84A', color: '#000', border: 'none', padding: '14px 28px', fontSize: 13, fontWeight: 700, fontFamily: 'Inter,sans-serif', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all .2s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#E9B84A' }}
                >
                  {gmbLoading ? 'Redirecting to Google...' : '🔗 Connect Google Business'}
                </button>
                <div style={{ fontSize: 12, color: '#555', fontFamily: 'Inter,sans-serif' }}>
                  Sign in securely with Google.
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
