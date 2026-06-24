const LogoutIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
)

export default function Sidebar({ logo, profile, nav, footer, onLogout }) {
  return (
    <div className="sidebar" style={{background:'#050505',borderRight:'1px solid rgba(255,255,255,0.05)',width:240}}>

      {/* Logo */}
      <div className="sb-head">
        <div className="sb-logo">
          <div style={{
            width:30,height:30,background:'#E9B84A',color:'#000',
            display:'flex',alignItems:'center',justifyContent:'center',
            flexShrink:0,fontWeight:700
          }}>
            {logo.icon || <span style={{fontSize:14}}>R</span>}
          </div>
          <div>
            <div className="sb-logo-text">{logo.title}</div>
            <div className="sb-logo-sub">{logo.sub}</div>
          </div>
        </div>
      </div>

      {/* Profile */}
      <div className="sb-profile">
        <div className="sb-avatar">
          <div style={{width:16,height:16,color:'#555'}}>{profile.avatar}</div>
        </div>
        <div style={{minWidth:0}}>
          <div className="sb-name" style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{profile.name}</div>
          <div className="sb-role">{profile.role}</div>
        </div>
      </div>

      {/* Navigation */}
      <div className="sb-nav">
        {nav.map((n, i) => (
          <button
            key={i}
            className={`nav-i${n.active ? ' on' : ''}`}
            onClick={n.onClick}
          >
            <span className="nav-ic">{n.icon}</span>
            <span style={{flex:1}}>{n.label}</span>
            {n.badge > 0 && (
              <span className="nav-badge">{n.badge}</span>
            )}
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className="sb-foot">
        <div style={{fontSize:11,color:'#333',marginBottom:12,textTransform:'uppercase',letterSpacing:'0.08em',fontWeight:600,fontFamily:"'Inter',sans-serif"}}>
          {footer}
        </div>
        {onLogout && (
          <button
            onClick={onLogout}
            style={{
              display:'flex',alignItems:'center',gap:8,
              background:'transparent',border:'none',
              color:'#444',fontSize:12,fontWeight:400,cursor:'pointer',
              padding:'6px 0',fontFamily:"'Inter',sans-serif",
              transition:'color .15s',letterSpacing:'-0.01em'
            }}
            onMouseEnter={e=>e.currentTarget.style.color='#F07777'}
            onMouseLeave={e=>e.currentTarget.style.color='#444'}
          >
            <LogoutIcon />
            Sign out
          </button>
        )}
      </div>
    </div>
  )
}
