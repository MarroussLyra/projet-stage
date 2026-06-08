import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

const GREEN = '#5dbf13'
const DARK  = '#0D0D0D'

export default function Layout({ children, navItems, active, setActive }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [dark, setDark]             = useState(false)
  const [hoveredNav, setHoveredNav] = useState(null)
  const [hoveredBtn, setHoveredBtn] = useState(false)

  const handleLogout = () => {
    try {
      logout()
    } catch (e) {
      console.log(e)
    }
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const bg       = dark ? '#0D0D0D' : '#ffffff'
  const surface  = dark ? '#1A1A1A' : '#fff'
  const border   = dark ? 'rgba(255,255,255,0.08)' : '#E5E7EB'
  const text     = dark ? '#F9FAFB' : '#111827'
  const textSub  = dark ? '#9CA3AF' : '#6B7280'
  const navText  = dark ? '#ffffff' : '#000000'
  const contentBg= dark ? '#111111' : '#F1F5F9'

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', fontFamily: "'Segoe UI', sans-serif", background: contentBg, overflow: 'hidden' }}>

      {/* Sidebar */}
      <aside style={{ width: 230, background: bg, display: 'flex', flexDirection: 'column', flexShrink: 0, borderRight: `1px solid ${border}` }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 18px', borderBottom: `1px solid ${border}` }}>
         <img
  src="/logo.png"
  alt="Logo"
  style={{
    width: 34,
    height: 34,
    borderRadius: 8,
    objectFit: 'cover',
    flexShrink: 0
  }}
/>
          <div>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: dark ? '#fff' : DARK }}>WebalProd</p>
            <p style={{ margin: 0, fontSize: 11, color: textSub }}>Espace projet</p>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {navItems.filter(n => !n.hidden).map(item => {
            const isActive  = active === item.id
            const isHovered = hoveredNav === item.id
            return (
              <button
                key={item.id}
                onMouseEnter={() => setHoveredNav(item.id)}
                onMouseLeave={() => setHoveredNav(null)}
                onClick={() => setActive(item.id)}
                style={{
                  display: 'flex', alignItems: 'center', width: '100%',
                  padding: '11px 16px', border: 'none',
                  borderLeft: isActive ? `3px solid ${GREEN}` : '3px solid transparent',
                  background: isActive
                    ? (dark ? `${GREEN}20` : `${GREEN}12`)
                    : isHovered ? (dark ? 'rgba(255,255,255,0.05)' : '#F9FAFB') : 'none',
                  cursor: 'pointer',
                  color: isActive ? GREEN : isHovered ? (dark ? '#fff' : DARK) : navText,
                  fontSize: 14, fontWeight: isActive ? 700 : 500,
                  textAlign: 'left', borderRadius: '0 8px 8px 0',
                  transition: 'all 0.15s',
                }}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Dark mode */}
        <div style={{ padding: '10px 12px', borderTop: `1px solid ${border}` }}>
          <button
            onClick={() => setDark(!dark)}
            style={{
              width: '100%', padding: '9px 14px',
              background: dark ? `${GREEN}15` : '#F9FAFB',
              border: `1px solid ${dark ? GREEN + '44' : '#E5E7EB'}`,
              borderRadius: 8, cursor: 'pointer',
              color: dark ? GREEN : '#374151',
              fontSize: 13, fontWeight: 600,
              transition: 'all 0.2s',
            }}
          >
            {dark ? 'Mode clair' : 'Mode sombre'}
          </button>
        </div>

        {/* User */}
        <div style={{ padding: '14px 16px', borderTop: `1px solid ${border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: dark ? '#fff' : DARK, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'Utilisateur'}</p>
              <p style={{ margin: 0, fontSize: 11, color: textSub }}>{user?.role === 'admin' ? 'Responsable' : 'Client'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        {/* Header */}
        <header style={{ background: surface, borderBottom: `1px solid ${border}`, padding: '0 28px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
  

            <span style={{ color: '#D1D5DB' }}>|</span>
            <span style={{ fontSize: 14, color: textSub, fontWeight: 500 }}>
              {navItems.find(n => n.id === active)?.label || 'Accueil'}
            </span>
          </div>
          <button
            onMouseEnter={() => setHoveredBtn(true)}
            onMouseLeave={() => setHoveredBtn(false)}
            onClick={handleLogout}
            style={{
              padding: '8px 18px',
              background: hoveredBtn ? '#DC2626' : (dark ? 'rgba(255,255,255,0.06)' : '#F3F4F6'),
              color: hoveredBtn ? '#fff' : (dark ? '#D1D5DB' : '#374151'),
              border: `1px solid ${hoveredBtn ? '#DC2626' : border}`,
              borderRadius: 8, cursor: 'pointer',
              fontSize: 13, fontWeight: 600,
              transition: 'all 0.2s',
            }}
          >
            Se deconnecter
          </button>
        </header>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto', padding: '28px 32px', background: contentBg }}>
          {children}
        </div>
      </div>
    </div>
  )
}