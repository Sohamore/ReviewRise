import { useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'https://reviewrise-production-2347.up.railway.app'

export default function LoginPage({ onLogin, targetApp }) {
  const [email,   setEmail]   = useState('')
  const [pass,    setPass]    = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ email: email.trim(), password: pass })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Login failed'); setLoading(false); return }
      localStorage.setItem('rr_token', data.token)
      localStorage.setItem('rr_user',  JSON.stringify(data.user))
      if (data.brand) localStorage.setItem('rr_brand', JSON.stringify(data.brand))
      onLogin(data.user, data.token)
    } catch(e) {
      setError('Cannot reach server. Check your internet connection.')
    }
    setLoading(false)
  }

  const isAdmin = targetApp === 'admin'

  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'#0A0A0A',padding:20,position:'relative',overflow:'hidden'}}>
      {/* Background glow orbs */}
      <div style={{position:'absolute',top:'-15%',left:'50%',transform:'translateX(-50%)',width:'600px',height:'400px',borderRadius:'50%',background:'radial-gradient(ellipse,rgba(245,195,98,.06),transparent 70%)',pointerEvents:'none'}}/>
      <div style={{position:'absolute',bottom:'-10%',left:'-10%',width:'400px',height:'400px',borderRadius:'50%',background:'radial-gradient(circle,rgba(106,163,248,.04),transparent 70%)',pointerEvents:'none'}}/>
      <div style={{position:'absolute',bottom:'20%',right:'-5%',width:'300px',height:'300px',borderRadius:'50%',background:'radial-gradient(circle,rgba(180,124,255,.03),transparent 70%)',pointerEvents:'none'}}/>

      <div style={{width:'100%',maxWidth:420,position:'relative',zIndex:1}}>
        <div style={{background:'rgba(17,17,17,0.8)',backdropFilter:'blur(20px)',WebkitBackdropFilter:'blur(20px)',border:'1px solid rgba(255,255,255,.08)',borderRadius:28,overflow:'hidden',boxShadow:'0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,.05)'}}>
          {/* Top accent line */}
          <div style={{height:2,background:'linear-gradient(90deg,transparent 10%,#F5C362 50%,transparent 90%)'}}/>

          <div style={{padding:'40px 36px 36px'}}>
            {/* Logo */}
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:36,justifyContent:'center'}}>
              <div style={{width:40,height:40,borderRadius:12,background:'linear-gradient(135deg,#d89e34,#F5C362)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,boxShadow:'0 4px 16px rgba(245,195,98,.3), inset 0 1px 0 rgba(255,255,255,.3)'}}>⭐</div>
              <div style={{fontSize:22,fontWeight:700,letterSpacing:'-0.02em',fontFamily:"'Outfit',sans-serif",color:'#fff'}}>ReviewRise</div>
            </div>

            {/* Title */}
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:700,textAlign:'center',marginBottom:8,color:'#fff',letterSpacing:'-0.02em'}}>
              {isAdmin ? 'Super Admin Login' : 'Brand Owner Login'}
            </div>
            <div style={{fontSize:14,color:'#888',textAlign:'center',marginBottom:32,fontFamily:'Inter,sans-serif'}}>
              {isAdmin ? 'SoftCraft Solutions · Admin Portal' : 'Manage reviews, coupons & discounts'}
            </div>

            {/* Error */}
            {error && (
              <div style={{background:'rgba(240,119,119,.06)',border:'1px solid rgba(240,119,119,.2)',borderRadius:14,padding:'12px 16px',fontSize:13,color:'#F07777',marginBottom:20,fontFamily:'Inter,sans-serif',display:'flex',alignItems:'center',gap:8}}>
                <span style={{fontSize:16}}>⚠</span> {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={submit}>
              <div style={{marginBottom:18}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#A1A1AA',marginBottom:8,fontFamily:'Inter,sans-serif'}}>Email</label>
                <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)}
                  placeholder={isAdmin ? 'admin@softcraftsolutions.in' : 'owner@brand.com'} required
                  style={{borderRadius:14,padding:'12px 16px',fontSize:14}}/>
              </div>
              <div style={{marginBottom:24}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#A1A1AA',marginBottom:8,fontFamily:'Inter,sans-serif'}}>Password</label>
                <input className="input" type="password" value={pass} onChange={e=>setPass(e.target.value)}
                  placeholder="Your password" required
                  style={{borderRadius:14,padding:'12px 16px',fontSize:14}}/>
              </div>
              <button type="submit" disabled={loading}
                style={{width:'100%',padding:15,borderRadius:14,border:'none',background:'linear-gradient(135deg,#d89e34,#F5C362)',color:'#0A0A0A',fontFamily:"'Inter',sans-serif",fontSize:15,fontWeight:700,cursor:loading?'not-allowed':'pointer',opacity:loading?.6:1,transition:'all .25s cubic-bezier(0.16,1,0.3,1)',boxShadow:'0 4px 16px rgba(245,195,98,.3), inset 0 1px 0 rgba(255,255,255,.3)'}}>
                {loading ? 'Logging in...' : 'Login →'}
              </button>
            </form>

            {/* Credentials hint */}
            <div style={{marginTop:24,padding:18,background:'rgba(255,255,255,.02)',border:'1px solid rgba(255,255,255,.06)',borderRadius:16,fontSize:13,color:'#888',lineHeight:1.9,fontFamily:'Inter,sans-serif'}}>
              {isAdmin ? (
                <><strong style={{color:'#A1A1AA'}}>Default credentials:</strong><br/>
                Email: admin@softcraftsolutions.in<br/>Password: Admin@123</>
              ) : (
                <><strong style={{color:'#A1A1AA'}}>Demo brands:</strong><br/>
                spice@gmail.com / Spice@123<br/>
                brew@gmail.com / Brew@123<br/>
                style@gmail.com / Style@123</>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{textAlign:'center',marginTop:20,fontSize:12,color:'#444',fontFamily:'Inter,sans-serif'}}>
          © ReviewRise by SoftCraft Solutions
        </div>
      </div>
    </div>
  )
}
