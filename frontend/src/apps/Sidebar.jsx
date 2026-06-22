export default function Sidebar({ logo, profile, nav, footer, onLogout }) {
  return (
    <div className="sidebar" style={{background:'rgba(17,17,17,0.6)',backdropFilter:'blur(24px)',borderRight:'1px solid rgba(255,255,255,0.06)',boxShadow:'4px 0 32px rgba(0,0,0,0.3)'}}>
      <div className="sb-head" style={{padding:'28px 24px 24px',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
        <div className="sb-logo">
          <div className="sb-logo-mark" style={{width:36,height:36,borderRadius:12,boxShadow:'0 4px 16px rgba(245,195,98,0.25), inset 0 1px 0 rgba(255,255,255,0.3)'}}>⭐</div>
          <div>
            <div className="sb-logo-text" style={{fontSize:20,color:'#fff',letterSpacing:'-0.02em'}}>{logo.title}</div>
            <div className="sb-logo-sub" style={{color:'#A1A1AA',letterSpacing:'.06em'}}>{logo.sub}</div>
          </div>
        </div>
      </div>
      
      <div className="sb-profile" style={{padding:'20px 24px',borderBottom:'1px solid rgba(255,255,255,0.04)',background:'rgba(255,255,255,0.02)',margin:'12px 12px 0',borderRadius:16}}>
        <div className="sb-avatar" style={{width:40,height:40,borderRadius:12,background:'linear-gradient(135deg,#262626,#1A1A1A)',border:'1px solid rgba(255,255,255,0.08)',boxShadow:'0 4px 12px rgba(0,0,0,0.2)'}}>{profile.avatar}</div>
        <div>
          <div className="sb-name" style={{fontSize:14,fontWeight:600,color:'#fff',fontFamily:"'Inter',sans-serif"}}>{profile.name}</div>
          <div className="sb-role" style={{fontSize:12,color:'#888',fontFamily:"'Inter',sans-serif"}}>{profile.role}</div>
        </div>
      </div>

      <div className="sb-nav" style={{padding:'16px 12px',gap:6}}>
        {nav.map((n,i) => (
          <button key={i} className={`nav-i ${n.active?'on':''}`} onClick={n.onClick}
            style={{padding:'12px 16px',borderRadius:12,fontSize:14,transition:'all .2s',fontFamily:"'Inter',sans-serif"}}>
            <span className="nav-ic" style={{fontSize:18,marginRight:4,filter:n.active?'drop-shadow(0 2px 4px rgba(245,195,98,.3))':'none'}}>{n.icon}</span>
            {n.label}
            {n.badge > 0 && <span className="nav-badge" style={{background:'linear-gradient(135deg,#F07777,#d65c5c)',boxShadow:'0 2px 8px rgba(240,119,119,0.3)'}}>{n.badge}</span>}
          </button>
        ))}
      </div>

      <div className="sb-foot" style={{padding:'20px 24px',borderTop:'1px solid rgba(255,255,255,0.06)'}}>
        <div style={{marginBottom:12,fontSize:12,color:'#888',fontFamily:"'Inter',sans-serif"}}>{footer}</div>
        {onLogout && (
          <button onClick={onLogout} style={{background:'rgba(240,119,119,0.06)',border:'1px solid rgba(240,119,119,0.15)',borderRadius:10,padding:'8px 16px',color:'#F07777',fontSize:12,fontWeight:600,cursor:'pointer',width:'100%',fontFamily:"'Inter',sans-serif",transition:'all .2s'}}>
            ↩ Logout
          </button>
        )}
      </div>
    </div>
  )
}
