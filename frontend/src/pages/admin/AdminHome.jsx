import { useState, useEffect } from 'react'
import api from '../../lib/axios'

const GREEN  = '#7BC940'
const DARK   = '#0D0D0D'
const GRAY   = '#6B7280'
const BORDER = '#E5E7EB'
const SURFACE= '#FFFFFF'
const BG     = '#F8F9FA'

const STATUS_CONFIG = {
  brief:       { label: 'Brief',         bg: '#F3F4F6', color: '#374151' },
  planning:    { label: 'Planification', bg: '#F3F4F6', color: '#374151' },
  in_progress: { label: 'En cours',      bg: `${GREEN}18`, color: GREEN },
  review:      { label: 'En révision',   bg: '#F3F4F6', color: '#374151' },
  delivered:   { label: 'Livré',         bg: `${GREEN}22`, color: '#2E7D32' },
  archived:    { label: 'Archivé',       bg: '#F3F4F6', color: '#9CA3AF' },
}

export default function AdminHome({ projects, tasks, meetings, deliverables,
  selectedProject, setSelectedProject, setActive, onProjectAdded }) {
  const [showModal, setShowModal] = useState(false)
  const [hoveredStat, setHoveredStat]   = useState(null)
  const [hoveredAction, setHoveredAction] = useState(null)
  const [hoveredProject, setHoveredProject] = useState(null)

  const total      = projects.length
  const inProgress = projects.filter(p => p.status === 'in_progress').length
  const delivered  = projects.filter(p => p.status === 'delivered').length
  const pending    = deliverables.filter(d => d.status === 'pending').length

  const STATS = [
    { label: 'Total projets',          value: total,      key: 'total' },
    { label: 'En cours',               value: inProgress, key: 'inprog' },
    { label: 'Livrés',                 value: delivered,  key: 'done' },
    { label: 'Livrables en attente',   value: pending,    key: 'pend' },
  ]

  const ACTIONS = [
    { label: 'Créer un projet',         action: () => setShowModal(true) },
    { label: 'Gérer les tâches',        action: () => setActive('tasks') },
    { label: 'Répondre aux messages',   action: () => setActive('messages') },
    { label: 'Planifier une réunion',   action: () => setActive('meetings') },
    { label: 'Envoyer un livrable',     action: () => setActive('deliverables') },
    { label: 'Voir les clients',        action: () => setActive('clients') },
  ]

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* ── Stats ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        {STATS.map((st, i) => (
          <div key={st.key}
            onMouseEnter={() => setHoveredStat(st.key)}
            onMouseLeave={() => setHoveredStat(null)}
            style={{
              background: SURFACE,
              border: `1px solid ${hoveredStat===st.key ? GREEN : BORDER}`,
              borderRadius:12, padding:'22px 20px',
              display:'flex', flexDirection:'column', gap:6,
              cursor:'default',
              transition:'all .25s',
              boxShadow: hoveredStat===st.key
                ? `0 4px 20px ${GREEN}18`
                : '0 1px 4px rgba(0,0,0,.04)',
              transform: hoveredStat===st.key ? 'translateY(-2px)' : 'none',
            }}>
            <p style={{ margin:0, fontSize:32, fontWeight:800,
              color: hoveredStat===st.key ? GREEN : DARK,
              transition:'color .25s' }}>
              {st.value}
            </p>
            <p style={{ margin:0, fontSize:13, color:GRAY, fontWeight:500 }}>
              {st.label}
            </p>
            {/* Mini bar */}
            <div style={{ height:3, background:BORDER, borderRadius:999, marginTop:4 }}>
              <div style={{
                height:'100%', borderRadius:999,
                background: hoveredStat===st.key ? GREEN : '#D1D5DB',
                width: total > 0 ? `${Math.max(8,(st.value/Math.max(total,1))*100)}%` : '8%',
                transition:'all .4s',
              }}/>
            </div>
          </div>
        ))}
      </div>

      {/* ── Repartition + Projets recents ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>

        {/* Repartition */}
        <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:14, padding:24 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
            <h3 style={{ margin:0, fontSize:15, fontWeight:700, color:DARK }}>
              Répartition des projets
            </h3>
            <span style={{ fontSize:12, color:GRAY }}>{total} total</span>
          </div>
          {Object.entries(STATUS_CONFIG).map(([key, conf]) => {
            const count = projects.filter(p => p.status === key).length
            const pct   = total ? Math.round((count/total)*100) : 0
            return (
              <div key={key} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
                <span style={{
                  minWidth:100, padding:'4px 10px', borderRadius:6,
                  background: conf.bg, color: conf.color,
                  fontSize:12, fontWeight:600, textAlign:'center',
                }}>
                  {conf.label}
                </span>
                <div style={{ flex:1, height:6, background:'#F3F4F6', borderRadius:999, overflow:'hidden' }}>
                  <div style={{
                    height:'100%', borderRadius:999,
                    background: key==='in_progress' || key==='delivered' ? GREEN : '#D1D5DB',
                    width:`${pct}%`,
                    transition:'width .5s ease',
                  }}/>
                </div>
                <span style={{ minWidth:28, textAlign:'right', fontSize:13, fontWeight:700, color:DARK }}>
                  {count}
                </span>
              </div>
            )
          })}
        </div>

        {/* Projets recents */}
        <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:14, padding:24 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
            <h3 style={{ margin:0, fontSize:15, fontWeight:700, color:DARK }}>
              Projets récents
            </h3>
            <button
              onClick={() => setShowModal(true)}
              onMouseEnter={e => { e.currentTarget.style.background=GREEN; e.currentTarget.style.color='#fff' }}
              onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color=GREEN }}
              style={{
                padding:'7px 16px', background:'transparent',
                border:`1.5px solid ${GREEN}`, borderRadius:8,
                color:GREEN, fontSize:13, fontWeight:700,
                cursor:'pointer', transition:'all .2s',
              }}>
              + Nouveau
            </button>
          </div>

          {projects.length === 0 ? (
            <div style={{ textAlign:'center', padding:'32px 0' }}>
              <p style={{ color:'#D1D5DB', fontSize:13 }}>Aucun projet pour l'instant</p>
              <button
                onClick={() => setShowModal(true)}
                style={{ marginTop:12, padding:'9px 20px', background:GREEN, color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontSize:13, fontWeight:700 }}>
                Créer le premier projet
              </button>
            </div>
          ) : (
            projects.slice(0,6).map(p => (
              <div key={p.id}
                onMouseEnter={() => setHoveredProject(p.id)}
                onMouseLeave={() => setHoveredProject(null)}
                onClick={() => { setSelectedProject(p); setActive('projects') }}
                style={{
                  display:'flex', justifyContent:'space-between', alignItems:'center',
                  padding:'11px 0', borderBottom:`1px solid ${BORDER}`,
                  cursor:'pointer', transition:'all .2s',
                  paddingLeft: hoveredProject===p.id ? 8 : 0,
                }}>
                <div>
                  <p style={{ margin:0, fontWeight:600, fontSize:14,
                    color: hoveredProject===p.id ? GREEN : DARK,
                    transition:'color .2s' }}>
                    {p.name}
                  </p>
                  <p style={{ margin:'2px 0 0', fontSize:12, color:GRAY }}>
                    {p.client?.name || 'Client non assigné'}
                  </p>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ textAlign:'right' }}>
                    <p style={{ margin:0, fontSize:13, fontWeight:700,
                      color: hoveredProject===p.id ? GREEN : DARK }}>
                      {p.progress || 0}%
                    </p>
                    <div style={{ width:60, height:4, background:'#F3F4F6', borderRadius:999, overflow:'hidden', marginTop:3 }}>
                      <div style={{ height:'100%', background:GREEN, borderRadius:999, width:`${p.progress||0}%` }}/>
                    </div>
                  </div>
                  <span style={{
                    padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600,
                    background: STATUS_CONFIG[p.status]?.bg,
                    color: STATUS_CONFIG[p.status]?.color,
                  }}>
                    {STATUS_CONFIG[p.status]?.label}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Actions rapides ── */}
      <div style={{ background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:14, padding:24 }}>
        <h3 style={{ margin:'0 0 16px', fontSize:15, fontWeight:700, color:DARK }}>
          Actions rapides
        </h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10 }}>
          {ACTIONS.map((a, i) => (
            <button key={i}
              onMouseEnter={() => setHoveredAction(i)}
              onMouseLeave={() => setHoveredAction(null)}
              onClick={a.action}
              style={{
                padding:'14px 10px', background: hoveredAction===i ? GREEN : '#F9FAFB',
                border:`1px solid ${hoveredAction===i ? GREEN : BORDER}`,
                borderRadius:10, cursor:'pointer',
                color: hoveredAction===i ? '#fff' : DARK,
                fontSize:12, fontWeight: hoveredAction===i ? 700 : 500,
                transition:'all .2s',
                transform: hoveredAction===i ? 'translateY(-2px)' : 'none',
                boxShadow: hoveredAction===i ? `0 6px 16px ${GREEN}30` : 'none',
              }}>
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {showModal && (
        <NewProjectModal
          onClose={() => setShowModal(false)}
          onCreated={p => { onProjectAdded(p); setShowModal(false) }}
        />
      )}
    </div>
  )
}

export function NewProjectModal({ onClose, onCreated }) {
  const [form, setForm]     = useState({ name:'', description:'', client_id:'', deadline:'', priority:'medium' })
  const [clients, setClients] = useState([])
  const [error, setError]   = useState('')
  const [saving, setSaving] = useState(false)
  const [focused, setFocused] = useState(null)
  const [btnHover, setBtnHover] = useState(false)

  useEffect(() => {
    api.get('/api/users-clients')
      .then(res => setClients(res.data))
      .catch(() => setClients([]))
  }, [])

  const inp = (id) => ({
    width:'100%', padding:'11px 14px',
    border:`1.5px solid ${focused===id ? GREEN : '#E5E7EB'}`,
    borderRadius:8, fontSize:14, boxSizing:'border-box',
    outline:'none', transition:'all .2s',
    boxShadow: focused===id ? `0 0 0 3px ${GREEN}18` : 'none',
    background: focused===id ? `${GREEN}04` : '#FAFAFA',
  })

  const create = async () => {
    if (!form.name || !form.client_id) { setError('Le nom et le client sont obligatoires.'); return }
    setSaving(true)
    try { const res = await api.post('/api/projects', form); onCreated(res.data) }
    catch (e) { setError(e.response?.data?.message || 'Erreur lors de la création') }
    setSaving(false)
  }

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
      <div style={{ background:'#fff', borderRadius:16, padding:32, width:520, maxWidth:'90vw', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 24px 60px rgba(0,0,0,.15)' }}>

        {/* Header modal */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
          <div>
            <h2 style={{ margin:'0 0 3px', fontSize:20, fontWeight:800, color:DARK }}>Nouveau projet</h2>
            <p style={{ margin:0, fontSize:13, color:GRAY }}>Créer et assigner un projet à un client</p>
          </div>
          <button onClick={onClose}
            onMouseEnter={e=>e.currentTarget.style.background='#F3F4F6'}
            onMouseLeave={e=>e.currentTarget.style.background='transparent'}
            style={{ width:34, height:34, borderRadius:'50%', border:`1px solid ${BORDER}`, background:'transparent', cursor:'pointer', fontSize:16, color:GRAY, transition:'all .2s', display:'flex', alignItems:'center', justifyContent:'center' }}>
            ✕
          </button>
        </div>

        {/* Divider */}
        <div style={{ height:2, background:`linear-gradient(90deg,${GREEN},${GREEN}22)`, borderRadius:999, marginBottom:24 }}/>

        {error && (
          <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', color:'#DC2626', padding:'11px 14px', borderRadius:8, fontSize:13, marginBottom:18 }}>
            {error}
          </div>
        )}

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div>
            <label style={lbl}>Nom du projet <span style={{color:GREEN}}>*</span></label>
            <input style={inp('name')} placeholder="Ex : Site vitrine, App mobile..."
              value={form.name} onChange={e=>setForm({...form,name:e.target.value})}
              onFocus={()=>setFocused('name')} onBlur={()=>setFocused(null)}/>
          </div>
          <div>
            <label style={lbl}>Description</label>
            <textarea style={{...inp('desc'), resize:'vertical'}} rows={3}
              placeholder="Décrivez brièvement le projet..."
              value={form.description} onChange={e=>setForm({...form,description:e.target.value})}
              onFocus={()=>setFocused('desc')} onBlur={()=>setFocused(null)}/>
          </div>
          <div>
            <label style={lbl}>Client <span style={{color:GREEN}}>*</span></label>
            <select style={inp('client')} value={form.client_id}
              onChange={e=>setForm({...form,client_id:e.target.value})}
              onFocus={()=>setFocused('client')} onBlur={()=>setFocused(null)}>
              <option value="">— Sélectionner un client —</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name} — {c.email}</option>
              ))}
            </select>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <div>
              <label style={lbl}>Deadline</label>
              <input type="date" style={inp('dl')} value={form.deadline}
                onChange={e=>setForm({...form,deadline:e.target.value})}
                onFocus={()=>setFocused('dl')} onBlur={()=>setFocused(null)}/>
            </div>
            <div>
              <label style={lbl}>Priorité</label>
              <select style={inp('pri')} value={form.priority}
                onChange={e=>setForm({...form,priority:e.target.value})}
                onFocus={()=>setFocused('pri')} onBlur={()=>setFocused(null)}>
                <option value="low">Basse</option>
                <option value="medium">Moyenne</option>
                <option value="high">Haute</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ display:'flex', gap:10, marginTop:24 }}>
          <button onClick={create} disabled={saving}
            onMouseEnter={()=>setBtnHover(true)}
            onMouseLeave={()=>setBtnHover(false)}
            style={{
              flex:1, padding:'12px', background: saving?'#D1D5DB':btnHover?'#6AB535':GREEN,
              color:'#fff', border:'none', borderRadius:8,
              cursor: saving?'not-allowed':'pointer',
              fontSize:14, fontWeight:700,
              transition:'all .2s',
              boxShadow: btnHover&&!saving ? `0 6px 18px ${GREEN}44` : 'none',
              transform: btnHover&&!saving ? 'translateY(-1px)' : 'none',
            }}>
            {saving ? 'Création...' : 'Créer le projet'}
          </button>
          <button onClick={onClose}
            onMouseEnter={e=>e.currentTarget.style.background='#F3F4F6'}
            onMouseLeave={e=>e.currentTarget.style.background='#fff'}
            style={{ padding:'12px 20px', background:'#fff', border:`1px solid ${BORDER}`, borderRadius:8, cursor:'pointer', fontSize:14, fontWeight:600, color:GRAY, transition:'all .2s' }}>
            Annuler
          </button>
        </div>
      </div>
    </div>
  )
}

const lbl = { display:'block', marginBottom:6, fontSize:13, fontWeight:600, color:'#374151' }