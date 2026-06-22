import { useState, useEffect, useRef } from 'react'

const BASE = import.meta.env.VITE_API_URL || 'https://reviewrise-production-2347.up.railway.app'
const GCID = import.meta.env.VITE_GOOGLE_CLIENT_ID
           || '894420486164-9lnvnbmsvqm2kptp2grq1hbh838ed6ar.apps.googleusercontent.com'

const apiCall = async (method, path, body, token) => {
  const r = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type':'application/json', ...(token ? { Authorization:`Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const d = await r.json().catch(()=>({}))
  if (!r.ok) { const err = new Error(d.error || `HTTP ${r.status}`); err.code = d.error; err.payload = d; throw err }
  return d
}

const CHIPS = ['Slow service','Food quality','Cleanliness','High pricing','Ambience','Staff behaviour']

export default function CustomerReview() {
  const p          = new URLSearchParams(window.location.search)
  const brandId    = p.get('brand')
  const tableLabel = p.get('t') || ''

  const [brand,       setBrand]      = useState(null)
  const [brandErr,    setBrandErr]   = useState('')
  const [screen,      setScreen]     = useState('welcome')
  const [user,        setUser]       = useState(null)
  const [token,       setToken]      = useState(null)
  const [rating,      setRating]     = useState(0)
  const [hovered,     setHovered]    = useState(0)
  const [review,      setReview]     = useState('')
  const [chips,       setChips]      = useState([])
  const [fbMsg,       setFbMsg]      = useState('')
  const [coupon,      setCoupon]     = useState(null)
  const [reviewUrl,   setReviewUrl]  = useState('')
  const [sessionId,   setSessionId]  = useState(null)
  const [submitting,  setSubmit]     = useState(false)
  const [clipOk,      setClipOk]     = useState(false)
  const [alreadyDone, setAlreadyDone]= useState(null)
  const [errMsg,      setErrMsg]     = useState('')
  const [gState,      setGState]     = useState('idle')
  const [gError,      setGError]     = useState('')
  const [pollDots,    setPollDots]   = useState(0) // animated dots counter
  const pollRef  = useRef(null)
  const dotsRef  = useRef(null)
  const btnDiv   = useRef(null)
  const gInited  = useRef(false)

  useEffect(() => {
    if (!brandId) { setBrandErr('No brand ID. Scan the QR again.'); return }
    apiCall('GET', `/api/brands/${brandId}`).then(setBrand).catch(e => setBrandErr(e.message))
    const t = localStorage.getItem('rr_token')
    const u = localStorage.getItem('rr_user')
    if (t && u) try { setToken(t); setUser(JSON.parse(u)) } catch {}
  }, [brandId])

  // Google Sign-In
  const onCredential = async ({ credential }) => {
    setGState('loading'); setGError('')
    try {
      const data = await apiCall('POST', '/api/auth/google-id-token', { id_token: credential })
      localStorage.setItem('rr_token', data.token)
      localStorage.setItem('rr_user', JSON.stringify(data.user))
      setToken(data.token); setUser(data.user)
      setScreen('rating'); setGState('idle')
    } catch(e) { setGError(e.message); setGState('error') }
  }

  const initGoogle = () => {
    if (gInited.current || !window.google?.accounts?.id) return
    gInited.current = true
    const prev = (() => { try { return JSON.parse(localStorage.getItem('rr_user')) } catch { return null } })()
    window.google.accounts.id.initialize({
      client_id: GCID, callback: onCredential,
      auto_select: true, cancel_on_tap_outside: false,
      itp_support: true, login_hint: prev?.email || '',
    })
    if (btnDiv.current) {
      window.google.accounts.id.renderButton(btnDiv.current, {
        type:'standard', theme:'filled_blue', size:'large',
        text:'continue_with', shape:'rectangular', width: 340,
      })
    }
    window.google.accounts.id.prompt()
  }

  useEffect(() => {
    if (user || screen !== 'welcome') return
    if (!document.querySelector('script[src*="gsi/client"]')) {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true; s.defer = true
      document.head.appendChild(s)
    }
    const t = setInterval(() => {
      if (window.google?.accounts?.id && btnDiv.current) { clearInterval(t); initGoogle() }
    }, 150)
    return () => clearInterval(t)
  }, [screen, user])

  useEffect(() => () => {
    clearInterval(pollRef.current)
    clearInterval(dotsRef.current)
  }, [])

  const switchAccount = () => {
    localStorage.removeItem('rr_token'); localStorage.removeItem('rr_user')
    setUser(null); setToken(null); setGState('idle'); setGError('')
    gInited.current = false
    window.google?.accounts?.id?.disableAutoSelect()
    window.google?.accounts?.id?.cancel()
    if (btnDiv.current) btnDiv.current.innerHTML = ''
    setTimeout(() => initGoogle(), 100)
  }

  const handleRate = n => {
    setRating(n)
    setTimeout(() => setScreen(n >= 4 ? 'google' : 'feedback'), 200)
  }

  // Start background polling — checks every 8 seconds
  // Engine on Railway checks Places API every 30 sec and verifies session
  const startPolling = (sid) => {
    clearInterval(pollRef.current)
    // Animated dots
    dotsRef.current = setInterval(() => setPollDots(d => (d + 1) % 4), 600)

    pollRef.current = setInterval(async () => {
      try {
        const r = await apiCall('GET', `/api/verify/poll/${sid}`, null, token)
        if (r.status === 'verified') {
          clearInterval(pollRef.current); clearInterval(dotsRef.current)
          if (r.rewarded === false) {
            setScreen('feedback_done')
          } else {
            setCoupon(r.coupon); setScreen('reward')
          }
        } else if (r.status === 'expired') {
          clearInterval(pollRef.current); clearInterval(dotsRef.current)
          setErrMsg(r.message || 'Review not detected. Please try again.')
          setScreen('expired')
        }
        // if pending — keep polling silently
      } catch(e) { /* network error — keep polling */ }
    }, 8000)
  }

  // Open Google Maps + create session + start polling
  const handleOpenMaps = async () => {
    if (submitting) return
    setSubmit(true)
    const email = user?.email || ''
    const reviewTarget = brand?.google_place_id
      ? `https://search.google.com/local/writereview?placeid=${brand.google_place_id}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(brand?.name || '')}`
    const gmUrl = email
      ? `https://accounts.google.com/AccountChooser?Email=${encodeURIComponent(email)}&continue=${encodeURIComponent(reviewTarget)}`
      : reviewTarget

    setReviewUrl(gmUrl)
    if (review.trim()) { try { await navigator.clipboard.writeText(review) } catch {} }
    window.open(gmUrl, '_blank')
    setScreen('verifying')

    try {
      const sess = await apiCall('POST', '/api/verify/session', { brand_id: brandId, review_text: review }, token)
      setSessionId(sess.session_id)
      startPolling(sess.session_id)
    } catch(e) {
      if (e.code === 'already_reviewed') {
        setAlreadyDone(e.payload); setScreen('already_done')
      } else {
        setErrMsg(e.message); setScreen('expired')
      }
    }
    setSubmit(false)
  }

  const handleFeedback = async () => {
    try { await apiCall('POST', '/api/verify/feedback', { brand_id: brandId, stars: rating, chips, message: fbMsg }, token) } catch {}
    setScreen('feedback_done')
  }

  const active = hovered || rating

  const S = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap');
    *{margin:0;padding:0;box-sizing:border-box}
    body{background:#0A0A0A;color:#EDEDED;font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center}
    .w{width:100%;max-width:440px;margin:0 auto;padding:20px}
    .card{background:rgba(17,17,17,0.9);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.08);border-radius:28px;overflow:hidden;position:relative;box-shadow:0 32px 80px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.04)}
    .gl{position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent 10%,#F5C362 50%,transparent 90%)}
    .body{padding:24px}
    .scr{animation:fi .4s cubic-bezier(0.16,1,0.3,1) both}
    @keyframes fi{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
    @keyframes pop{0%{transform:scale(.9);opacity:0}100%{transform:scale(1);opacity:1}}
    @keyframes sp{to{transform:rotate(360deg)}}
    @keyframes float{0%{transform:translateY(0)}50%{transform:translateY(-6px)}100%{transform:translateY(0)}}

    .btn{width:100%;padding:15px;border-radius:16px;background:linear-gradient(135deg,#d89e34,#F5C362);color:#0A0A0A;border:none;font-family:'Inter',sans-serif;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:10px;transition:all .25s cubic-bezier(0.16,1,0.3,1);box-shadow:0 4px 16px rgba(245,195,98,.25), inset 0 1px 0 rgba(255,255,255,.3)}
    .btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 28px rgba(245,195,98,.35), inset 0 1px 0 rgba(255,255,255,.4)}
    .btn:active:not(:disabled){transform:translateY(0)}
    .btn:disabled{opacity:.45;cursor:not-allowed}
    .btn.sec{background:transparent;border:1px solid rgba(255,255,255,.1);color:#A1A1AA;font-size:13px;padding:12px;box-shadow:none}
    .btn.sec:hover:not(:disabled){background:rgba(255,255,255,.03);border-color:rgba(255,255,255,.15)}
    .btn.grn{background:linear-gradient(135deg,#1a7a3a,#3DD68C);color:#000;box-shadow:0 4px 20px rgba(61,214,140,.25)}
    .btn.grn:hover:not(:disabled){box-shadow:0 8px 30px rgba(61,214,140,.4)}

    .star{width:54px;height:54px;border-radius:16px;background:#1A1A1A;border:2px solid rgba(255,255,255,.06);display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;transition:all .2s cubic-bezier(0.16,1,0.3,1);user-select:none}
    .star:hover,.star.on{border-color:#F5C362;background:rgba(245,195,98,.08);transform:scale(1.1) translateY(-3px);box-shadow:0 4px 16px rgba(245,195,98,.15)}

    .ta{width:100%;background:#1A1A1A;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:14px 16px;color:#EDEDED;font-family:'Inter',sans-serif;font-size:14px;resize:none;height:96px;outline:none;margin-bottom:14px;transition:border-color .2s}
    .ta:focus{border-color:rgba(245,195,98,.3)}

    .cpn{background:linear-gradient(135deg,rgba(245,195,98,.05),rgba(245,195,98,.01));border:2px dashed rgba(245,195,98,.2);border-radius:22px;padding:22px;text-align:center;margin-bottom:14px;box-shadow:0 4px 24px rgba(245,195,98,.05)}

    .chip{padding:6px 14px;border-radius:100px;border:1px solid rgba(255,255,255,.08);background:#1A1A1A;font-size:13px;color:#A1A1AA;cursor:pointer;transition:all .2s;display:inline-block;margin:4px;font-family:'Inter',sans-serif}
    .chip:hover{border-color:rgba(255,255,255,.15)}
    .chip.on{border-color:rgba(245,195,98,.25);background:rgba(245,195,98,.06);color:#F5C362}

    .acct{background:#1A1A1A;border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:14px 16px;margin-bottom:12px;display:flex;align-items:center;gap:14px}
    .av{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#4285F4,#34A853);display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;color:white;flex-shrink:0;box-shadow:0 4px 12px rgba(66,133,244,.3)}
    .ring{position:absolute;inset:-6px;border-radius:50%;border:2px solid transparent;border-top-color:#F5C362;animation:sp 1.2s linear infinite}

    .ft{padding:12px 24px 18px;text-align:center;font-size:11px;color:#333;font-family:'Inter',sans-serif}
    #gbtn>div{width:100%!important} #gbtn iframe{width:100%!important;border-radius:12px!important}
  `

  if (brandErr) return (
    <><style>{S}</style><div className="w"><div className="card"><div className="gl"/>
      <div style={{padding:48,textAlign:'center'}}>
        <div style={{fontSize:44,marginBottom:14}}>❌</div>
        <div style={{fontSize:16,fontWeight:700,marginBottom:10,fontFamily:"'Outfit',sans-serif"}}>Invalid QR Code</div>
        <div style={{fontSize:14,color:'#888',fontFamily:'Inter,sans-serif'}}>{brandErr}</div>
      </div>
    </div></div></>
  )

  if (!brand) return (
    <><style>{S}</style><div className="w"><div className="card"><div className="gl"/>
      <div style={{padding:64,textAlign:'center',color:'#666'}}>
        <div style={{width:28,height:28,borderRadius:'50%',border:'2px solid rgba(245,195,98,.3)',borderTopColor:'#F5C362',animation:'sp 1s linear infinite',margin:'0 auto 14px'}}/>
        <span style={{fontFamily:'Inter,sans-serif',fontSize:14}}>Loading...</span>
      </div>
    </div></div></>
  )

  return (
    <><style>{S}</style>
    <div className="w"><div className="card"><div className="gl"/>

      {/* Brand header */}
      {!['reward','feedback_done','already_done'].includes(screen) && (
        <div style={{padding:'20px 24px 0',textAlign:'center'}}>
          <div style={{display:'inline-flex',alignItems:'center',gap:7,background:'rgba(245,195,98,.06)',border:'1px solid rgba(245,195,98,.12)',borderRadius:100,padding:'4px 14px',marginBottom:12}}>
            <span style={{width:6,height:6,borderRadius:'50%',background:'#F5C362',display:'inline-block'}}/>
            <span style={{fontSize:11,fontWeight:600,color:'#F5C362',letterSpacing:'.08em',fontFamily:'Inter,sans-serif'}}>REVIEWRISE</span>
          </div>
          <div style={{width:56,height:56,borderRadius:18,background:'linear-gradient(135deg,#1A1A1A,#262626)',border:'1px solid rgba(255,255,255,.08)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,margin:'0 auto 10px',boxShadow:'0 4px 16px rgba(0,0,0,0.3)'}}>{brand.emoji}</div>
          <div style={{fontFamily:"'Outfit',sans-serif",fontSize:20,fontWeight:700,marginBottom:3,color:'#fff',letterSpacing:'-0.02em'}}>{brand.name}</div>
          <div style={{fontSize:13,color:'#888',marginBottom:16,fontFamily:'Inter,sans-serif'}}>
            {brand.location}{tableLabel ? ` · ${tableLabel}` : ''}
          </div>
        </div>
      )}

      <div className="body">

        {/* ══ WELCOME ════════════════════════════════════════ */}
        {screen==='welcome' && (
          <div className="scr">
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:22,fontWeight:700,textAlign:'center',marginBottom:14,lineHeight:1.25,letterSpacing:'-0.02em',color:'#fff'}}>
              Scan · Review · <span style={{color:'#F5C362'}}>Earn {brand.reward_offer}</span>
            </div>
            <div style={{background:'rgba(245,195,98,.04)',border:'1px solid rgba(245,195,98,.1)',borderRadius:18,padding:16,marginBottom:16,display:'flex',gap:14,alignItems:'center'}}>
              <div style={{fontSize:30}}>🎁</div>
              <div>
                <div style={{fontWeight:700,fontSize:16,color:'#F5C362',fontFamily:'Inter,sans-serif'}}>{brand.reward_offer}</div>
                <div style={{fontSize:12,color:'#888',fontFamily:'Inter,sans-serif',marginTop:2}}>Min ₹{brand.reward_min_order} · Valid {brand.coupon_validity_days} days</div>
              </div>
            </div>
            <div style={{fontSize:13,color:'#888',lineHeight:2.1,background:'#1A1A1A',borderRadius:16,padding:'14px 18px',marginBottom:18,fontFamily:'Inter,sans-serif',border:'1px solid rgba(255,255,255,.06)'}}>
              <span style={{color:'#F5C362',fontWeight:700}}>①</span> Sign in with Google<br/>
              <span style={{color:'#F5C362',fontWeight:700}}>②</span> Choose your rating<br/>
              <span style={{color:'#F5C362',fontWeight:700}}>③</span> Post on Google Maps<br/>
              <span style={{color:'#F5C362',fontWeight:700}}>④</span> Tap "I've Posted" → instant reward ✓
            </div>

            {user ? (
              <>
                <div className="acct">
                  <div className="av">{user.name?.[0]}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:600,fontSize:14,color:'#fff'}}>{user.name}</div>
                    <div style={{fontSize:12,color:'#F5C362',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user.email}</div>
                  </div>
                  <div style={{fontSize:11,color:'rgba(61,214,140,.8)',fontWeight:700}}>✓</div>
                </div>
                <button className="btn" onClick={()=>setScreen('rating')}>Continue as {user.name.split(' ')[0]} →</button>
                <button className="btn sec" onClick={switchAccount}>Switch Google account</button>
              </>
            ) : gState==='loading' ? (
              <div style={{height:50,borderRadius:14,background:'#fff',display:'flex',alignItems:'center',justifyContent:'center',gap:10,marginBottom:10}}>
                <div style={{width:18,height:18,borderRadius:'50%',border:'2px solid #ddd',borderTopColor:'#4285F4',animation:'sp .8s linear infinite'}}/>
                <span style={{fontSize:13,fontWeight:700,color:'#111'}}>Signing in...</span>
              </div>
            ) : (
              <>
                <div id="gbtn" ref={btnDiv} style={{width:'100%',minHeight:50,marginBottom:10}}/>
                {gState==='error' && (
                  <div style={{background:'rgba(240,119,119,.06)',border:'1px solid rgba(240,119,119,.2)',borderRadius:14,padding:'12px 16px',fontSize:13,color:'#F07777',lineHeight:1.6,fontFamily:'Inter,sans-serif'}}>⚠ {gError}</div>
                )}
              </>
            )}
          </div>
        )}

        {/* ══ RATING ═════════════════════════════════════════ */}
        {screen==='rating' && (
          <div className="scr">
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:20,fontWeight:700,marginBottom:6,color:'#fff',letterSpacing:'-0.01em'}}>How was your experience?</div>
            <p style={{fontSize:14,color:'#888',marginBottom:20,fontFamily:'Inter,sans-serif'}}>4★ or 5★ earns a reward coupon</p>
            <div style={{display:'flex',justifyContent:'center',gap:12,marginBottom:14}}>
              {[1,2,3,4,5].map(n=>(
                <div key={n} className={`star ${active>=n?'on':''}`}
                  onMouseEnter={()=>setHovered(n)} onMouseLeave={()=>setHovered(0)}
                  onClick={()=>handleRate(n)}>
                  {active>=n?'⭐':'☆'}
                </div>
              ))}
            </div>
            <div style={{textAlign:'center',fontSize:14,fontWeight:600,minHeight:22,color:'#F5C362',fontFamily:'Inter,sans-serif'}}>
              {active ? ['','Poor 😞','Below Average 😕','Average 😐','Good 😊','Excellent! 🤩'][active] : 'Tap to rate'}
            </div>
            {active >= 4 && (
              <div style={{marginTop:14,padding:12,background:'rgba(245,195,98,.04)',border:'1px solid rgba(245,195,98,.1)',borderRadius:14,fontSize:13,color:'#A1A1AA',textAlign:'center',fontFamily:'Inter,sans-serif'}}>
                ✨ Post on Google Maps → earn <strong style={{color:'#F5C362'}}>{brand.reward_offer}</strong>
              </div>
            )}
            {active > 0 && active < 4 && (
              <div style={{marginTop:14,padding:12,background:'rgba(240,119,119,.04)',border:'1px solid rgba(240,119,119,.1)',borderRadius:14,fontSize:13,color:'#A1A1AA',textAlign:'center',fontFamily:'Inter,sans-serif'}}>
                We're sorry! Your feedback goes privately to management.
              </div>
            )}
          </div>
        )}

        {/* ══ WRITE REVIEW (google screen) ═══════════════════ */}
        {screen==='google' && (
          <div className="scr">
            <div style={{background:'rgba(245,195,98,.04)',border:'1px solid rgba(245,195,98,.12)',borderRadius:16,padding:'14px 16px',marginBottom:14}}>
              <div style={{fontWeight:700,color:'#F5C362',marginBottom:6,fontSize:14,fontFamily:'Inter,sans-serif'}}>⚠ Important — use this Google account:</div>
              <div style={{display:'flex',alignItems:'center',gap:10,background:'rgba(0,0,0,.3)',borderRadius:12,padding:'9px 12px'}}>
                <div className="av" style={{width:28,height:28,fontSize:12}}>{user?.name?.[0]}</div>
                <span style={{fontWeight:600,fontSize:13,color:'#EDEDED',wordBreak:'break-all',fontFamily:'Inter,sans-serif'}}>{user?.email}</span>
              </div>
              <div style={{fontSize:12,color:'#666',marginTop:6,fontFamily:'Inter,sans-serif'}}>
                If Google Maps shows a different account → switch to this email first.
              </div>
            </div>

            <div style={{background:'#1A1A1A',borderRadius:14,padding:'12px 14px',display:'flex',alignItems:'center',gap:12,marginBottom:14,border:'1px solid rgba(255,255,255,.06)'}}>
              <span style={{fontSize:22}}>{brand.emoji}</span>
              <div>
                <div style={{fontWeight:600,fontSize:14,fontFamily:'Inter,sans-serif',color:'#fff'}}>{brand.name}</div>
                <div style={{color:'#FBBC04',fontSize:14}}>{'★'.repeat(rating)}{'☆'.repeat(5-rating)}</div>
              </div>
            </div>

            <textarea className="ta"
              placeholder={`What did you like? (Optional — you can post stars only)`}
              value={review} onChange={e=>setReview(e.target.value)}/>

            {review.trim() && (
              <div style={{marginBottom:14}}>
                <div style={{fontSize:12,color:'#666',marginBottom:5,fontFamily:'Inter,sans-serif'}}>👆 Tap to copy your review text:</div>
                <textarea readOnly value={review}
                  onFocus={e=>e.target.select()}
                  onClick={e=>{e.target.select();navigator.clipboard?.writeText(review).then(()=>{setClipOk(true);setTimeout(()=>setClipOk(false),5000)});try{document.execCommand('copy')}catch{}}}
                  style={{width:'100%',background:clipOk?'rgba(61,214,140,.06)':'rgba(245,195,98,.03)',border:`2px solid ${clipOk?'rgba(61,214,140,.3)':'rgba(245,195,98,.25)'}`,borderRadius:14,padding:'12px 14px',color:clipOk?'#3DD68C':'#EDEDED',fontSize:14,fontFamily:'Inter,sans-serif',resize:'none',height:64,cursor:'copy',outline:'none',transition:'all .2s'}}
                />
                {clipOk && <div style={{fontSize:12,color:'#3DD68C',fontWeight:600,marginTop:4,fontFamily:'Inter,sans-serif'}}>✓ Copied to clipboard!</div>}
              </div>
            )}

            <button className="btn" disabled={submitting} onClick={handleOpenMaps}>
              {submitting ? '🔄 Opening...' : '🗺️ Open Google Maps & Post Review ↗'}
            </button>
            <p style={{fontSize:12,color:'#555',textAlign:'center',marginBottom:0,fontFamily:'Inter,sans-serif'}}>Opens Google Maps as {user?.email}</p>
          </div>
        )}

        {/* ══ VERIFYING ══ */}
        {screen==='verifying' && (
          <div className="scr" style={{textAlign:'center'}}>
            <div style={{width:80,height:80,borderRadius:'50%',background:'rgba(245,195,98,.06)',border:'2px solid rgba(245,195,98,.15)',margin:'0 auto 18px',display:'flex',alignItems:'center',justifyContent:'center',fontSize:32,position:'relative'}}>
              🔍<div style={{position:'absolute',inset:-5,borderRadius:'50%',border:'2px solid transparent',borderTopColor:'#F5C362',animation:'sp 1.2s linear infinite'}}/>
            </div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:22,fontWeight:700,marginBottom:8,color:'#fff',letterSpacing:'-0.02em'}}>
              Verifying{['.','..','...',''][pollDots]}
            </div>
            <p style={{fontSize:14,color:'#888',marginBottom:20,lineHeight:1.8,fontFamily:'Inter,sans-serif'}}>
              Post 4★ or 5★ on Google Maps, then come back.<br/>
              <strong style={{color:'#A1A1AA'}}>We detect it automatically.</strong>
            </p>

            {/* Status steps */}
            <div style={{background:'#1A1A1A',border:'1px solid rgba(255,255,255,.06)',borderRadius:18,padding:18,marginBottom:16,textAlign:'left'}}>
              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
                <div style={{width:28,height:28,borderRadius:'50%',background:'rgba(61,214,140,.1)',border:'1px solid rgba(61,214,140,.2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,flexShrink:0,color:'#3DD68C'}}>✓</div>
                <div>
                  <div style={{fontSize:14,fontWeight:600,fontFamily:'Inter,sans-serif',color:'#fff'}}>Review session started</div>
                  <div style={{fontSize:12,color:'#888',fontFamily:'Inter,sans-serif',marginTop:1}}>Logged in as {user?.email}</div>
                </div>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
                <div style={{width:28,height:28,borderRadius:'50%',background:'rgba(245,195,98,.1)',border:'1px solid rgba(245,195,98,.2)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  <div style={{width:12,height:12,borderRadius:'50%',border:'2px solid rgba(245,195,98,.5)',borderTopColor:'#F5C362',animation:'sp 1s linear infinite'}}/>
                </div>
                <div>
                  <div style={{fontSize:14,fontWeight:600,fontFamily:'Inter,sans-serif',color:'#fff'}}>Scanning Google Maps</div>
                  <div style={{fontSize:12,color:'#888',fontFamily:'Inter,sans-serif',marginTop:1}}>Checking every 30 seconds for your review</div>
                </div>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                <div style={{width:28,height:28,borderRadius:'50%',background:'rgba(255,255,255,.03)',border:'1px solid rgba(255,255,255,.08)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,color:'#555',flexShrink:0}}>3</div>
                <div>
                  <div style={{fontSize:14,fontWeight:600,color:'#555',fontFamily:'Inter,sans-serif'}}>Reward issued automatically</div>
                  <div style={{fontSize:12,color:'#444',fontFamily:'Inter,sans-serif',marginTop:1}}>Appears here + saved in your profile</div>
                </div>
              </div>
            </div>

            {/* Open Maps button */}
            {reviewUrl && (
              <a href={reviewUrl} target="_blank" rel="noreferrer"
                style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,background:'#4285F4',borderRadius:14,padding:'13px',fontSize:14,color:'white',textDecoration:'none',marginBottom:12,fontWeight:700,fontFamily:'Inter,sans-serif',boxShadow:'0 4px 16px rgba(66,133,244,.3)',transition:'all .2s'}}>
                🗺️ Open Google Maps ↗
              </a>
            )}

            {/* Copy review text if they typed one */}
            {review.trim() && (
              <div style={{background:'#1A1A1A',border:'1px solid rgba(255,255,255,.06)',borderRadius:14,padding:'12px 16px',marginBottom:12,textAlign:'left'}}>
                <div style={{fontSize:11,color:'#666',marginBottom:5,textTransform:'uppercase',letterSpacing:'.05em',fontFamily:'Inter,sans-serif'}}>Paste this on Google Maps:</div>
                <div style={{fontSize:13,color:'#A1A1AA',lineHeight:1.7,marginBottom:8,fontFamily:'Inter,sans-serif'}}>{review}</div>
                <button onClick={()=>{navigator.clipboard?.writeText(review);setClipOk(true);setTimeout(()=>setClipOk(false),3000)}}
                  style={{fontSize:12,background:clipOk?'rgba(61,214,140,.06)':'rgba(255,255,255,.04)',border:`1px solid ${clipOk?'rgba(61,214,140,.2)':'rgba(255,255,255,.08)'}`,borderRadius:8,padding:'5px 14px',color:clipOk?'#3DD68C':'#A1A1AA',cursor:'pointer',fontFamily:'Inter,sans-serif',fontWeight:600,transition:'all .2s'}}>
                  {clipOk?'✓ Copied!':'Copy'}
                </button>
              </div>
            )}

            {/* Important note */}
            <div style={{background:'rgba(61,214,140,.03)',border:'1px solid rgba(61,214,140,.08)',borderRadius:14,padding:'12px 16px',marginBottom:14,fontSize:13,color:'#A1A1AA',lineHeight:1.7,fontFamily:'Inter,sans-serif'}}>
              💡 <strong style={{color:'#3DD68C'}}>You can close this page.</strong> Once your review appears on Google (usually 5–10 min), your reward will be ready in your profile automatically.
            </div>

            <button className="btn sec" onClick={()=>window.location.href='/'}>
              Go to Profile & Check Later →
            </button>
            <button className="btn sec" style={{marginTop:6}} onClick={()=>setScreen('google')}>← Go back</button>
          </div>
        )}

        {/* ══ REWARD ═════════════════════════════════════════ */}
        {screen==='reward' && (
          <div className="scr">
            <div style={{textAlign:'center',marginBottom:18}}>
              <div style={{fontSize:56,animation:'pop .5s cubic-bezier(0.16,1,0.3,1) both'}}>🏆</div>
              <div style={{fontFamily:"'Outfit',sans-serif",fontSize:24,fontWeight:700,marginBottom:10,color:'#fff',letterSpacing:'-0.02em'}}>
                Reward <span style={{color:'#F5C362'}}>Unlocked!</span>
              </div>
              <div style={{display:'inline-flex',alignItems:'center',gap:6,background:'rgba(61,214,140,.06)',border:'1px solid rgba(61,214,140,.12)',borderRadius:100,padding:'4px 16px',fontSize:12,fontWeight:600,color:'#3DD68C',fontFamily:'Inter,sans-serif'}}>
                ✓ Review Verified
              </div>
            </div>
            {coupon ? (
              <div className="cpn">
                <div style={{fontSize:13,color:'#888',marginBottom:8,fontFamily:'Inter,sans-serif'}}>Your reward coupon:</div>
                <div style={{fontFamily:'monospace',fontSize:30,fontWeight:900,color:'#F5C362',letterSpacing:'.12em',marginBottom:8}}>{coupon.code}</div>
                <div style={{fontSize:18,fontWeight:700,marginBottom:6,fontFamily:"'Outfit',sans-serif",color:'#fff'}}>{coupon.discount}</div>
                <div style={{fontSize:13,color:'#888',marginBottom:14,fontFamily:'Inter,sans-serif'}}>
                  Min order ₹{coupon.min_order} · Valid {brand.coupon_validity_days} days
                </div>
                <button onClick={()=>{navigator.clipboard?.writeText(coupon.code);setClipOk(true);setTimeout(()=>setClipOk(false),3000)}}
                  style={{background:'rgba(245,195,98,.08)',border:'1px solid rgba(245,195,98,.2)',borderRadius:12,padding:'10px 24px',color:'#F5C362',fontSize:13,cursor:'pointer',fontFamily:'Inter,sans-serif',fontWeight:700,transition:'all .2s'}}>
                  {clipOk?'✓ Copied!':'📋 Copy Code'}
                </button>
              </div>
            ) : (
              <div style={{textAlign:'center',padding:24,color:'#888',fontFamily:'Inter,sans-serif',fontSize:14}}>Reward issued! Show this screen to the cashier.</div>
            )}
            <div style={{background:'#1A1A1A',border:'1px solid rgba(255,255,255,.06)',borderRadius:16,padding:'12px 16px',marginBottom:12,fontSize:13,color:'#888',textAlign:'center',lineHeight:1.7,fontFamily:'Inter,sans-serif'}}>
              Show the code above to the cashier to redeem your discount.
            </div>
            <button className="btn sec" onClick={()=>window.location.href='/'}>Explore More Restaurants →</button>
          </div>
        )}

        {/* ══ ALREADY REVIEWED ═══════════════════════════════ */}
        {screen==='already_done' && alreadyDone && (
          <div className="scr" style={{textAlign:'center'}}>
            <div style={{fontSize:50,marginBottom:10}}>⭐</div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:20,fontWeight:700,marginBottom:10,color:'#fff',letterSpacing:'-0.01em'}}>Review Already Given!</div>
            <p style={{fontSize:14,color:'#888',lineHeight:1.7,marginBottom:16,fontFamily:'Inter,sans-serif'}}>
              You already reviewed <strong style={{color:'#F5C362'}}>{brand.name}</strong> and earned your reward.
            </p>
            {alreadyDone.coupon_code && (
              <div className="cpn">
                <div style={{fontSize:13,color:'#888',marginBottom:5,fontFamily:'Inter,sans-serif'}}>Your existing reward:</div>
                <div style={{fontFamily:'monospace',fontSize:26,fontWeight:900,color:'#F5C362',letterSpacing:'.1em',marginBottom:5}}>{alreadyDone.coupon_code}</div>
                <div style={{fontSize:16,fontWeight:700,marginBottom:5,fontFamily:"'Outfit',sans-serif",color:'#fff'}}>{alreadyDone.coupon_discount}</div>
                <div style={{fontSize:12,color:alreadyDone.coupon_status==='active'?'#3DD68C':'#888',fontFamily:'Inter,sans-serif',fontWeight:500}}>
                  {alreadyDone.coupon_status==='active'?'● Active — show to cashier':'● '+alreadyDone.coupon_status}
                </div>
              </div>
            )}
            <button className="btn" onClick={()=>window.location.href='/'}>Explore More Restaurants &amp; Win Rewards →</button>
          </div>
        )}

        {/* ══ FEEDBACK (1-3★) ════════════════════════════════ */}
        {screen==='feedback' && (
          <div className="scr">
            <div style={{textAlign:'center',fontSize:42,marginBottom:12}}>🤝</div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:18,fontWeight:700,textAlign:'center',marginBottom:6,color:'#fff'}}>Help us improve</div>
            <p style={{fontSize:14,color:'#888',textAlign:'center',lineHeight:1.7,marginBottom:16,fontFamily:'Inter,sans-serif'}}>
              Sent privately to management — never public.
            </p>
            <div style={{marginBottom:16}}>
              {CHIPS.map(c=>(
                <span key={c} className={`chip ${chips.includes(c)?'on':''}`}
                  onClick={()=>setChips(p=>p.includes(c)?p.filter(x=>x!==c):[...p,c])}>
                  {c}
                </span>
              ))}
            </div>
            <textarea className="ta" placeholder="Tell us more (optional)..." value={fbMsg} onChange={e=>setFbMsg(e.target.value)}/>
            <button className="btn" onClick={handleFeedback}>Send Feedback →</button>
            <button className="btn sec" onClick={()=>setScreen('rating')}>← Change rating</button>
          </div>
        )}

        {/* ══ FEEDBACK DONE ══════════════════════════════════ */}
        {screen==='feedback_done' && (
          <div className="scr" style={{textAlign:'center'}}>
            <div style={{fontSize:50,marginBottom:12}}>💌</div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:18,fontWeight:700,marginBottom:8,color:'#fff'}}>Thank you!</div>
            <p style={{fontSize:14,color:'#888',lineHeight:1.7,marginBottom:18,fontFamily:'Inter,sans-serif'}}>
              Your feedback has been sent privately to management.
            </p>
            <button className="btn" onClick={()=>window.location.href='/'}>Explore More Restaurants →</button>
          </div>
        )}

        {/* ══ EXPIRED / ERROR ════════════════════════════════ */}
        {screen==='expired' && (
          <div className="scr" style={{textAlign:'center'}}>
            <div style={{fontSize:52,marginBottom:14}}>⏱️</div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:20,fontWeight:700,color:'#F07777',marginBottom:10}}>Session Expired</div>
            <p style={{fontSize:14,color:'#888',lineHeight:1.7,marginBottom:18,fontFamily:'Inter,sans-serif'}}>
              {errMsg || 'Your session has expired.'}<br/>
              Make sure you posted from <strong style={{color:'#F5C362'}}>{user?.email}</strong> on Google Maps with 4★ or 5★.
            </p>
            <button className="btn" onClick={()=>{ setScreen('google'); setErrMsg('') }}>Try Again</button>
            <button className="btn sec" onClick={()=>window.location.href='/'}>Explore Other Restaurants →</button>
          </div>
        )}

      </div>
      <div className="ft">Powered by ReviewRise · SoftCraft Solutions</div>
    </div></div></>
  )
}
