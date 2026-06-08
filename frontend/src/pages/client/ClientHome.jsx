import { useState } from 'react'

const GREEN = '#7BC940'
const DARK  = '#0D0D0D'

const STATUS_STEPS = [
  { key: 'brief',       label: 'Brief',        desc: 'Collecte des informations' },
  { key: 'planning',    label: 'Planification', desc: 'Organisation du projet' },
  { key: 'in_progress', label: 'En cours',      desc: 'Developpement actif' },
  { key: 'review',      label: 'Validation',    desc: 'Verification des livrables' },
  { key: 'delivered',   label: 'Livre',         desc: 'Projet finalise' },
]

export default function ClientHome({ user, project, tasks, messages, meetings, deliverables, projects, setSelectedProject, setActive }) {
  const [hoveredAction, setHoveredAction] = useState(null)
  const [hoveredInfo, setHoveredInfo]     = useState(null)

  const progress    = tasks.length
    ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100)
    : project?.progress || 0
  const unread      = messages.filter(m => !m.is_read).length
  const upcoming    = meetings.find(m => m.status === 'scheduled')
  const lastMessage = messages[messages.length - 1]
  const lastDeliv   = deliverables[deliverables.length - 1]
  const currentStep = STATUS_STEPS.findIndex(s => s.key === project?.status)
  const hour        = new Date().getHours()
  const greeting    = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon apres-midi' : 'Bonsoir'

  const ACTIONS = [
    { label: 'Remplir mon brief',        page: 'brief',    primary: true,  desc: 'Envoyez vos informations a WebalProd' },
    { label: 'Envoyer un message',        page: 'messages', primary: false, desc: 'Contactez votre responsable' },
    { label: 'Voir l\'avancement',        page: 'tasks',    primary: false, desc: 'Suivez les etapes du projet' },
    { label: 'Mes reunions',              page: 'meetings', primary: false, desc: 'Consultez le calendrier' },
    { label: 'Valider les livrables',     page: 'files',    primary: false, desc: 'Approuvez les fichiers livres' },
  ]

  const INFOS = [
    {
      label: 'Dernier message',
      value: lastMessage ? lastMessage.content.substring(0, 50) + (lastMessage.content.length > 50 ? '...' : '') : 'Aucun message pour l\'instant',
      action: 'messages',
      tag: unread > 0 ? `${unread} nouveau(x)` : null,
    },
    {
      label: 'Prochaine reunion',
      value: upcoming
        ? new Date(upcoming.scheduled_at).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
        : 'Aucune reunion planifiee',
      action: 'meetings',
      tag: upcoming ? 'Planifiee' : null,
    },
    {
      label: 'Dernier livrable',
      value: lastDeliv ? lastDeliv.title : 'Aucun livrable partage',
      action: 'files',
      tag: lastDeliv?.status === 'pending' ? 'A valider' : null,
    },
  ]

  return (
    <div style={s.page}>

      {/* Bienvenue */}
      <div style={s.welcomeCard}>
        <div style={{ flex: 1 }}>
          <p style={s.greeting}>{greeting},</p>
          <h1 style={s.name}>{user?.name}</h1>
          <p style={s.welcomeDesc}>
            Bienvenue sur votre espace projet WebalProd. Suivez l'avancement de votre projet,
            communiquez avec votre responsable et validez vos livrables en temps reel.
          </p>
          <div style={s.welcomeTags}>
            <span style={s.tag} onClick={() => setActive('brief')}>Brief</span>
            <span style={s.tag} onClick={() => setActive('messages')}>Messages</span>
            <span style={s.tag} onClick={() => setActive('meetings')}>Reunions</span>
            <span style={s.tag} onClick={() => setActive('files')}>Livrables</span>
          </div>
        </div>
        <div style={s.wBadge}>
          <span style={s.wLetter}>W</span>
          <p style={s.wName}>WebalProd</p>
          <p style={s.wSub}>Espace client</p>
        </div>
      </div>

      {!project ? (
        <div style={s.emptyCard}>
          <div style={s.emptyW}>W</div>
          <h3 style={s.emptyTitle}>Aucun projet assigne</h3>
          <p style={s.emptyDesc}>
            Votre responsable WebalProd va bientot creer votre espace projet.
            En attendant, vous pouvez preparer vos informations pour le brief.
          </p>
          <button style={s.emptyBtn} onClick={() => setActive('brief')}>
            Preparer mon brief
          </button>
        </div>
      ) : (
        <>
          {projects.length > 1 && (
            <div style={s.selectorRow}>
              <span style={s.selectorLabel}>Projet actif :</span>
              <select style={s.select} value={project?.id || ''}
                onChange={e => setSelectedProject(projects.find(p => p.id == e.target.value))}>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          )}

          {/* Timeline */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>Parcours de votre projet</h3>
            <div style={s.timeline}>
              {STATUS_STEPS.map((step, i) => {
                const isDone    = i < currentStep
                const isCurrent = i === currentStep
                return (
                  <div key={step.key} style={s.timelineItem}>
                    {i < STATUS_STEPS.length - 1 && (
                      <div style={{ ...s.timelineLine, background: isDone ? GREEN : '#E5E7EB' }} />
                    )}
                    <div style={{
                      ...s.timelineDot,
                      background: isDone ? GREEN : isCurrent ? '#fff' : '#F3F4F6',
                      border: isCurrent ? `2.5px solid ${GREEN}` : isDone ? 'none' : '2px solid #E5E7EB',
                      boxShadow: isCurrent ? `0 0 0 5px ${GREEN}22` : 'none',
                    }}>
                      {isDone && <span style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>✓</span>}
                      {isCurrent && <span style={{ width: 10, height: 10, background: GREEN, borderRadius: '50%', display: 'block' }} />}
                    </div>
                    <p style={{ ...s.timelineLabel, color: isCurrent ? GREEN : isDone ? DARK : '#9CA3AF', fontWeight: isCurrent ? 700 : 400 }}>
                      {step.label}
                    </p>
                    <p style={{ ...s.timelineDesc, color: isCurrent ? '#4B5563' : '#9CA3AF' }}>{step.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Progression + Infos */}
          <div style={s.twoCol}>
            <div style={s.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: DARK }}>{project.name}</h3>
                  {project.description && <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6B7280' }}>{project.description}</p>}
                </div>
                <span style={{ fontSize: 36, fontWeight: 800, color: GREEN, lineHeight: 1 }}>{progress}%</span>
              </div>
              <div style={s.progressBg}>
                <div style={{ ...s.progressFill, width: `${progress}%` }} />
              </div>
              <p style={{ margin: '10px 0 0', fontSize: 13, color: '#6B7280' }}>
                {tasks.filter(t => t.status === 'done').length} / {tasks.length} taches completees
              </p>
              {project.deadline && (
                <div style={s.deadlineBox}>
                  <div>
                    <p style={{ margin: 0, fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Deadline</p>
                    <p style={{ margin: '2px 0 0', fontSize: 14, fontWeight: 700, color: DARK }}>
                      {new Date(project.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <button style={s.seeTasksBtn} onClick={() => setActive('tasks')}>Voir les etapes →</button>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {INFOS.map((item, i) => (
                <button key={i}
                  style={{ ...s.infoCard, ...(hoveredInfo === i ? s.infoCardHover : {}) }}
                  onMouseEnter={() => setHoveredInfo(i)}
                  onMouseLeave={() => setHoveredInfo(null)}
                  onClick={() => setActive(item.action)}>
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <p style={s.infoLabel}>{item.label}</p>
                    <p style={s.infoValue}>{item.value}</p>
                  </div>
                  {item.tag && <span style={s.infoTag}>{item.tag}</span>}
                  <span style={{ color: '#D1D5DB', fontSize: 18, marginLeft: 8 }}>→</span>
                </button>
              ))}
            </div>
          </div>

          {/* Actions rapides */}
          <div style={s.card}>
            <h3 style={{ ...s.cardTitle, marginBottom: 16 }}>Que souhaitez-vous faire ?</h3>
            <div style={s.actionsGrid}>
              {ACTIONS.map((a, i) => (
                <button key={i}
                  style={{
                    ...s.actionBtn,
                    ...(a.primary ? s.actionPrimary : {}),
                    ...(hoveredAction === i ? (a.primary ? s.actionPrimaryHover : s.actionHover) : {}),
                  }}
                  onMouseEnter={() => setHoveredAction(i)}
                  onMouseLeave={() => setHoveredAction(null)}
                  onClick={() => setActive(a.page)}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{a.label}</span>
                  <span style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>{a.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

const s = {
  page:           { display: 'flex', flexDirection: 'column', gap: 20 },
  welcomeCard:    { background: `linear-gradient(135deg, #0A0A0A 0%, #0D1F0D 60%, #0A1A0A 100%)`, borderRadius: 16, padding: '32px 36px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24 },
  greeting:       { margin: '0 0 2px', fontSize: 15, color: '#9CA3AF' },
  name:           { margin: '0 0 12px', fontSize: 32, fontWeight: 800, color: '#fff' },
  welcomeDesc:    { margin: '0 0 20px', fontSize: 14, color: '#6B7280', lineHeight: 1.7, maxWidth: 500 },
  welcomeTags:    { display: 'flex', gap: 8, flexWrap: 'wrap' },
  tag:            { padding: '5px 14px', background: 'rgba(123,201,64,0.15)', border: '1px solid rgba(123,201,64,0.3)', borderRadius: 20, fontSize: 12, color: '#7BC940', cursor: 'pointer', fontWeight: 600, transition: 'all 0.15s' },
  wBadge:         { textAlign: 'center', flexShrink: 0 },
  wLetter:        { display: 'flex', width: 64, height: 64, background: '#7BC940', borderRadius: '50%', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 900, color: '#fff', margin: '0 auto 8px', boxShadow: '0 0 24px rgba(123,201,64,0.4)' },
  wName:          { margin: '0 0 2px', fontSize: 14, fontWeight: 700, color: '#fff' },
  wSub:           { margin: 0, fontSize: 11, color: '#6B7280' },
  emptyCard:      { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: '60px 40px', textAlign: 'center' },
  emptyW:         { width: 64, height: 64, background: '#7BC940', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 900, color: '#fff', margin: '0 auto 20px' },
  emptyTitle:     { margin: '0 0 10px', fontSize: 20, fontWeight: 700, color: DARK },
  emptyDesc:      { margin: '0 0 24px', color: '#6B7280', fontSize: 14, lineHeight: 1.7, maxWidth: 400, marginLeft: 'auto', marginRight: 'auto' },
  emptyBtn:       { padding: '12px 28px', background: '#7BC940', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 700 },
  selectorRow:    { display: 'flex', alignItems: 'center', gap: 12 },
  selectorLabel:  { fontSize: 14, color: '#6B7280', fontWeight: 500 },
  select:         { padding: '8px 14px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 14, background: '#fff' },
  card:           { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: 24 },
  cardTitle:      { margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: DARK },
  timeline:       { display: 'flex', alignItems: 'flex-start' },
  timelineItem:   { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' },
  timelineLine:   { position: 'absolute', top: 16, left: '50%', width: '100%', height: 3, zIndex: 0, transition: 'background 0.3s' },
  timelineDot:    { width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, transition: 'all 0.3s', marginBottom: 10 },
  timelineLabel:  { margin: '0 0 4px', fontSize: 13, textAlign: 'center', transition: 'color 0.3s' },
  timelineDesc:   { margin: 0, fontSize: 11, textAlign: 'center', lineHeight: 1.4, color: '#9CA3AF' },
  twoCol:         { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  progressBg:     { height: 10, background: '#F3F4F6', borderRadius: 999, overflow: 'hidden' },
  progressFill:   { height: '100%', background: '#7BC940', borderRadius: 999, transition: 'width 0.8s ease' },
  deadlineBox:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, padding: '12px 16px', background: '#F9FAFB', borderRadius: 10, border: '1px solid #E5E7EB' },
  seeTasksBtn:    { fontSize: 13, color: '#7BC940', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 },
  infoCard:       { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left' },
  infoCardHover:  { border: '1px solid #7BC940', boxShadow: '0 2px 12px rgba(123,201,64,0.12)', transform: 'translateY(-1px)' },
  infoLabel:      { margin: '0 0 3px', fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue:      { margin: 0, fontSize: 13, color: DARK, fontWeight: 500 },
  infoTag:        { padding: '3px 10px', background: 'rgba(123,201,64,0.15)', color: '#7BC940', borderRadius: 20, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' },
  actionsGrid:    { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 },
  actionBtn:      { padding: '16px 10px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12, cursor: 'pointer', fontSize: 13, color: '#374151', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 },
  actionHover:    { border: '1px solid #D1D5DB', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', transform: 'translateY(-2px)' },
  actionPrimary:  { background: '#7BC940', border: '1px solid #7BC940', color: '#fff' },
  actionPrimaryHover: { background: '#6AB535', transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(123,201,64,0.3)' },
}