import { useState, useEffect, useRef } from 'react'

const BASE = import.meta.env.VITE_API_URL || 'https://reviewrise-production-2347.up.railway.app'

const apiCall = async (method, path, body, token) => {
  const r = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type':'application/json', ...(token ? { Authorization:`Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const d = await r.json().catch(()=>({}))
  if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`)
  return d
}

// ─────────────────────────────────────────────────────────────────
//  Banner Carousel — auto-advances every 3 seconds
// ─────────────────────────────────────────────────────────────────
function BannerCarousel({ banners, brands, onBrandClick }) {
  const [idx, setIdx]   = useState(0)
  const [anim, setAnim] = useState(true)
  const timerRef        = useRef(null)

  const go = (next) => {
    setAnim(false)
    setTimeout(() => { setIdx(next); setAnim(true) }, 80)
  }

  useEffect(() => {
    if (banners.length <= 1) return
    timerRef.current = setInterval(() => go((idx + 1) % banners.length), 3000)
    return () => clearInterval(timerRef.current)
  }, [banners.length, idx])

  if (!banners.length) return null
  const b = banners[idx]

  const GRADS = [
    'linear-gradient(135deg,#1a0a00,#4a2800)',
    'linear-gradient(135deg,#001220,#003060)',
    'linear-gradient(135deg,#0d001a,#300060)',
    'linear-gradient(135deg,#001a0a,#004a20)',
    'linear-gradient(135deg,#1a000a,#500020)',
  ]

  const handleClick = () => {
    const br = brands.find(x => x.id === b.brand_id)
    if (br) onBrandClick(br)
  }

  return (
    <div style={{marginBottom:24,userSelect:'none'}}>
      <div onClick={handleClick} style={{
        background: b.image_url
          ? `linear-gradient(to top, rgba(0,0,0,.85) 0%, rgba(0,0,0,.2) 60%), url(${b.image_url}) center/cover`
          : GRADS[idx % GRADS.length],
        borderRadius:0,
        minHeight:180,
        padding:'28px 24px 22px',
        cursor:'pointer',
        border:'1px solid rgba(255,255,255,.1)',
        display:'flex',flexDirection:'column',justifyContent:'flex-end',
        position:'relative',overflow:'hidden',
        opacity: anim ? 1 : 0,
        transform: anim ? 'none' : 'translateY(8px)',
        transition:'opacity .35s ease-out, transform .35s ease-out',
      }}>
        <div style={{display:'inline-flex',alignItems:'center',gap:6,background:'rgba(0,0,0,.4)',border:'1px solid rgba(255,255,255,.15)',borderRadius:0,padding:'4px 12px',width:'fit-content',marginBottom:12}}>
          <span style={{fontSize:11,fontWeight:600,color:'#EDEDED',textTransform:'uppercase',letterSpacing:'.06em',fontFamily:'Inter,sans-serif'}}>Featured Offer</span>
        </div>
        <div style={{fontFamily:"'Inter',sans-serif",fontSize:22,fontWeight:600,color:'white',marginBottom:8,lineHeight:1.2,letterSpacing:'-0.02em'}}>{b.title}</div>
        <div style={{fontSize:13,color:'rgba(255,255,255,.5)',display:'flex',alignItems:'center',gap:6,flexWrap:'wrap',fontFamily:'Inter,sans-serif'}}>
          <span>{b.brand_name}</span>
          {b.subtitle && <span style={{color:'rgba(255,255,255,.7)'}}>· {b.subtitle}</span>}
          <span style={{color:'#EDEDED',fontWeight:500}}>· Tap to earn reward →</span>
        </div>
      </div>

      {/* Dots */}
      {banners.length > 1 && (
        <div style={{display:'flex',justifyContent:'center',gap:8,marginTop:14}}>
          {banners.map((_,i) => (
            <div key={i}
              onClick={()=>{clearInterval(timerRef.current);go(i)}}
              style={{
                width: i===idx ? 28 : 6, height:2,
                background: i===idx ? '#EDEDED' : 'rgba(255,255,255,.2)',
                cursor:'pointer',
                transition:'all .3s ease-out',
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────
//  Profile Page (with Points Redemption)
// ─────────────────────────────────────────────────────────────────
function ProfilePage({ token, onLogout }) {
  const [profile,  setProfile]  = useState(null)
  const [coupons,  setCoupons]  = useState([])
  const [editing,  setEditing]  = useState(false)
  const [form,     setForm]     = useState({ phone:'', address:'', dob:'' })
  const [saving,   setSaving]   = useState(false)
  const [saved,    setSaved]    = useState(false)
  const [redeeming,setRedeeming]= useState(null)
  const [redeemOk, setRedeemOk] = useState(null)

  const TIERS = [
    { points:200,  discount:'₹20 OFF',  label:'Bronze', color:'#CD7F32', min:200  },
    { points:500,  discount:'₹75 OFF',  label:'Silver', color:'#C0C0C0', min:500  },
    { points:1000, discount:'₹200 OFF', label:'Gold',   color:'#F5C362', min:1000 },
  ]

  const loadProfile = () => {
    apiCall('GET', '/api/profile', null, token).then(p => {
      setProfile(p)
      setForm({ phone: p.phone||'', address: p.address||'', dob: p.dob ? p.dob.split('T')[0] : '' })
    }).catch(console.error)
    apiCall('GET', '/api/coupons/my', null, token).then(setCoupons).catch(()=>{})
  }

  useEffect(() => { if (token) loadProfile() }, [token])

  const save = async () => {
    setSaving(true)
    try {
      const updated = await apiCall('PATCH', '/api/profile', form, token)
      setProfile(p => ({ ...p, ...updated }))
      setSaved(true); setTimeout(()=>setSaved(false), 2500)
      setEditing(false)
    } catch(e) { alert(e.message) }
    setSaving(false)
  }

  const redeem = async (tier) => {
    setRedeeming(tier.points)
    try {
      const r = await apiCall('POST', '/api/points/redeem', { points_to_spend: tier.points }, token)
      setRedeemOk(r.coupon)
      setProfile(p => ({ ...p, points: r.remaining_points }))
      setTimeout(() => setRedeemOk(null), 8000)
      loadProfile()
    } catch(e) { alert(e.message) }
    setRedeeming(null)
  }

  if (!profile) return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',padding:60,color:'#888',gap:10}}>
      <div style={{width:20,height:20,borderRadius:'50%',border:'2px solid rgba(245,195,98,.3)',borderTopColor:'#F5C362',animation:'sp 1s linear infinite'}}/>
      <span style={{fontFamily:'Inter,sans-serif',fontSize:14}}>Loading profile...</span>
    </div>
  )

  const dobLocked = !!profile.dob
  const pts       = profile.points || 0
  const active    = coupons.filter(c=>c.status==='active').length
  const used      = coupons.filter(c=>c.status==='redeemed').length
  const nextTier  = TIERS.find(t => pts < t.points)

  return (
    <div>
      {/* ── Avatar card ── */}
      <div style={{background:'#0A0A0A',border:'1px solid rgba(255,255,255,.1)',borderRadius:0,padding:24,marginBottom:16,textAlign:'center'}}>
        <div style={{width:64,height:64,background:'#222',border:'1px solid rgba(255,255,255,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,fontWeight:600,color:'white',margin:'0 auto 12px'}}>
          {profile.name?.[0]}
        </div>
        <div style={{fontFamily:"'Inter',sans-serif",fontSize:20,fontWeight:600,marginBottom:3,color:'#fff',letterSpacing:'-0.02em'}}>{profile.name}</div>
        <div style={{fontSize:13,color:'#888',marginBottom:16,fontFamily:'Inter,sans-serif'}}>{profile.email}</div>
        <div style={{display:'flex',background:'#111',padding:'14px 0',border:'1px solid rgba(255,255,255,.08)'}}>
          {[
            { val: pts,    lbl:'Points' },
            { val: active, lbl:'Active' },
            { val: used,   lbl:'Used'   },
          ].map((s,i) => (
            <div key={s.lbl} style={{flex:1,textAlign:'center',borderRight:i<2?'1px solid rgba(255,255,255,.08)':'none'}}>
              <div style={{fontWeight:600,fontSize:22,color:'#EDEDED',fontFamily:"'Inter',sans-serif"}}>{s.val}</div>
              <div style={{fontSize:12,color:'#888',fontFamily:'Inter,sans-serif',marginTop:2}}>{s.lbl}</div>
            </div>
          ))}
        </div>
        {nextTier && pts > 0 && (
          <div style={{marginTop:14}}>
            <div style={{background:'rgba(255,255,255,.08)',borderRadius:0,height:4,overflow:'hidden'}}>
              <div style={{height:'100%',background:'#EDEDED',width:`${Math.min(100,(pts/nextTier.points)*100)}%`,transition:'width .5s ease-out'}}/>
            </div>
            <div style={{fontSize:12,color:'#666',marginTop:6,fontFamily:'Inter,sans-serif'}}>{pts}/{nextTier.points} pts → {nextTier.discount}</div>
          </div>
        )}
      </div>

      {/* ── Points Redemption ── */}
      <div style={{background:'#0A0A0A',border:'1px solid rgba(255,255,255,.1)',borderRadius:0,padding:20,marginBottom:16}}>
        <div style={{fontWeight:600,fontSize:16,marginBottom:6,fontFamily:"'Inter',sans-serif"}}>Redeem Points</div>
        <div style={{fontSize:13,color:'#888',marginBottom:16,fontFamily:'Inter,sans-serif',lineHeight:1.6}}>
          You have <strong style={{color:'#EDEDED'}}>{pts} points</strong>
          {' '}· Earn 50 pts per review · 25 bonus for 5★
        </div>

        {redeemOk && (
          <div style={{background:'rgba(61,214,140,.05)',border:'1px solid rgba(61,214,140,.2)',borderRadius:0,padding:18,textAlign:'center',marginBottom:14,animation:'pop .3s ease-out both'}}>
            <div style={{fontWeight:600,marginBottom:6,fontFamily:"'Inter',sans-serif",fontSize:16}}>Redeemed!</div>
            <div style={{fontFamily:'monospace',fontSize:18,color:'#3DD68C',letterSpacing:'.1em',marginBottom:4}}>{redeemOk.code}</div>
            <div style={{fontSize:13,color:'#888',fontFamily:'Inter,sans-serif'}}>{redeemOk.discount} · valid 30 days</div>
          </div>
        )}

        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {TIERS.map(tier => {
            const canRedeem = pts >= tier.points
            return (
              <div key={tier.points} style={{
                background: canRedeem ? 'rgba(255,255,255,.03)' : 'transparent',
                border:`1px solid ${canRedeem?'rgba(255,255,255,.15)':'rgba(255,255,255,.06)'}`,
                borderRadius:0,padding:'12px 16px',display:'flex',alignItems:'center',gap:14,
                opacity: canRedeem ? 1 : 0.5,
              }}>
                <div style={{width:36,height:36,background:'rgba(255,255,255,.05)',border:`1px solid rgba(255,255,255,.1)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>
                  {tier.label==='Bronze'?'🥉':tier.label==='Silver'?'🥈':'🥇'}
                </div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:14,color:tier.color,fontFamily:'Inter,sans-serif'}}>{tier.label} · {tier.discount}</div>
                  <div style={{fontSize:12,color:'#666',fontFamily:'Inter,sans-serif',marginTop:2}}>Spend {tier.points} pts · Min ₹{tier.min}</div>
                </div>
                <button disabled={!canRedeem || redeeming===tier.points}
                  onClick={()=>redeem(tier)}
                  style={{
                    background: canRedeem ? '#EDEDED' : 'rgba(255,255,255,.05)',
                    border:'none',borderRadius:0,padding:'8px 16px',
                    color: canRedeem ? '#050505' : '#555',
                    fontSize:12,fontWeight:600,cursor:canRedeem?'pointer':'not-allowed',
                    fontFamily:'Inter,sans-serif',whiteSpace:'nowrap',
                    transition:'all .2s',
                  }}>
                  {redeeming===tier.points ? '...' : canRedeem ? 'Redeem' : `Need ${tier.points-pts} more`}
                </button>
              </div>
            )
          })}
        </div>

        <div style={{marginTop:12,fontSize:12,color:'#555',lineHeight:1.8,fontFamily:'Inter,sans-serif'}}>
          How to earn: <span style={{color:'#888'}}>+50 per review · +25 bonus 5★ · +20 watch 3 ads · +100 first review</span>
        </div>
      </div>

      {/* ── Profile details ── */}
      <div style={{background:'#0A0A0A',border:'1px solid rgba(255,255,255,.1)',borderRadius:0,padding:20,marginBottom:16}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
          <div style={{fontWeight:600,fontSize:16,fontFamily:"'Inter',sans-serif"}}>My Details</div>
          <button onClick={()=>setEditing(!editing)}
            style={{fontSize:12,background:'transparent',border:'1px solid rgba(255,255,255,.15)',borderRadius:0,padding:'6px 14px',color:'#A1A1AA',cursor:'pointer',fontFamily:'Inter,sans-serif',fontWeight:500,transition:'all .2s'}}>
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {/* Email — always locked */}
        <div style={{marginBottom:12}}>
          <div style={{fontSize:12,color:'#888',marginBottom:5,fontFamily:'Inter,sans-serif'}}>📧 Email</div>
          <div style={{fontSize:14,background:'#1A1A1A',borderRadius:12,padding:'11px 14px',border:'1px solid rgba(255,255,255,.06)',color:'#888',fontFamily:'Inter,sans-serif'}}>{profile.email}</div>
        </div>

        {/* Phone */}
        <div style={{marginBottom:12}}>
          <div style={{fontSize:12,color:'#888',marginBottom:5,fontFamily:'Inter,sans-serif'}}>📱 Phone</div>
          {editing ? (
            <input value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))}
              placeholder="+91 98765 43210"
              style={{width:'100%',background:'#1A1A1A',border:'1px solid rgba(245,195,98,.25)',borderRadius:12,padding:'11px 14px',color:'#EDEDED',fontFamily:'Inter,sans-serif',fontSize:14,outline:'none',transition:'border-color .2s'}}/>
          ) : (
            <div style={{fontSize:14,background:'#1A1A1A',borderRadius:12,padding:'11px 14px',border:'1px solid rgba(255,255,255,.06)',color:form.phone?'#EDEDED':'#555',fontStyle:form.phone?'normal':'italic',fontFamily:'Inter,sans-serif'}}>
              {form.phone || 'Not set'}
            </div>
          )}
        </div>

        {/* Address */}
        <div style={{marginBottom:12}}>
          <div style={{fontSize:12,color:'#888',marginBottom:5,fontFamily:'Inter,sans-serif'}}>📍 Address</div>
          {editing ? (
            <input value={form.address} onChange={e=>setForm(p=>({...p,address:e.target.value}))}
              placeholder="Your address"
              style={{width:'100%',background:'#1A1A1A',border:'1px solid rgba(245,195,98,.25)',borderRadius:12,padding:'11px 14px',color:'#EDEDED',fontFamily:'Inter,sans-serif',fontSize:14,outline:'none',transition:'border-color .2s'}}/>
          ) : (
            <div style={{fontSize:14,background:'#1A1A1A',borderRadius:12,padding:'11px 14px',border:'1px solid rgba(255,255,255,.06)',color:form.address?'#EDEDED':'#555',fontStyle:form.address?'normal':'italic',fontFamily:'Inter,sans-serif'}}>
              {form.address || 'Not set'}
            </div>
          )}
        </div>

        {/* DOB — locked once set */}
        <div style={{marginBottom:editing?16:0}}>
          <div style={{fontSize:12,color:'#888',marginBottom:5,fontFamily:'Inter,sans-serif'}}>🎂 Date of Birth</div>
          {dobLocked ? (
            <div style={{background:'#1A1A1A',borderRadius:12,padding:'11px 14px',border:'1px solid rgba(255,255,255,.06)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontSize:14,fontFamily:'Inter,sans-serif'}}>{new Date(profile.dob).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</span>
              <span style={{fontSize:11,background:'rgba(245,195,98,.08)',border:'1px solid rgba(245,195,98,.15)',borderRadius:100,padding:'3px 10px',color:'#F5C362',fontFamily:'Inter,sans-serif',fontWeight:600}}>🔒 Locked</span>
            </div>
          ) : editing ? (
            <div>
              <input type="date" value={form.dob} onChange={e=>setForm(p=>({...p,dob:e.target.value}))}
                style={{width:'100%',background:'#1A1A1A',border:'1px solid rgba(245,195,98,.25)',borderRadius:12,padding:'11px 14px',color:'#EDEDED',fontFamily:'Inter,sans-serif',fontSize:14,outline:'none'}}/>
              <div style={{fontSize:12,color:'#F5C362',marginTop:6,display:'flex',alignItems:'center',gap:5,fontFamily:'Inter,sans-serif'}}>
                🎁 Add your birthday to get special birthday discounts!
                <span style={{color:'#555'}}>· Cannot be changed once saved</span>
              </div>
            </div>
          ) : (
            <div style={{background:'#1A1A1A',borderRadius:12,padding:'11px 14px',border:'1px solid rgba(255,255,255,.06)',display:'flex',alignItems:'center',gap:8}}>
              <span style={{fontSize:14,color:'#555',fontStyle:'italic',fontFamily:'Inter,sans-serif'}}>Not set</span>
              <span style={{fontSize:12,color:'#F5C362',fontFamily:'Inter,sans-serif'}}>🎂 Add to get birthday discounts!</span>
            </div>
          )}
        </div>

        {editing && (
          <button disabled={saving} onClick={save}
            style={{width:'100%',padding:13,borderRadius:14,background:'linear-gradient(135deg,#d89e34,#F5C362)',color:'#0A0A0A',border:'none',fontFamily:'Inter,sans-serif',fontSize:14,fontWeight:700,cursor:saving?'not-allowed':'pointer',opacity:saving?.7:1,boxShadow:'0 4px 16px rgba(245,195,98,0.3)',transition:'all .2s'}}>
            {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Changes'}
          </button>
        )}
        {saved && !editing && (
          <div style={{textAlign:'center',fontSize:13,color:'#3DD68C',marginTop:10,fontFamily:'Inter,sans-serif'}}>✓ Profile updated!</div>
        )}
      </div>

      {/* ── Coupons ── */}
      <div style={{fontWeight:600,fontSize:16,marginBottom:12,display:'flex',alignItems:'center',gap:8,fontFamily:"'Inter',sans-serif"}}>
        My Rewards
        <span style={{fontSize:13,fontWeight:400,color:'#888',fontFamily:'Inter,sans-serif'}}>({coupons.length})</span>
      </div>
      {coupons.length === 0 ? (
        <div style={{background:'#0A0A0A',border:'1px solid rgba(255,255,255,.1)',borderRadius:0,padding:'36px 24px',textAlign:'center'}}>
          <div style={{fontSize:14,color:'#888',lineHeight:1.7,fontFamily:'Inter,sans-serif'}}>
            Scan a QR code at any brand, write a Google review, and earn your first reward!
          </div>
        </div>
      ) : (
        coupons.map(c => (
          <div key={c.id} style={{background:'#0A0A0A',border:'1px solid rgba(255,255,255,.1)',borderRadius:0,padding:16,marginBottom:8}}>
            <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:12}}>
              <span style={{fontSize:18}}>{c.emoji||'🏪'}</span>
              <div style={{flex:1}}>
                <div style={{fontWeight:500,fontSize:14,fontFamily:'Inter,sans-serif'}}>{c.brand_name}</div>
                <div style={{fontSize:12,color:'#888',fontFamily:'Inter,sans-serif',marginTop:1}}>via verified review</div>
              </div>
              <span style={{
                fontSize:11,fontWeight:500,padding:'3px 10px',borderRadius:0,fontFamily:'Inter,sans-serif',
                background:c.status==='active'?'rgba(61,214,140,.06)':c.status==='redeemed'?'rgba(255,255,255,.03)':'rgba(240,119,119,.06)',
                color:c.status==='active'?'#3DD68C':c.status==='redeemed'?'#666':'#F07777',
                border:`1px solid ${c.status==='active'?'rgba(61,214,140,.15)':c.status==='redeemed'?'rgba(255,255,255,.06)':'rgba(240,119,119,.15)'}`,
              }}>
                {c.status==='active'?'Active':c.status==='redeemed'?'Used':'Expired'}
              </span>
            </div>
            <div style={{background:'#111',border:'1px solid rgba(255,255,255,.08)',borderRadius:0,padding:'12px 16px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
              <div>
                <div style={{fontFamily:"'Inter',sans-serif",fontSize:22,fontWeight:600,color:'#EDEDED',lineHeight:1}}>{c.discount}</div>
                <div style={{fontSize:12,color:'#666',marginTop:3,fontFamily:'Inter,sans-serif'}}>Min ₹{c.min_order}</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontFamily:'monospace',fontSize:15,fontWeight:700,letterSpacing:'.08em',color:c.status==='active'?'#EDEDED':'#555'}}>{c.code}</div>
                {c.status==='active' && (
                  <button onClick={()=>navigator.clipboard?.writeText(c.code)}
                    style={{marginTop:5,background:'none',border:'1px solid rgba(255,255,255,.15)',borderRadius:0,padding:'3px 12px',color:'#EDEDED',fontSize:11,cursor:'pointer',fontFamily:'Inter,sans-serif',fontWeight:500,transition:'all .2s'}}>
                    Copy
                  </button>
                )}
              </div>
            </div>
            <div style={{fontSize:12,color:'#555',marginTop:8,fontFamily:'Inter,sans-serif'}}>
              Expires: {new Date(c.expires_at).toLocaleDateString('en-IN')}
            </div>
          </div>
        ))
      )}

      {/* ── My Feedback ── */}
      {profile.feedback?.length > 0 && (
        <>
          <div style={{fontWeight:600,fontSize:16,marginBottom:12,marginTop:20,fontFamily:"'Inter',sans-serif"}}>My Feedback</div>
          {profile.feedback.map(f => (
            <div key={f.id} style={{background:'#0A0A0A',border:'1px solid rgba(255,255,255,.1)',borderRadius:0,padding:14,marginBottom:8}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                <span style={{color:'#FBBC04',fontSize:14}}>{'★'.repeat(f.stars)}{'☆'.repeat(5-f.stars)}</span>
                <span style={{fontSize:12,color:'#555',fontFamily:'Inter,sans-serif'}}>{new Date(f.created_at).toLocaleDateString('en-IN')}</span>
              </div>
              {f.chips?.length > 0 && (
                <div style={{fontSize:12,color:'#888',marginBottom:5,fontFamily:'Inter,sans-serif'}}>{f.chips.join(' · ')}</div>
              )}
              {f.message && <div style={{fontSize:13,color:'#A1A1AA',lineHeight:1.7,fontFamily:'Inter,sans-serif'}}>{f.message}</div>}
            </div>
          ))}
        </>
      )}

      <button onClick={onLogout}
        style={{width:'100%',marginTop:20,padding:'12px',background:'transparent',border:'1px solid rgba(240,119,119,.2)',borderRadius:0,color:'#F07777',fontSize:13,cursor:'pointer',fontFamily:'Inter,sans-serif',fontWeight:500,transition:'all .2s'}}>
        Logout
      </button>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────
//  Main App
// ─────────────────────────────────────────────────────────────────
export default function DiscoveryApp() {
  const [brands,    setBrands]   = useState([])
  const [banners,   setBanners]  = useState([])
  const [ads,       setAds]      = useState([])
  const [loading,   setLoading]  = useState(true)
  const [search,    setSearch]   = useState('')
  const [page,      setPage]     = useState('home')
  const [selected,  setSelected] = useState(null)
  const [user,      setUser]     = useState(null)
  const [token,     setToken]    = useState(null)

  // Ad-watch state — brand grouped
  const [watchedSet, setWatchedSet] = useState(new Set())  // set of watched ad IDs
  const [watching,   setWatching]   = useState(null)
  const [watchPct,   setWatchPct]   = useState(0)
  const [adRewards,  setAdRewards]  = useState([])          // array of earned coupons
  const watchRef = useRef(null)

  // ── Init ─────────────────────────────────────────────────────
  useEffect(() => {
    const t = localStorage.getItem('rr_token')
    const u = localStorage.getItem('rr_user')
    if (t) setToken(t)
    if (u) try { setUser(JSON.parse(u)) } catch {}

    Promise.all([
      apiCall('GET', '/api/brands'),
      apiCall('GET', '/api/banners').catch(()=>[]),
      apiCall('GET', '/api/ads').catch(()=>[]),
    ]).then(([b, bn, a]) => {
      setBrands(b)
      setBanners((bn || []).filter(x => x.active))
      setAds((a || []).filter(x => x.active).slice(0, 3))
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const goToBrand = (br) => { setSelected(br); setPage('brand') }

  // ── Watch ad flow ─────────────────────────────────────────────
  const isVideo = (ad) => !!ad?.video_url
  const ytId = (url) => url?.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?\s]{11})/)?.[1]

  const watchAd = (ad) => {
    if (watching || watchedSet.has(ad.id)) return
    setWatching(ad); setWatchPct(0)

    // For image ads: 3.5 second progress bar
    // For video ads: show player, complete on user interaction after 5s
    if (!isVideo(ad)) {
      watchRef.current = setInterval(() => {
        setWatchPct(p => { if (p >= 100) { clearInterval(watchRef.current); return 100 } return p + 2.8 })
      }, 100)
    }

    const complete = async () => {
      clearInterval(watchRef.current); setWatchPct(100)
      await new Promise(r => setTimeout(r, 400))
      const newSet = new Set([...watchedSet, ad.id])
      setWatchedSet(newSet); setWatching(null); setWatchPct(0)

      try {
        const res = await apiCall('POST', `/api/ads/${ad.id}/view`, {}, token)
        if (res.reward) {
          setAdRewards(prev => [...prev, res.reward])
        }
      } catch(e) { console.error('ad view:', e.message) }
    }

    if (!isVideo(ad)) {
      setTimeout(complete, 3600)
    } else {
      // Video: auto-complete after 8 seconds (user watches YouTube)
      setTimeout(complete, 8000)
    }
  }

  const dismissReward = (code) => setAdRewards(prev => prev.filter(r => r.code !== code))

  // Group ads by brand
  const adsByBrand = ads.reduce((acc, a) => {
    const key = a.brand_id
    if (!acc[key]) acc[key] = { brand_id: key, brand_name: a.brand_name, brand_emoji: a.brand_emoji, ads: [] }
    acc[key].ads.push(a)
    return acc
  }, {})

  const logout = () => { localStorage.clear(); setUser(null); setToken(null) }

  const filtered = brands.filter(b =>
    !search ||
    b.name?.toLowerCase().includes(search.toLowerCase()) ||
    b.category?.toLowerCase().includes(search.toLowerCase())
  )

  const S = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap');
    *{margin:0;padding:0;box-sizing:border-box}
    :root{--gold:#E9B84A;--green:#3DD68C;--red:#F07777;--text:#EDEDED;--muted:#888;--muted2:#A1A1AA;}
    body{background:#050505;color:var(--text);font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;}
    @keyframes fi{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    @keyframes pop{0%{transform:scale(.98);opacity:0}100%{transform:scale(1);opacity:1}}
    .fade{animation:fi .4s ease-out both}
    .page{min-height:100vh;background:#050505;padding-bottom:90px}

    /* ── Sticky navbar ── */
    .top{padding:0 40px;background:rgba(5,5,5,0.4);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border-bottom:none;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:20;gap:32px;height:64px;}

    /* ── Search bar ── */
    .srch{flex:1;display:flex;align-items:center;gap:8px;background:transparent;border:1px solid rgba(255,255,255,.1);border-radius:0;padding:10px 16px;transition:border-color .2s}
    .srch:focus-within{border-color:rgba(255,255,255,.3)}
    .srch input{background:none;border:none;outline:none;color:var(--text);font-family:'Inter',sans-serif;font-size:14px;width:100%}
    .srch input::placeholder{color:#666}
    .hero-search::placeholder{color:rgba(255,255,255,0.6)}
    .hcard:hover{transform:translateY(-4px);border-color:rgba(255,255,255,0.1) !important;}

    .cont{padding:0 40px;max-width:1280px;margin:0 auto}
    .sec-hd{font-family:'Inter',sans-serif;font-size:16px;font-weight:600;margin-bottom:16px;margin-top:32px;display:flex;align-items:center;gap:8px;letter-spacing:-0.01em;color:#fff}

    /* ── Brand cards grid ── */
    .grid2{display:grid;grid-template-columns:repeat(auto-fill, minmax(240px, 1fr));gap:1px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.06);}
    .bcard{background:#050505;padding:24px;cursor:pointer;transition:background .2s ease-out;}
    .bcard:hover{background:#0F0F0F;}
    .bcard:active{background:#111;}

    /* ── Bottom nav (removed for desktop layout) ── */
    @media (max-width: 768px) {
      .page { padding-bottom:90px; }
      .hero-grid { grid-template-columns:1fr !important; }
      .metrics-grid { grid-template-columns:1fr 1fr !important; }
      .cont { padding:0 16px; }
    }

    /* ── CTA button ── */
    .goldbtn{width:100%;padding:14px;border-radius:0;background:var(--text);color:#050505;border:none;font-family:'Inter',sans-serif;font-size:14px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:all .2s ease-out;}
    .goldbtn:hover{background:#FFF;}
    .goldbtn:active{transform:scale(0.98)}

    /* ── Progress bar ── */
    .pbg{background:rgba(255,255,255,.1);border-radius:0;height:4px;overflow:hidden}
    .pbar{height:100%;background:var(--text);border-radius:0;transition:width .1s linear}

    /* ── Ad cards ── */
    .ad-card{background:#0A0A0A;border:1px solid rgba(255,255,255,.1);border-radius:0;overflow:hidden;cursor:pointer;transition:all .2s ease-out;}
    .ad-card:hover{border-color:rgba(255,255,255,.3);background:#111;}
    .ad-card.done{opacity:.5;cursor:default;pointer-events:none}
  `

  if (loading) return (
    <><style>{S}</style>
    <div className="page" style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',flexDirection:'column',gap:16,color:'#888'}}>
      <div style={{fontSize:24, fontWeight:500}}>Loading ReviewRise...</div>
    </div></>
  )

  return (<><style>{S}</style>
    <div className="page">

      {/* ── TOP BAR ── */}
      <div className="top">
        <div style={{display:'flex',alignItems:'center',gap:10,flexShrink:0}}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E9B84A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
          <span style={{fontSize:22,fontWeight:700,fontFamily:"'Playfair Display',serif",letterSpacing:'-0.02em',color:'#fff'}}>ReviewRise</span>
        </div>
        {page !== 'home' ? (
          <div className="srch" style={{borderRadius:'50px', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', padding:'8px 16px', maxWidth: 300}}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search restaurants..." style={{color:'#fff'}} className="hero-search"/>
            {search && <span onClick={()=>setSearch('')} style={{color:'rgba(255,255,255,0.5)',cursor:'pointer',fontSize:15,padding:'2px 4px',transition:'color .2s'}}>✕</span>}
          </div>
        ) : <div style={{flex:1}} />}
        <div style={{display:'flex',alignItems:'center',gap:24}}>
          {/* Top Navigation Links */}
          <div style={{display:'flex',gap:20,alignItems:'center'}}>
            <span onClick={()=>setPage('home')} style={{cursor:'pointer',fontSize:14,fontWeight:500,color:page==='home'?'#fff':'#888',fontFamily:'Inter,sans-serif',transition:'color .2s'}}>Home</span>
            <span onClick={()=>setPage('profile')} style={{cursor:'pointer',fontSize:14,fontWeight:500,color:page==='profile'?'#fff':'#888',fontFamily:'Inter,sans-serif',transition:'color .2s'}}>Rewards &amp; Profile</span>
          </div>

          <div style={{width:'1px',height:'16px',background:'rgba(255,255,255,0.1)'}} />

          {user ? (
            <div onClick={()=>setPage('profile')} style={{width:36,height:36,background:'#333',display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,fontWeight:600,color:'white',flexShrink:0,cursor:'pointer',border:'1px solid rgba(255,255,255,0.2)'}}>
              {user.name?.[0]}
            </div>
          ) : (
            <button onClick={()=>window.location.href='/review'}
              style={{background:'transparent',border:'1px solid rgba(255,255,255,.2)',borderRadius:0,padding:'10px 18px',color:'#FFF',fontSize:13,fontWeight:500,cursor:'pointer',fontFamily:'Inter,sans-serif',flexShrink:0,whiteSpace:'nowrap',transition:'all .2s'}}>
              Scan QR
            </button>
          )}
        </div>
      </div>

      {/* ══ HOME ════════════════════════════════════════════════ */}
      {page==='home' && (
        <div className="fade">

          {/* ── HERO ── */}
          <div style={{
            position: 'relative',
            minHeight: '75vh',
            padding: '120px 20px 100px 20px',
            borderBottom: 'none',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            background: 'url(/hero_bg.png) center/cover no-repeat',
          }}>
            <div style={{position: 'absolute', top:0, left:0, right:0, bottom:0, background: 'linear-gradient(180deg, rgba(5,5,5,0.6) 0%, rgba(5,5,5,0.95) 100%)', zIndex: 1}} />
            
            <div style={{position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%'}}>
              <h1 style={{
                fontFamily:"'Playfair Display', serif",
                fontSize:'clamp(48px, 8vw, 84px)',
                fontWeight:600,lineHeight:1.1,
                letterSpacing:'-0.02em',color:'#fff',
                marginBottom:20,
                maxWidth:900,
                textShadow: '0 4px 32px rgba(0,0,0,0.6)'
              }}>
                Discover local restaurants.<br/>
                <span style={{color:'rgba(255,255,255,0.8)', fontStyle:'italic'}}>Review &amp; earn rewards.</span>
              </h1>
              <p style={{
                fontSize:18,color:'#E0E0E0',lineHeight:1.6,
                fontFamily:'Inter,sans-serif',marginBottom:40,maxWidth:500,
                textShadow: '0 2px 12px rgba(0,0,0,0.5)', fontWeight: 500
              }}>
                Find your next favorite spot, write a genuine Google review, and get a discount immediately.
              </p>

              {/* PREMIUM SEARCH BAR */}
              <div style={{
                display:'flex',alignItems:'center',gap:16,
                background:'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '50px',
                padding:'16px 32px',
                width:'100%',maxWidth:680,
                marginBottom:32,
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                transition: 'all 0.3s ease'
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  type="text"
                  className="hero-search"
                  placeholder="Search restaurants, cafes, cuisines..."
                  value={search}
                  onChange={(e)=>setSearch(e.target.value)}
                  style={{
                    background:'transparent',border:'none',outline:'none',
                    color:'#fff',fontSize:18,fontWeight:400,width:'100%',fontFamily:'Inter,sans-serif'
                  }}
                />
                {search && <span onClick={()=>setSearch('')} style={{color:'rgba(255,255,255,0.6)',cursor:'pointer',fontSize:18,padding:'2px 4px',transition:'color .2s'}}>✕</span>}
              </div>

              {/* CATEGORY CHIPS */}
              <div style={{display:'flex',flexWrap:'wrap',gap:12,justifyContent:'center'}}>
                {['All', 'Café', 'Fast Food', 'Indian', 'Bakery'].map(cat => {
                  const isActive = search.toLowerCase() === cat.toLowerCase() || (cat==='All' && !search);
                  return (
                    <button key={cat}
                      onClick={() => setSearch(cat==='All' ? '' : cat)}
                      style={{
                        background: isActive ? '#E9B84A' : 'rgba(255,255,255,0.06)',
                        color: isActive ? '#000' : '#EDEDED',
                        border: isActive ? '1px solid #E9B84A' : '1px solid rgba(255,255,255,0.1)',
                        backdropFilter: 'blur(8px)',
                        WebkitBackdropFilter: 'blur(8px)',
                        borderRadius:'50px',
                        padding:'10px 28px',
                        fontSize:15,
                        fontWeight:500,
                        cursor:'pointer',
                        fontFamily:'Inter,sans-serif',
                        transition:'all .3s ease'
                      }}>
                      {cat}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* ── HOW IT WORKS ── */}
          <div style={{padding:'100px 20px', borderBottom:'1px solid rgba(255,255,255,0.08)', background: '#050505'}}>
            <div className="cont" style={{padding:'0'}}>
              <div style={{textAlign:'center', marginBottom:56}}>
                <div style={{fontSize:12,fontWeight:700,color:'#888',fontFamily:'Inter,sans-serif',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:12}}>Simple Process</div>
                <h2 style={{fontFamily:"'Playfair Display', serif",fontSize:40,fontWeight:600,color:'#fff',letterSpacing:'-0.02em'}}>How ReviewRise Works</h2>
              </div>
              <div style={{maxWidth:1100, margin:'0 auto', display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:64}}>
                {[
                  { num: '01', title: 'Visit & Scan', desc: 'Find a partner restaurant from our directory and scan their ReviewRise QR code at your table.' },
                  { num: '02', title: 'Leave a Review', desc: 'Share your genuine dining experience on Google with a few quick taps.' },
                  { num: '03', title: 'Earn Rewards', desc: 'Unlock an instant discount code or free item to use right away or save for later.' }
                ].map((step, i) => (
                  <div key={i} style={{paddingTop: '32px', borderTop: '1px solid rgba(255,255,255,0.15)', display:'flex', flexDirection:'column', alignItems:'flex-start', textAlign:'left'}}>
                    <div style={{fontFamily:"'Playfair Display', serif", fontSize: 56, fontWeight: 400, color: '#E9B84A', marginBottom: 20, lineHeight: 1}}>{step.num}</div>
                    <h3 style={{fontFamily:"'Playfair Display', serif",fontSize:24,fontWeight:600,color:'#fff',marginBottom:12,letterSpacing:'-0.01em'}}>{step.title}</h3>
                    <p style={{fontFamily:"'Inter',sans-serif",fontSize:15,color:'#A1A1AA',lineHeight:1.7, fontWeight: 400}}>{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="cont">
            {/* ── BANNER CAROUSEL ── */}
          {banners.length > 0 && (
            <div style={{borderBottom:'1px solid rgba(255,255,255,0.08)',paddingBottom:32,marginBottom:0}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'28px 0 20px'}}>
                <div style={{fontSize:12,fontWeight:600,color:'#555',fontFamily:'Inter,sans-serif',textTransform:'uppercase',letterSpacing:'0.06em'}}>Featured Offers</div>
              </div>
              <BannerCarousel banners={banners} brands={brands} onBrandClick={goToBrand}/>
            </div>
          )}

          {/* ── BRANDS GRID ── */}
          <div style={{paddingTop:32}}>
            <div style={{
              display:'flex',alignItems:'center',justifyContent:'space-between',
              marginBottom:20,paddingBottom:16,borderBottom:'1px solid rgba(255,255,255,0.06)',
            }}>
              <div>
                <div style={{fontSize:12,fontWeight:700,color:'#E9B84A',fontFamily:'Inter,sans-serif',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:8}}>
                  {search ? `Results for "${search}"` : 'Partner Restaurants'}
                </div>
                <div style={{fontFamily:"'Playfair Display', serif",fontSize:36,fontWeight:600,color:'#fff',letterSpacing:'-0.01em',lineHeight:1.1}}>
                  {filtered.length} {filtered.length === 1 ? 'brand' : 'brands'} available
                </div>
              </div>
              {search && (
                <button onClick={()=>setSearch('')}
                  style={{background:'transparent',border:'1px solid rgba(255,255,255,.12)',padding:'8px 16px',color:'#888',fontSize:13,cursor:'pointer',fontFamily:'Inter,sans-serif',transition:'all .2s'}}>
                  Clear
                </button>
              )}
            </div>

            <div className="grid2">
              {filtered.map(b => (
                <div key={b.id} className="bcard" onClick={()=>goToBrand(b)}>
                  {/* Top row: emoji + rating */}
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
                    <div style={{fontSize:24}}>{b.emoji}</div>
                    {b.google_rating > 0 && (
                      <div style={{fontSize:12,color:'#FBBC04',fontWeight:600,fontFamily:'Inter,sans-serif',display:'flex',alignItems:'center',gap:4}}>
                        ★ {b.google_rating}
                      </div>
                    )}
                  </div>
                  {/* Name + category */}
                  <div style={{fontWeight:500,fontSize:15,marginBottom:4,fontFamily:'Inter,sans-serif',color:'#fff',lineHeight:1.3}}>{b.name}</div>
                  <div style={{fontSize:12,color:'#555',marginBottom:16,fontFamily:'Inter,sans-serif'}}>{b.category}</div>
                  {/* Reward */}
                  <div style={{
                    display:'flex',alignItems:'center',justifyContent:'space-between',
                    paddingTop:14,borderTop:'1px solid rgba(255,255,255,0.06)',
                  }}>
                    <div style={{fontSize:13,color:'#fff',fontWeight:500,fontFamily:'Inter,sans-serif'}}>{b.reward_offer}</div>
                    <div style={{fontSize:11,color:'#555',fontFamily:'Inter,sans-serif'}}>earn reward →</div>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div style={{gridColumn:'1 / -1',padding:'80px 24px',textAlign:'center', border:'1px dashed rgba(255,255,255,0.1)', marginTop: 16}}>
                  <div style={{fontFamily:"'Playfair Display', serif",fontSize:24,color:'#fff',marginBottom:8}}>
                    {search ? `No results for "${search}"` : 'No restaurants currently available.'}
                  </div>
                  <div style={{fontFamily:"'Inter',sans-serif",fontSize:15,color:'#888'}}>
                    Please try adjusting your search filters or check back later.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── NEW INFO SECTION ── */}
          <div style={{marginTop: 100, marginBottom: 40, display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(320px, 1fr))', gap: 64, alignItems:'center'}}>
            <div style={{paddingRight: 0}}>
              <div style={{fontSize:12,fontWeight:700,color:'#E9B84A',fontFamily:'Inter,sans-serif',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:16}}>The Experience</div>
              <h2 style={{fontFamily:"'Playfair Display', serif",fontSize:48,fontWeight:600,color:'#fff',letterSpacing:'-0.02em',marginBottom:24, lineHeight:1.1}}>
                Elevate your dining with every review.
              </h2>
              <p style={{fontFamily:"'Inter',sans-serif",fontSize:16,color:'#A1A1AA',lineHeight:1.7, fontWeight: 400, marginBottom:32}}>
                We partner with the finest establishments in the city to bring you an exclusive catalog of culinary experiences. Discover hidden gems, share your authentic thoughts, and be instantly rewarded with exclusive perks, complimentary dishes, and immediate discounts.
              </p>
              <button style={{background:'transparent',color:'#E9B84A',border:'1px solid #E9B84A',borderRadius:'50px',padding:'12px 32px',fontSize:14,fontWeight:600,fontFamily:'Inter,sans-serif',cursor:'pointer',transition:'all .3s ease'}} onMouseOver={(e)=>{e.currentTarget.style.background='#E9B84A';e.currentTarget.style.color='#000'}} onMouseOut={(e)=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='#E9B84A'}} onClick={()=>window.location.href='/review'}>
                View All Partners
              </button>
            </div>
            <div>
              <img src="/dining_experience.png" alt="Elegant dining experience" style={{width:'100%', display: 'block', borderRadius: 0, boxShadow: '0 24px 64px rgba(0,0,0,0.6)', filter: 'brightness(0.85)', border: '1px solid rgba(255,255,255,0.08)'}} />
            </div>
          </div>


          {/* ADS — Brand-grouped Watch & Earn */}
          {Object.keys(adsByBrand).length > 0 && (
            <div style={{marginTop:24,marginBottom:14}}>
              <div className="sec-hd">📺 Watch Ads &amp; Earn Rewards</div>
              <div style={{fontSize:13,color:'#888',marginBottom:14,lineHeight:1.7,fontFamily:'Inter,sans-serif'}}>
                Watch all ads for a brand to earn that brand's reward coupon — saved to your rewards!
              </div>

              {/* Earned reward popups */}
              {adRewards.map(r => (
                <div key={r.code} style={{background:'rgba(61,214,140,.05)',border:'2px dashed rgba(61,214,140,.2)',borderRadius:18,padding:18,textAlign:'center',marginBottom:12,animation:'pop .4s cubic-bezier(0.16,1,0.3,1) both',boxShadow:'0 8px 32px rgba(61,214,140,0.08)'}}>
                  <div style={{fontSize:24,marginBottom:6}}>🎉</div>
                  <div style={{fontWeight:700,fontSize:16,marginBottom:4,fontFamily:"'Outfit',sans-serif"}}>Reward Earned from {r.brand_emoji} {r.brand_name}!</div>
                  <div style={{fontFamily:'monospace',fontSize:20,fontWeight:700,color:'#F5C362',letterSpacing:'.1em',marginBottom:4}}>{r.code}</div>
                  <div style={{fontSize:13,color:'#888',marginBottom:10,fontFamily:'Inter,sans-serif'}}>{r.discount} · saved to your rewards</div>
                  <button onClick={()=>{navigator.clipboard?.writeText(r.code);dismissReward(r.code)}}
                    style={{background:'rgba(61,214,140,.1)',border:'1px solid rgba(61,214,140,.2)',borderRadius:10,padding:'7px 18px',color:'#3DD68C',fontSize:12,cursor:'pointer',fontFamily:'Inter,sans-serif',fontWeight:700,transition:'all .2s'}}>
                    Copy &amp; Dismiss
                  </button>
                </div>
              ))}

              {/* One card per brand */}
              {Object.values(adsByBrand).map(group => {
                const groupWatched = group.ads.filter(a => watchedSet.has(a.id)).length
                const allDone = groupWatched >= group.ads.length
                return (
                  <div key={group.brand_id} style={{background:'#0A0A0A',border:`1px solid ${allDone?'rgba(61,214,140,.15)':'rgba(255,255,255,.1)'}`,borderRadius:0,padding:18,marginBottom:12,transition:'all .3s'}}>
                    {/* Brand header */}
                    <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:12}}>
                      <span style={{fontSize:28}}>{group.brand_emoji}</span>
                      <div style={{flex:1}}>
                        <div style={{fontWeight:600,fontSize:14,fontFamily:'Inter,sans-serif',color:'#fff'}}>{group.brand_name}</div>
                        <div style={{fontSize:12,color:'#888',fontFamily:'Inter,sans-serif',marginTop:1}}>Watch all {group.ads.length} ad{group.ads.length>1?'s':''} → earn reward coupon</div>
                      </div>
                      {allDone
                        ? <span style={{fontSize:12,fontWeight:500,color:'#3DD68C',background:'rgba(61,214,140,.06)',border:'1px solid rgba(61,214,140,.15)',borderRadius:0,padding:'4px 10px',fontFamily:'Inter,sans-serif'}}>Done</span>
                        : <span style={{fontSize:12,color:'#888',fontFamily:'Inter,sans-serif',fontWeight:500}}>{groupWatched}/{group.ads.length}</span>
                      }
                    </div>

                    {/* Progress dots */}
                    <div style={{display:'flex',gap:4,marginBottom:14}}>
                      {group.ads.map((_,i) => (
                        <div key={i} style={{flex:1,height:2,background:i<groupWatched?'#EDEDED':'rgba(255,255,255,.1)',transition:'background .3s ease-out'}}/>
                      ))}
                    </div>

                    {/* Active watcher (for this brand) */}
                    {watching && watching.brand_id === group.brand_id ? (
                      <div style={{background:'#111',borderRadius:0,overflow:'hidden',marginBottom:8,border:'1px solid rgba(255,255,255,.1)'}}>
                        {watching.video_url && ytId(watching.video_url) ? (
                          <div style={{aspectRatio:'16/9'}}>
                            <iframe width="100%" height="100%" style={{border:'none',display:'block'}}
                              src={`https://www.youtube.com/embed/${ytId(watching.video_url)}?autoplay=1&rel=0&modestbranding=1`}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen title={watching.title}/>
                          </div>
                        ) : watching.image_url ? (
                          <img src={watching.image_url} alt="" style={{width:'100%',height:110,objectFit:'cover',display:'block'}}/>
                        ) : (
                          <div style={{height:70,display:'flex',alignItems:'center',justifyContent:'center',fontSize:40,background:'linear-gradient(135deg,#1A1A1A,#222)'}}>{watching.brand_emoji}</div>
                        )}
                        <div style={{padding:'12px 16px',textAlign:'center'}}>
                          <div style={{fontWeight:600,fontSize:14,marginBottom:6,fontFamily:'Inter,sans-serif'}}>{watching.title}</div>
                          {!watching.video_url && (
                            <>
                              <div className="pbg" style={{marginBottom:5}}><div className="pbar" style={{width:`${watchPct}%`}}/></div>
                              <div style={{fontSize:12,color:'#888',fontFamily:'Inter,sans-serif'}}>{watchPct < 100 ? `Watching... ${Math.round(watchPct)}%` : '✓ Done!'}</div>
                            </>
                          )}
                          {watching.video_url && <div style={{fontSize:12,color:'#F5C362',fontFamily:'Inter,sans-serif'}}>Watch the full video above ↑</div>}
                        </div>
                      </div>
                    ) : (
                      /* Ad cards for this brand */
                      <div style={{display:'grid',gridTemplateColumns:`repeat(${Math.min(group.ads.length,3)},1fr)`,gap:8}}>
                        {group.ads.map(a => {
                          const done = watchedSet.has(a.id)
                          const vid = !!a.video_url
                          const thumb = ytId(a.video_url) ? `https://img.youtube.com/vi/${ytId(a.video_url)}/mqdefault.jpg` : null
                          return (
                            <div key={a.id} className={`ad-card ${done?'done':''}`}
                              style={{opacity: watching && watching.brand_id===group.brand_id && !done ? .5 : 1}}
                              onClick={()=>!done && !watching && watchAd(a)}>
                              {(thumb || a.image_url)
                                ? <div style={{height:70,background:`url(${thumb||a.image_url}) center/cover`,position:'relative',backgroundSize:'cover'}}>
                                    {!done && <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,.3)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                                      <div style={{width:28,height:28,background:'rgba(0,0,0,.6)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,color:'white',border:'1px solid rgba(255,255,255,.15)'}}>▶</div>
                                    </div>}
                                    {vid && !done && <div style={{position:'absolute',top:4,right:4,background:'#FF0000',padding:'1px 5px',fontSize:9,fontWeight:700,color:'white'}}>YT</div>}
                                  </div>
                                : <div style={{height:56,background:'#222',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24}}>{a.brand_emoji}</div>
                              }
                              <div style={{padding:'8px 10px'}}>
                                <div style={{fontWeight:600,fontSize:11,marginBottom:3,lineHeight:1.3,fontFamily:'Inter,sans-serif'}}>{a.title}</div>
                                {done
                                  ? <div style={{fontSize:10,color:'#fff',fontWeight:600,fontFamily:'Inter,sans-serif'}}>✓ Watched</div>
                                  : <div style={{fontSize:10,color:'#fff',fontWeight:600,fontFamily:'Inter,sans-serif'}}>{vid?'▶ Video':'▶ Watch'}</div>
                                }
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {/* Reward hint */}
                    {!allDone && (
                      <div style={{marginTop:12,background:'rgba(245,195,98,.03)',border:'1px solid rgba(245,195,98,.08)',borderRadius:12,padding:'8px 12px',fontSize:12,color:'#888',textAlign:'center',fontFamily:'Inter,sans-serif'}}>
                        🎁 Watch all {group.ads.length} ads → earn <strong style={{color:'#F5C362'}}>reward coupon for {group.brand_name}</strong>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          </div>

          {/* ── EDITORIAL SECTION ── */}
          <div style={{padding:'120px 0', borderTop:'1px solid rgba(255,255,255,0.08)'}}>
            <div className="cont">
              <div style={{display:'flex', alignItems:'center', justifyContent:'center', marginBottom: 80}}>
                <div style={{height:1, background:'rgba(255,255,255,0.08)', flex:1}}></div>
                <div style={{padding:'0 24px', fontSize:12,fontWeight:700,color:'#E9B84A',fontFamily:'Inter,sans-serif',textTransform:'uppercase',letterSpacing:'0.1em'}}>Editorial Journal</div>
                <div style={{height:1, background:'rgba(255,255,255,0.08)', flex:1}}></div>
              </div>
              <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(340px, 1fr))', gap: 80, alignItems:'center'}}>
                <div style={{position:'relative'}}>
                  <img src="/chef_editorial.png" alt="Chef preparing dish" style={{width:'100%', display:'block', filter: 'brightness(0.85)', border:'1px solid rgba(255,255,255,0.05)'}} />
                  <div style={{position:'absolute', bottom:-24, right:-24, background:'#050505', border:'1px solid rgba(255,255,255,0.1)', padding:'24px 32px', boxShadow:'0 16px 40px rgba(0,0,0,0.5)'}}>
                    <div style={{fontFamily:"'Playfair Display', serif", fontSize:22, color:'#fff', marginBottom:8}}>Behind the Pass</div>
                    <div style={{fontFamily:"'Inter',sans-serif", fontSize:12, color:'#E9B84A', textTransform:'uppercase', letterSpacing:'0.05em', fontWeight:600}}>Latest Article</div>
                  </div>
                </div>
                <div>
                  <h3 style={{fontFamily:"'Playfair Display', serif",fontSize:44,fontWeight:400,color:'#fff',lineHeight:1.1,marginBottom:24, letterSpacing:'-0.01em'}}>
                    The untold stories behind your favorite dishes.
                  </h3>
                  <p style={{fontFamily:"'Inter',sans-serif",fontSize:16,color:'#A1A1AA',lineHeight:1.7, fontWeight: 300, marginBottom:40}}>
                    Every great meal is the culmination of years of passion, technique, and artistry. In our weekly journal, we go behind the scenes with Michelin-starred chefs and local culinary heroes to explore the meticulous craft of modern dining.
                  </p>
                  <a href="#" style={{fontFamily:"'Inter',sans-serif",fontSize:14,color:'#fff',fontWeight:500,letterSpacing:'0.04em',textDecoration:'none', borderBottom:'1px solid #E9B84A', paddingBottom:6, transition:'color .3s ease'}} onMouseOver={e=>e.target.style.color='#E9B84A'} onMouseOut={e=>e.target.style.color='#fff'}>
                    Read the Journal
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* ── BOTTOM CTA ── */}
          <div style={{padding:'160px 20px', background:'#000', borderTop:'1px solid rgba(255,255,255,0.08)', textAlign:'center', position:'relative', overflow:'hidden'}}>
            <div style={{position:'absolute', top:'-10%', left:'50%', transform:'translateX(-50%)', width: '800px', height: '800px', background: 'radial-gradient(circle, rgba(233,184,74,0.04) 0%, rgba(0,0,0,0) 60%)', pointerEvents:'none'}}></div>
            <h2 style={{fontFamily:"'Playfair Display', serif",fontSize:56,fontWeight:400,color:'#fff',letterSpacing:'-0.02em',marginBottom:24, position:'relative', zIndex:1}}>Elevate your next meal.</h2>
            <p style={{fontFamily:"'Inter',sans-serif",fontSize:18,color:'#A1A1AA',marginBottom:48,maxWidth:540,margin:'0 auto 48px',lineHeight:1.7, fontWeight:300, position:'relative', zIndex:1}}>
              Join the society of diners who discover exceptional local spots and earn exclusive rewards for sharing their authentic experiences.
            </p>
            <button style={{position:'relative', zIndex:1, background:'#E9B84A',color:'#000',border:'none',borderRadius:'50px',padding:'18px 48px',fontSize:15,fontWeight:600,fontFamily:'Inter,sans-serif',cursor:'pointer',boxShadow:'0 8px 32px rgba(233,184,74,0.25)',transition:'all .3s ease'}} onMouseOver={(e)=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 16px 48px rgba(233,184,74,0.4)'}} onMouseOut={(e)=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='0 8px 32px rgba(233,184,74,0.25)'}} onClick={()=>window.location.href='/review'}>
              Join ReviewRise Today
            </button>
          </div>
        </div>
      )}

      {/* ══ BRANDS ══════════════════════════════════════════════ */}
      {page==='brands' && (
        <div className="cont fade">
          <div className="sec-hd">🏪 All Restaurants <span style={{fontWeight:400,color:'#666',fontSize:13,fontFamily:'Inter,sans-serif'}}>({brands.length})</span></div>
          <div className="grid2">
            {brands.map(b => (
              <div key={b.id} className="bcard" onClick={()=>goToBrand(b)}>
                <div style={{fontSize:34,marginBottom:10}}>{b.emoji}</div>
                <div style={{fontWeight:600,fontSize:14,marginBottom:3,fontFamily:'Inter,sans-serif',color:'#fff'}}>{b.name}</div>
                <div style={{fontSize:12,color:'#888',marginBottom:8,fontFamily:'Inter,sans-serif'}}>{b.category}</div>
                {b.google_rating > 0 && <div style={{fontSize:13,color:'#F5C362',fontWeight:600,marginBottom:8,fontFamily:'Inter,sans-serif'}}>★ {b.google_rating}</div>}
                <div style={{display:'inline-flex',alignItems:'center',gap:5,fontSize:12,background:'rgba(245,195,98,.06)',border:'1px solid rgba(245,195,98,.12)',borderRadius:12,padding:'5px 12px',color:'#F5C362',fontWeight:600,fontFamily:'Inter,sans-serif'}}>
                  🎁 {b.reward_offer}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══ BRAND DETAIL ════════════════════════════════════════ */}
      {page==='brand' && selected && (
        <div className="cont fade">
          <button onClick={()=>{setPage('home');setSelected(null)}}
            style={{background:'transparent',border:'1px solid rgba(255,255,255,.15)',borderRadius:0,padding:'10px 18px',color:'#A1A1AA',fontSize:13,cursor:'pointer',fontFamily:'Inter,sans-serif',marginBottom:24,marginTop:4,fontWeight:500,transition:'all .2s',display:'inline-flex',alignItems:'center',gap:6}}>
            ← Back
          </button>
          <div style={{marginBottom:24}}>
            <div style={{fontSize:48,marginBottom:12}}>{selected.emoji}</div>
            <div style={{fontFamily:"'Inter',sans-serif",fontSize:28,fontWeight:600,marginBottom:6,color:'#fff',letterSpacing:'-0.02em'}}>{selected.name}</div>
            <div style={{fontSize:14,color:'#888',marginBottom:12,fontFamily:'Inter,sans-serif'}}>
              {selected.category}{selected.location ? ` · ${selected.location}` : ''}
            </div>
            <div style={{display:'inline-flex',gap:8,flexWrap:'wrap'}}>
              {selected.google_rating > 0 && (
                <span style={{fontSize:12,fontWeight:500,padding:'4px 12px',borderRadius:0,background:'rgba(255,255,255,.04)',border:'1px solid rgba(255,255,255,.12)',color:'#EDEDED',fontFamily:'Inter,sans-serif'}}>★ {selected.google_rating}</span>
              )}
              {selected.total_reviews > 0 && (
                <span style={{fontSize:12,fontWeight:500,padding:'4px 12px',borderRadius:0,background:'rgba(61,214,140,.06)',border:'1px solid rgba(61,214,140,.12)',color:'#3DD68C',fontFamily:'Inter,sans-serif'}}>{selected.total_reviews} verified</span>
              )}
            </div>
          </div>
          <div style={{background:'#0A0A0A',border:'1px solid rgba(255,255,255,.1)',borderRadius:0,padding:24,textAlign:'center',marginBottom:16}}>
            <div style={{fontFamily:"'Inter',sans-serif",fontSize:40,fontWeight:600,color:'#EDEDED',marginBottom:6,letterSpacing:'-0.02em'}}>{selected.reward_offer}</div>
            <div style={{fontSize:14,color:'#888',marginBottom:16,fontFamily:'Inter,sans-serif'}}>Min ₹{selected.reward_min_order} · Valid {selected.coupon_validity_days} days</div>
            <div style={{fontSize:14,color:'#A1A1AA',lineHeight:1.7,marginBottom:20,maxWidth:340,margin:'0 auto 20px',fontFamily:'Inter,sans-serif'}}>
              Visit the restaurant, scan the QR code, write a genuine Google review, and earn your reward instantly.
            </div>
            {selected.location && (
              <div style={{background:'rgba(255,255,255,.03)',borderRadius:0,padding:'10px 16px',fontSize:13,color:'#888',marginBottom:16,fontFamily:'Inter,sans-serif',border:'1px solid rgba(255,255,255,.06)'}}>
                {selected.location}
              </div>
            )}
            <button className="goldbtn" onClick={()=>window.location.href=`/review?brand=${selected.id}`}>
              Scan QR · Leave a Review &amp; Earn
            </button>
          </div>
        </div>
      )}

      {/* ══ PROFILE ═════════════════════════════════════════════ */}
      {page==='profile' && (
        <div className="cont fade">
          {token ? (
            <ProfilePage token={token} onLogout={()=>{ logout(); setPage('home') }}/>
          ) : (
            <div style={{textAlign:'center',padding:'140px 24px'}}>
              <div style={{width:80,height:80,borderRadius:'50%',background:'rgba(233,184,74,0.05)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 24px',border:'1px solid rgba(233,184,74,0.15)',boxShadow:'0 0 40px rgba(233,184,74,0.05)'}}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#E9B84A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </div>
              <h2 style={{fontFamily:"'Playfair Display', serif",fontSize:48,fontWeight:400,color:'#fff',letterSpacing:'-0.02em',marginBottom:16}}>Unlock Your Profile</h2>
              <p style={{fontFamily:"'Inter',sans-serif",fontSize:16,color:'#A1A1AA',marginBottom:40,maxWidth:420,margin:'0 auto 40px',lineHeight:1.7, fontWeight:300}}>
                Sign in by scanning a QR code at any partner restaurant to track your visits, manage reviews, and access your exclusive rewards.
              </p>
              <button style={{background:'#E9B84A',color:'#000',border:'none',borderRadius:'50px',padding:'16px 40px',fontSize:15,fontWeight:600,fontFamily:'Inter,sans-serif',cursor:'pointer',boxShadow:'0 8px 32px rgba(233,184,74,0.25)',transition:'all .3s ease'}} onMouseOver={(e)=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 12px 40px rgba(233,184,74,0.35)'}} onMouseOut={(e)=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='0 8px 32px rgba(233,184,74,0.25)'}} onClick={()=>window.location.href='/review'}>
                Scan QR to Sign In
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── PROPER FOOTER ── */}
      <footer style={{background:'#020202', borderTop:'1px solid rgba(255,255,255,0.05)', padding:'80px 40px 40px', marginTop:0}}>
        <div className="cont" style={{display:'flex', flexWrap:'wrap', justifyContent:'space-between', gap:48, padding:0}}>
          {/* Brand & Description */}
          <div style={{maxWidth: 320}}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E9B84A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
              <span style={{fontSize:20,fontWeight:700,fontFamily:"'Playfair Display',serif",letterSpacing:'-0.02em',color:'#fff'}}>ReviewRise</span>
            </div>
            <p style={{fontFamily:"'Inter',sans-serif",fontSize:14,color:'#888',lineHeight:1.7, fontWeight: 400}}>
              A premium dining community connecting culinary enthusiasts with exclusive rewards for sharing their authentic dining experiences.
            </p>
          </div>

          {/* Links */}
          <div style={{display:'flex', gap:80}}>
            <div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,color:'#fff',marginBottom:20}}>Explore</div>
              <div style={{display:'flex', flexDirection:'column', gap:12}}>
                <a href="#" style={{fontFamily:"'Inter',sans-serif",fontSize:14,color:'#888',textDecoration:'none',transition:'color .2s'}} onMouseOver={e=>e.target.style.color='#fff'} onMouseOut={e=>e.target.style.color='#888'}>Partner Restaurants</a>
                <a href="#" style={{fontFamily:"'Inter',sans-serif",fontSize:14,color:'#888',textDecoration:'none',transition:'color .2s'}} onMouseOver={e=>e.target.style.color='#fff'} onMouseOut={e=>e.target.style.color='#888'}>Editorial Journal</a>
                <a href="#" style={{fontFamily:"'Inter',sans-serif",fontSize:14,color:'#888',textDecoration:'none',transition:'color .2s'}} onMouseOver={e=>e.target.style.color='#fff'} onMouseOut={e=>e.target.style.color='#888'}>Member Rewards</a>
              </div>
            </div>
            <div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,color:'#fff',marginBottom:20}}>Legal</div>
              <div style={{display:'flex', flexDirection:'column', gap:12}}>
                <a href="/privacy" style={{fontFamily:"'Inter',sans-serif",fontSize:14,color:'#888',textDecoration:'none',transition:'color .2s'}} onMouseOver={e=>e.target.style.color='#fff'} onMouseOut={e=>e.target.style.color='#888'}>Privacy Policy</a>
                <a href="#" style={{fontFamily:"'Inter',sans-serif",fontSize:14,color:'#888',textDecoration:'none',transition:'color .2s'}} onMouseOver={e=>e.target.style.color='#fff'} onMouseOut={e=>e.target.style.color='#888'}>Terms of Service</a>
                <a href="#" style={{fontFamily:"'Inter',sans-serif",fontSize:14,color:'#888',textDecoration:'none',transition:'color .2s'}} onMouseOver={e=>e.target.style.color='#fff'} onMouseOut={e=>e.target.style.color='#888'}>Contact Us</a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="cont" style={{marginTop:64, paddingTop:24, borderTop:'1px solid rgba(255,255,255,0.05)', display:'flex', justifyContent:'space-between', alignItems:'center', paddingLeft:0, paddingRight:0}}>
          <div style={{fontFamily:"'Inter',sans-serif",fontSize:12,color:'#555'}}>
            © {new Date().getFullYear()} SoftCraft Solutions. All rights reserved.
          </div>
          <div style={{fontFamily:"'Inter',sans-serif",fontSize:12,color:'#555'}}>
            Designed for culinary excellence.
          </div>
        </div>
      </footer>
    </div></>
  )
}
