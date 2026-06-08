import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../lib/axios'
import logo from '../assets/logo-webal.jpg'

const GREEN = '#7BC940'
const DARK  = '#0A0A0A'

export default function LoginPage() {
  const [tab, setTab]         = useState('login')
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]       = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError]     = useState(null)
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState(null)
  const [mounted, setMounted] = useState(false)
  const [hovered, setHovered] = useState(null) // 'logo','btn','feat-0..3','tab-login','tab-register'
  const { login } = useAuthStore()
  const navigate  = useNavigate()

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t) }, [])

  const handleLogin = async (e) => {
    e.preventDefault(); setError(null); setLoading(true)
    try { const u = await login(email, password); navigate(u.role === 'admin' ? '/admin' : '/dashboard') }
    catch (err) { setError(err.response?.data?.message || 'Email ou mot de passe incorrect') }
    finally { setLoading(false) }
  }

  const handleRegister = async (e) => {
    e.preventDefault(); setError(null); setLoading(true)
    try { await api.post('/api/register', { name, email, password }); const u = await login(email, password); navigate('/dashboard') }
    catch (err) { setError(err.response?.data?.message || "Erreur lors de l'inscription") }
    finally { setLoading(false) }
  }

  const inp = (id) => ({
    width: '100%', padding: '13px 16px',
    border: `1.5px solid ${focused === id ? GREEN : '#252525'}`,
    borderRadius: 10, fontSize: 14, color: '#fff',
    background: '#141414', boxSizing: 'border-box', outline: 'none',
    transition: 'all 0.3s',
    boxShadow: focused === id ? `0 0 0 3px ${GREEN}22, 0 0 16px ${GREEN}18` : 'none',
    transform: focused === id ? 'scale(1.015)' : 'scale(1)',
  })

  const FEATURES = [
    'Suivi de projet en temps réel',
    'Communication centralisée',
    'Validation des livrables',
    'Gestion des réunions',
  ]

  const css = `
    @keyframes fadeSlideLeft {
      from { opacity:0; transform:translateX(-32px); }
      to   { opacity:1; transform:translateX(0); }
    }
    @keyframes fadeSlideRight {
      from { opacity:0; transform:translateX(32px); }
      to   { opacity:1; transform:translateX(0); }
    }
    @keyframes fadeUp {
      from { opacity:0; transform:translateY(18px); }
      to   { opacity:1; transform:translateY(0); }
    }
    @keyframes glow {
      0%,100% { box-shadow:0 0 24px ${GREEN}44; }
      50%      { box-shadow:0 0 48px ${GREEN}88, 0 0 80px ${GREEN}22; }
    }
    @keyframes spin {
      to { transform:rotate(360deg); }
    }
    @keyframes bgPulse {
      0%,100% { transform:scale(1);   opacity:.6; }
      50%      { transform:scale(1.2); opacity:1; }
    }
    @keyframes dividerGrow {
      from { width:0; }
      to   { width:60px; }
    }
    @keyframes textShine {
      from { background-position: -200% center; }
      to   { background-position:  200% center; }
    }
  `

  return (
    <div style={{ display:'flex', height:'100vh', width:'100vw', fontFamily:"'Segoe UI',sans-serif", overflow:'hidden' }}>
      <style>{css}</style>

      {/* ══ GAUCHE ══ */}
      <div style={{ flex:1, background:DARK, position:'relative', display:'flex', flexDirection:'column', justifyContent:'center', overflow:'hidden' }}>

        {/* Blobs décoratifs */}
        {[
          { w:560, h:560, t:'-120px', l:'-120px', delay:'0s' },
          { w:320, h:320, b:'40px',   r:'-60px',  delay:'2s' },
          { w:200, h:200, t:'40%',    l:'55%',    delay:'1s' },
        ].map((b,i) => (
          <div key={i} style={{
            position:'absolute',
            width:b.w, height:b.h, borderRadius:'50%',
            background:`radial-gradient(circle, ${GREEN}10 0%, transparent 70%)`,
            top:b.t, left:b.l, bottom:b.b, right:b.r,
            animation:`bgPulse ${4+i}s ease-in-out ${b.delay} infinite`,
            pointerEvents:'none',
          }}/>
        ))}

        <div style={{
          position:'relative', zIndex:1, padding:'0 56px',
          opacity: mounted ? 1 : 0, transition:'opacity .5s',
        }}>

          {/* Logo */}
          <div
            onMouseEnter={() => setHovered('logo')}
            onMouseLeave={() => setHovered(null)}
            onClick={() => {}}
            style={{
              display:'flex', alignItems:'center', gap:22, marginBottom:36,
              cursor:'default',
              animation: mounted ? 'fadeSlideLeft .65s ease both' : 'none',
            }}
          >
            <img src={logo} alt="WebalProd"
              style={{
                width: hovered==='logo' ? 108 : 96,
                height: hovered==='logo' ? 108 : 96,
                borderRadius: 22,
                objectFit:'cover',
                transition:'all .4s cubic-bezier(.34,1.56,.64,1)',
                animation:'glow 3s ease-in-out infinite',
                transform: hovered==='logo' ? 'rotate(-4deg) scale(1.06)' : 'rotate(0) scale(1)',
                filter: hovered==='logo' ? `drop-shadow(0 0 18px ${GREEN})` : 'none',
              }}
            />
            <div>
              <h1 style={{
                margin:'0 0 5px', fontWeight:900, color:'#fff', letterSpacing:.4,
                fontSize: hovered==='logo' ? 34 : 30,
                transition:'font-size .3s',
                background: hovered==='logo'
                  ? `linear-gradient(90deg,#fff 0%,${GREEN} 50%,#fff 100%)`
                  : 'none',
                backgroundSize:'200% auto',
                WebkitBackgroundClip: hovered==='logo' ? 'text' : 'unset',
                WebkitTextFillColor: hovered==='logo' ? 'transparent' : 'unset',
                animation: hovered==='logo' ? 'textShine .8s linear infinite' : 'none',
              }}>WebalProd</h1>
              <p style={{ margin:0, fontSize:12, color:'#4A4A4A', transition:'color .3s', ...(hovered==='logo' ? {color:'#666'} : {}) }}>
                Agence de Développement Web & Mobile
              </p>
            </div>
          </div>

          {/* Divider */}
          <div style={{
            height:3, background:`linear-gradient(90deg,${GREEN},${GREEN}44)`,
            borderRadius:999, marginBottom:30,
            boxShadow:`0 0 10px ${GREEN}`,
            animation: mounted ? 'dividerGrow .8s ease .35s both' : 'none',
          }}/>

          {/* Slogan */}
          <h2 style={{
            margin:'0 0 14px', fontSize:38, fontWeight:900,
            color:'#fff', lineHeight:1.18,
            animation: mounted ? 'fadeSlideLeft .7s ease .2s both' : 'none',
          }}>
            Éclairez vos idées.<br/>
            <span style={{ color:GREEN, textShadow:`0 0 20px ${GREEN}66` }}>
              Capturez vos visions.
            </span>
          </h2>

          <p style={{
            margin:'0 0 34px', fontSize:14, color:'#4A4A4A',
            lineHeight:1.8, maxWidth:430,
            animation: mounted ? 'fadeSlideLeft .7s ease .3s both' : 'none',
          }}>
            Gérez vos projets clients de A à Z. Brief, planification,
            suivi, validation et livraison — tout en un seul espace.
          </p>

          {/* Features */}
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {FEATURES.map((f,i) => {
              const key = `feat-${i}`
              const isH = hovered === key
              return (
                <div key={i}
                  onMouseEnter={() => setHovered(key)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    display:'flex', alignItems:'center', gap:14,
                    padding:'11px 16px', borderRadius:12,
                    background: isH ? `${GREEN}14` : 'transparent',
                    border:`1px solid ${isH ? GREEN+'44' : 'transparent'}`,
                    cursor:'default',
                    transition:'all .25s',
                    transform: isH ? 'translateX(8px)' : 'translateX(0)',
                    animation: mounted ? `fadeSlideLeft .6s ease ${.4+i*.08}s both` : 'none',
                  }}
                >
                  <div style={{
                    width:8, height:8, borderRadius:'50%',
                    background:GREEN, flexShrink:0,
                    boxShadow: isH ? `0 0 12px ${GREEN}` : `0 0 6px ${GREEN}`,
                    transform: isH ? 'scale(1.5)' : 'scale(1)',
                    transition:'all .25s',
                  }}/>
                  <span style={{
                    fontSize:14,
                    color: isH ? '#fff' : '#666',
                    fontWeight: isH ? 600 : 400,
                    transition:'all .25s',
                  }}>{f}</span>
                </div>
              )
            })}
          </div>
        </div>

        <p style={{ position:'absolute', bottom:18, left:56, fontSize:11, color:'#2A2A2A', margin:0 }}>
          © 2026 WebalProd — Salé, Maroc
        </p>
      </div>

      {/* ══ DROITE ══ */}
      <div style={{
        width:500, background:'#0F0F0F',
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:'40px 48px', borderLeft:'1px solid #1A1A1A',
        animation: mounted ? 'fadeSlideRight .65s ease both' : 'none',
      }}>
        <div style={{ width:'100%' }}>

          {/* Header */}
          <div style={{
            display:'flex', alignItems:'center', gap:16, marginBottom:30,
            animation: mounted ? 'fadeUp .6s ease .2s both' : 'none',
          }}>
            <img src={logo} alt="logo" style={{
              width:56, height:56, borderRadius:14, objectFit:'cover',
              boxShadow:`0 0 20px ${GREEN}44`,
              animation:'glow 3s ease-in-out infinite',
            }}/>
            <div>
              <h2 style={{ margin:'0 0 3px', fontSize:22, fontWeight:800, color:'#fff' }}>
                {tab==='login' ? 'Bienvenue !' : 'Créer un compte'}
              </h2>
              <p style={{ margin:0, fontSize:12, color:'#444' }}>
                {tab==='login' ? 'Connectez-vous à votre espace client' : 'Rejoignez la plateforme WebalProd'}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div style={{
            display:'flex', background:'#141414',
            borderRadius:12, padding:4, marginBottom:26,
            border:'1px solid #1F1F1F',
            animation: mounted ? 'fadeUp .6s ease .3s both' : 'none',
          }}>
            {[['login','Connexion'],['register','Inscription']].map(([t,label]) => (
              <button key={t}
                onMouseEnter={() => setHovered(`tab-${t}`)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => { setTab(t); setError(null) }}
                style={{
                  flex:1, padding:'11px', border:'none', borderRadius:9,
                  cursor:'pointer', fontSize:13,
                  fontWeight: tab===t ? 700 : 500,
                  color: tab===t ? '#fff' : hovered===`tab-${t}` ? '#aaa' : '#444',
                  background: tab===t
                    ? `linear-gradient(135deg,${GREEN},#5A9E2F)`
                    : 'none',
                  boxShadow: tab===t ? `0 4px 16px ${GREEN}44` : 'none',
                  transition:'all .25s',
                  transform: tab===t ? 'scale(1.02)' : hovered===`tab-${t}` ? 'scale(1.01)' : 'scale(1)',
                }}
              >{label}</button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.3)',
              color:'#FCA5A5', padding:'12px 16px', borderRadius:10,
              fontSize:13, marginBottom:18,
              display:'flex', alignItems:'center', gap:8,
              animation:'fadeUp .3s ease',
            }}>
              <span>⚠</span>{error}
            </div>
          )}

          {/* Forms */}
          <div style={{ animation: mounted ? 'fadeUp .6s ease .4s both' : 'none' }}>
            {tab==='login' ? (
              <form onSubmit={handleLogin}>
                <Fld label="Adresse email">
                  <input style={inp('email')} type="email" placeholder="votre@email.com"
                    value={email} onChange={e=>setEmail(e.target.value)}
                    onFocus={()=>setFocused('email')} onBlur={()=>setFocused(null)} required/>
                </Fld>
                <Fld label="Mot de passe">
                  <div style={{position:'relative'}}>
                    <input style={{...inp('pw'), paddingRight:46}}
                      type={showPass?'text':'password'} placeholder="••••••••"
                      value={password} onChange={e=>setPassword(e.target.value)}
                      onFocus={()=>setFocused('pw')} onBlur={()=>setFocused(null)} required/>
                    <button type="button" onClick={()=>setShowPass(!showPass)}
                      onMouseEnter={e=>e.currentTarget.style.color=GREEN}
                      onMouseLeave={e=>e.currentTarget.style.color='#555'}
                      style={{position:'absolute',right:14,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:16,color:'#555',transition:'color .2s'}}>
                      {showPass?'.':'👁'}
                    </button>
                  </div>
                </Fld>
                <Btn loading={loading} green={GREEN}
                  onEnter={()=>setHovered('btn')} onLeave={()=>setHovered(null)} isHover={hovered==='btn'}>
                  {loading ? <Spinner/> : 'Se connecter →'}
                </Btn>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <Fld label="Nom complet">
                  <input style={inp('nm')} type="text" placeholder="Votre nom complet"
                    value={name} onChange={e=>setName(e.target.value)}
                    onFocus={()=>setFocused('nm')} onBlur={()=>setFocused(null)} required/>
                </Fld>
                <Fld label="Adresse email">
                  <input style={inp('em2')} type="email" placeholder="votre@email.com"
                    value={email} onChange={e=>setEmail(e.target.value)}
                    onFocus={()=>setFocused('em2')} onBlur={()=>setFocused(null)} required/>
                </Fld>
                <Fld label="Mot de passe">
                  <input style={inp('pw2')} type="password" placeholder="Minimum 6 caractères"
                    value={password} onChange={e=>setPassword(e.target.value)}
                    onFocus={()=>setFocused('pw2')} onBlur={()=>setFocused(null)} required/>
                </Fld>
                <Btn loading={loading} green={GREEN}
                  onEnter={()=>setHovered('btn')} onLeave={()=>setHovered(null)} isHover={hovered==='btn'}>
                  {loading ? <Spinner/> : 'Créer mon compte →'}
                </Btn>
              </form>
            )}
          </div>

          <p style={{textAlign:'center',color:'#222',fontSize:11,marginTop:28}}>
            © 2026 WebalProd — Tous droits réservés
          </p>
        </div>
      </div>
    </div>
  )
}

