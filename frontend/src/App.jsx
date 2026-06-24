import { useState, useEffect } from 'react'
import SuperAdmin     from './apps/SuperAdmin.jsx'
import BrandDashboard from './apps/BrandDashboard.jsx'
import CustomerReview from './apps/CustomerReview.jsx'
import DiscoveryApp   from './apps/DiscoveryApp.jsx'
import LoginPage      from './apps/LoginPage.jsx'
import PrivacyPolicy  from './apps/PrivacyPolicy.jsx'

const G = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap');
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}
:root{
  --bg:#050505;--panel:#0A0A0A;--card:#111111;--card2:#171717;--card3:#1E1E1E;
  --b1:rgba(255,255,255,0.1);--b2:rgba(255,255,255,0.15);
  --gold:#E9B84A;--gold2:rgba(233,184,74,.1);--goldb:rgba(233,184,74,.2);
  --text:#EDEDED;--muted:#888888;--muted2:#A1A1AA;
  --green:#3DD68C;--greenbg:rgba(61,214,140,.1);
  --red:#F07777;--redbg:rgba(240,119,119,.1);
  --blue:#6AA3F8;--bluebg:rgba(106,163,248,.1);
  --purple:#B47CFF;--purplebg:rgba(180,124,255,.1);
  --r:0px;--r2:0px;--r3:0px;
}
html,body,#root{background:var(--bg);color:var(--text);font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;min-height:100vh;}
::-webkit-scrollbar{width:4px;} ::-webkit-scrollbar-thumb{background:var(--card3);border-radius:0px;}
.fade{animation:fadeIn .4s ease-out both;}
@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes pop{0%{transform:scale(.95);opacity:0}100%{transform:scale(1);opacity:1}}

/* TYPOGRAPHY */
h1, h2, h3, h4, h5, .display-text { font-family: 'Inter', sans-serif; letter-spacing: -0.02em; }

/* BUTTONS */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:12px 20px;border-radius:0;border:1px solid var(--b2);background:var(--card2);color:var(--text);font-family:'Inter',sans-serif;font-size:13px;font-weight:500;cursor:pointer;transition:all .2s ease-out;}
.btn:hover{background:var(--card3);border-color:rgba(255,255,255,0.3);}
.btn:active{transform:scale(0.98);}
.btn.primary{background:var(--text);color:var(--bg);border:none;font-weight:600;}
.btn.primary:hover{background:#FFF;transform:translateY(-1px);}
.btn.danger{background:var(--redbg);color:var(--red);border-color:rgba(240,119,119,.2);}
.btn.danger:hover{background:rgba(240,119,119,.15);border-color:rgba(240,119,119,.3);}
.btn.success{background:var(--greenbg);color:var(--green);border-color:rgba(61,214,140,.2);}
.btn.sm{padding:8px 14px;font-size:12px;}
.btn:disabled{opacity:.5;cursor:not-allowed;transform:none;}

/* BADGES */
.badge{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:0;font-size:11px;font-weight:500;font-family:'Inter',sans-serif;letter-spacing:0.02em;}
.badge.green{background:var(--greenbg);color:var(--green);border:1px solid rgba(61,214,140,.2);}
.badge.red{background:var(--redbg);color:var(--red);border:1px solid rgba(240,119,119,.2);}
.badge.gold{background:var(--gold2);color:var(--gold);border:1px solid var(--goldb);}
.badge.blue{background:var(--bluebg);color:var(--blue);border:1px solid rgba(106,163,248,.2);}
.badge.purple{background:var(--purplebg);color:var(--purple);border:1px solid rgba(180,124,255,.2);}
.badge.muted{background:var(--card2);color:var(--muted2);border:1px solid var(--b1);}

/* INPUTS */
.input{width:100%;background:rgba(255,255,255,0.02) !important;border:1px solid rgba(255,255,255,0.08) !important;border-radius:0 !important;padding:14px 16px !important;color:#fff !important;font-family:'Inter',sans-serif !important;font-size:14px !important;outline:none !important;transition:border-color 0.2s, background 0.2s, box-shadow 0.2s !important;letter-spacing:-0.01em;}
.input:focus{border-color:#E9B84A !important;background:rgba(233,184,74,0.03) !important;box-shadow: 0 0 0 1px rgba(233,184,74,0.3) !important;}
.input::placeholder{color:#666 !important;}
select.input option { background: #fff !important; color: #000 !important; font-weight: 500; }
.label{display:block;font-size:11px;font-weight:700;color:#A1A1AA;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.1em;font-family:'Inter',sans-serif;}
.form-row{margin-bottom:24px;}

/* CARDS & TABLES */
.card-box{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:24px;position:relative;overflow:hidden;backdrop-filter:blur(12px);box-shadow:0 8px 24px rgba(0,0,0,0.2);transition:transform .2s ease;}
.table-wrap{background:var(--card);border:1px solid var(--b1);border-radius:0;overflow:hidden;}
.table-head,.table-row{display:grid;padding:16px 24px;gap:16px;align-items:center;font-size:13px;}
.table-head{background:rgba(255,255,255,0.02);color:var(--muted2);font-size:11px;text-transform:uppercase;letter-spacing:.06em;font-weight:600;border-bottom:1px solid var(--b1);}
.table-row{border-bottom:1px solid rgba(255,255,255,0.04);font-size:14px;transition:background .15s;cursor:default;}
.table-row:last-child{border-bottom:none;}
.table-row:hover{background:rgba(255,255,255,0.025);}

/* MODAL — Minimal */
.modal-overlay{
  position:fixed !important;top:0 !important;left:0 !important;right:0 !important;bottom:0 !important;
  z-index:99999 !important;
  background:rgba(0,0,0,.8);backdrop-filter:blur(4px);
  display:flex !important;align-items:center !important;justify-content:center !important;padding:20px;
}
.modal-box{
  background:#050505;
  border:1px solid rgba(255,255,255,.15);
  border-radius:0;
  padding:40px;
  width:100%;
  max-height:90vh;
  overflow-y:auto;
  animation:pop .2s ease-out both;
}

/* STATS */
.stat-row{display:grid;gap:24px;margin-bottom:32px;}
.stat-item{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:24px;backdrop-filter:blur(12px);box-shadow:0 8px 24px rgba(0,0,0,0.2);}
.stat-val{font-family:'Inter',sans-serif;font-size:36px;font-weight:600;letter-spacing:-.02em;line-height:1;margin-bottom:8px;color:#FFF;}
.stat-lbl{font-size:12px;color:var(--muted2);font-weight:500;text-transform:uppercase;letter-spacing:0.04em;}
.glass-card{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:24px;backdrop-filter:blur(14px);box-shadow:0 8px 32px rgba(0,0,0,0.25);transition:transform .2s ease;}
.glass-card:hover{transform:scale(1.02);}

/* LAYOUT */
.dash-layout{display:flex;min-height:100vh;position:relative;}
.sidebar{width:260px;flex-shrink:0;background:var(--panel);border-right:1px solid var(--b1);display:flex;flex-direction:column;position:sticky;top:0;height:100vh;overflow-y:auto;}
.main-area{flex:1;display:flex;flex-direction:column;min-width:0;overflow:hidden;background:#050505;}
.topbar{padding:20px 40px;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:space-between;background:rgba(10,10,10,0.6);backdrop-filter:blur(16px);position:sticky;top:0;z-index:10;}
.topbar-l .t1{font-family:'Inter',sans-serif;font-size:20px;font-weight:500;letter-spacing:-.01em;}
.topbar-l .t2{font-size:13px;color:var(--muted2);margin-top:4px;}
.topbar-r{display:flex;align-items:center;gap:16px;}
.content-area{padding:40px;flex:1;overflow-y:auto;}

/* SIDEBAR */
.sb-head{padding:28px 20px 20px;border-bottom:1px solid rgba(255,255,255,0.06);}
.sb-logo{display:flex;align-items:center;gap:12px;}
.sb-logo-mark{width:30px;height:30px;background:'#E9B84A';color:#000;display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;font-weight:700;}
.sb-logo-text{font-family:'Playfair Display',serif;font-size:20px;font-weight:600;letter-spacing:-0.02em;color:#FFF;line-height:1;}
.sb-logo-sub{font-size:10px;color:#444;letter-spacing:.1em;text-transform:uppercase;font-weight:600;margin-top:5px;}
.sb-profile{padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;gap:12px;}
.sb-avatar{width:34px;height:34px;background:#0A0A0A;border:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#888;}
.sb-name{font-size:13px;font-weight:500;color:#EDEDED;letter-spacing:-0.01em;}
.sb-role{font-size:11px;color:#444;margin-top:2px;letter-spacing:0.02em;}
.sb-nav{flex:1;padding:16px 12px;display:flex;flex-direction:column;gap:2px;}
.nav-i{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:0;font-size:13px;font-weight:400;color:#555;cursor:pointer;transition:color .15s,background .15s;position:relative;border:none;border-left:2px solid transparent;background:transparent;width:100%;text-align:left;letter-spacing:-0.01em;}
.nav-i:hover{color:#EDEDED;background:rgba(255,255,255,0.03);border-left-color:rgba(255,255,255,0.1);}
.nav-i.on{color:#fff;font-weight:500;background:rgba(233,184,74,0.06);border-left:2px solid #E9B84A;}
.nav-i.on .nav-ic{color:#E9B84A;}
.nav-ic{width:18px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.nav-badge{margin-left:auto;background:#E9B84A;color:#000;font-size:10px;font-weight:700;padding:1px 7px;letter-spacing:0.02em;}
.sb-foot{padding:16px 20px;border-top:1px solid rgba(255,255,255,0.06);}
`

export default function App() {
  const [app,   setApp]   = useState('discover')
  const [user,  setUser]  = useState(null)
  const [token, setToken] = useState(null)

  useEffect(() => {
    const path = window.location.pathname
    if      (path.startsWith('/admin'))   setApp('admin')
    else if (path.startsWith('/brand'))   setApp('brand')
    else if (path.startsWith('/review'))  setApp('review')
    else if (path.startsWith('/privacy')) setApp('privacy')
    else                                  setApp('discover')

    const t = localStorage.getItem('rr_token')
    const u = localStorage.getItem('rr_user')
    if (t) setToken(t)
    if (u) try { setUser(JSON.parse(u)) } catch{}
  }, [])

  const handleLogin = (u, t) => {
    setUser(u); setToken(t)
    localStorage.setItem('rr_token', t)
    localStorage.setItem('rr_user', JSON.stringify(u))
    if (u.role === 'superadmin')  setApp('admin')
    else if (u.role === 'brand_owner') setApp('brand')
    else setApp('discover')
  }

  const handleLogout = () => {
    localStorage.clear()
    setUser(null); setToken(null)
    setApp('discover')
  }

  const render = () => {
    if (app === 'review')   return <CustomerReview />
    if (app === 'privacy')  return <PrivacyPolicy />
    if (app === 'discover') return <DiscoveryApp user={user} />
    if (!token) return <LoginPage onLogin={handleLogin} targetApp={app} />
    if (app === 'admin') return <SuperAdmin user={user} onLogout={handleLogout} />
    if (app === 'brand') return <BrandDashboard user={user} onLogout={handleLogout} />
    return <DiscoveryApp user={user} />
  }

  return (
    <>
      <style>{G}</style>
      {render()}
    </>
  )
}