function Fld({ label, children }) {
  return (
    <div style={{marginBottom:18}}>
      <label style={{display:'block',marginBottom:7,fontSize:11,fontWeight:600,color:'#444',textTransform:'uppercase',letterSpacing:.8}}>
        {label}
      </label>
      {children}
    </div>
  )
}

function Btn({ loading, green, onEnter, onLeave, isHover, children }) {
  return (
    <button type="submit" disabled={loading}
      onMouseEnter={onEnter} onMouseLeave={onLeave}
      style={{
        width:'100%', padding:'14px', border:'none', borderRadius:10,
        fontSize:14, fontWeight:700, letterSpacing:.3,
        cursor: loading ? 'not-allowed' : 'pointer',
        color: loading ? '#555' : '#fff',
        background: loading ? '#1A1A1A' : isHover
          ? `linear-gradient(135deg,#6AB535,${green})`
          : `linear-gradient(135deg,${green},#5A9E2F)`,
        transition:'all .25s',
        transform: isHover && !loading ? 'translateY(-2px)' : 'none',
        boxShadow: isHover && !loading ? `0 10px 28px ${green}55` : `0 4px 14px ${green}30`,
        marginTop:8,
      }}>
      {children}
    </button>
  )
}

function Spinner() {
  return (
    <span style={{display:'flex',alignItems:'center',justifyContent:'center',gap:9}}>
      <span style={{
        display:'inline-block', width:14, height:14,
        border:'2px solid rgba(255,255,255,.3)',
        borderTopColor:'#fff', borderRadius:'50%',
        animation:'spin .7s linear infinite',
      }}/>
      Chargement...
    </span>
  )
}