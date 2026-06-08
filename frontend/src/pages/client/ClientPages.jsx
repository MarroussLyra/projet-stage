// ─── ClientBrief.jsx ─────────────────────────────────────────────────────────
import { useEffect, useState } from 'react'
import api from '../../lib/axios'

export function ClientBrief({ project }) {
  const [brief, setBrief]   = useState({ project_type: '', objectives: '', target_audience: '', design_preferences: '', budget: '', competitors: '', inspirations: '' })
  const [saved, setSaved]   = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!project) return
    api.get(`/api/projects/${project.id}/brief`)
      .then(res => { if (res.data) setBrief(b => ({ ...b, ...res.data })) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [project])

  const save = async () => {
    if (!project) return
    await api.post(`/api/projects/${project.id}/brief`, brief)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (!project) return <Empty msg="Sélectionnez un projet pour remplir le brief." />
  if (loading)  return <p style={{ color: '#94A3B8' }}>Chargement...</p>

  const fields = [
    { key: 'project_type',        label: 'Type de projet',        placeholder: 'Site web, application mobile, e-commerce...', type: 'input' },
    { key: 'objectives',          label: 'Objectifs',             placeholder: 'Décrivez vos objectifs principaux...', type: 'textarea' },
    { key: 'target_audience',     label: 'Audience cible',        placeholder: 'Qui sont vos utilisateurs ?', type: 'textarea' },
    { key: 'design_preferences',  label: 'Préférences design',    placeholder: 'Style, couleurs, inspirations...', type: 'textarea' },
    { key: 'budget',              label: 'Budget estimé (MAD)',   placeholder: 'Ex : 15000', type: 'input' },
    { key: 'competitors',         label: 'Concurrents',           placeholder: 'Sites ou apps similaires...', type: 'textarea' },
    { key: 'inspirations',        label: 'Inspirations',          placeholder: 'Liens ou exemples que vous aimez...', type: 'textarea' },
  ]

  return (
    <div style={s.card}>
      <h2 style={s.pageTitle}>Formulaire de brief</h2>
      <p style={s.pageSub}>Ces informations permettront à votre responsable de mieux comprendre votre projet.</p>
      <div style={s.grid2}>
        {fields.map(f => (
          <div key={f.key} style={f.type === 'textarea' ? { gridColumn: '1 / -1' } : {}}>
            <label style={s.label}>{f.label}</label>
            {f.type === 'textarea'
              ? <textarea style={s.textarea} rows={3} placeholder={f.placeholder} value={brief[f.key] || ''} onChange={e => setBrief({ ...brief, [f.key]: e.target.value })} />
              : <input style={s.input} placeholder={f.placeholder} value={brief[f.key] || ''} onChange={e => setBrief({ ...brief, [f.key]: e.target.value })} />
            }
          </div>
        ))}
      </div>
      <button style={{ ...s.btn, ...(saved ? { background: '#16A34A' } : {}) }} onClick={save}>
        {saved ? 'Sauvegardé avec succès' : 'Sauvegarder le brief'}
      </button>
    </div>
  )
}

// ─── ClientTasks.jsx ──────────────────────────────────────────────────────────
export function ClientTasks({ tasks, project }) {
  const STATUS = { todo: { label: 'A faire', color: '#64748B', bg: '#F1F5F9' }, in_progress: { label: 'En cours', color: '#1E40AF', bg: '#DBEAFE' }, done: { label: 'Termine', color: '#166534', bg: '#DCFCE7' }, blocked: { label: 'Bloque', color: '#991B1B', bg: '#FEE2E2' } }
  const done  = tasks.filter(t => t.status === 'done').length
  const pct   = tasks.length ? Math.round((done / tasks.length) * 100) : project?.progress || 0

  return (
    <div>
      <div style={s.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={s.pageTitle}>Avancement du projet</h2>
          <span style={{ fontSize: 28, fontWeight: 800, color: '#6366F1' }}>{pct}%</span>
        </div>
        <div style={s.progressBg}><div style={{ ...s.progressFill, width: `${pct}%` }} /></div>
        <p style={{ margin: 0, fontSize: 13, color: '#64748B' }}>{done} tâche(s) terminée(s) sur {tasks.length}</p>
      </div>
      <div style={s.card}>
        <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: '#0F172A' }}>Étapes du projet</h3>
        {tasks.length === 0 ? <Empty msg="Aucune tâche définie pour l'instant." /> : tasks.map((t, i) => (
          <div key={t.id} style={s.taskRow}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1 }}>
              <div style={{ ...s.taskNum, background: STATUS[t.status]?.bg, color: STATUS[t.status]?.color }}>{i + 1}</div>
              <div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 15 }}>{t.title}</p>
                {t.description && <p style={{ margin: '2px 0 0', fontSize: 13, color: '#64748B' }}>{t.description}</p>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              {t.due_date && <span style={{ fontSize: 12, color: '#94A3B8' }}>{new Date(t.due_date).toLocaleDateString('fr-FR')}</span>}
              <span style={{ ...s.badge, background: STATUS[t.status]?.bg, color: STATUS[t.status]?.color }}>{STATUS[t.status]?.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── ClientMessages.jsx ───────────────────────────────────────────────────────
export function ClientMessages({ messages, project, user, onSend }) {
  const [content, setContent] = useState('')

  const send = async () => {
    if (!content.trim() || !project) return
    const res = await api.post(`/api/projects/${project.id}/messages`, { content })
    onSend(res.data)
    setContent('')
  }

  return (
    <div style={s.card}>
      <h2 style={{ ...s.pageTitle, marginBottom: 4 }}>Messagerie</h2>
      <p style={{ ...s.pageSub, marginBottom: 20 }}>Communication directe avec votre responsable de projet.</p>
      <div style={s.chatBox}>
        {messages.length === 0
          ? <Empty msg="Aucun message. Envoyez le premier message à votre responsable." />
          : messages.map((m, i) => {
              const isMe = m.sender_id === user?.id || m.sender?.id === user?.id
              return (
                <div key={i} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: 14 }}>
                  <div style={{ maxWidth: '68%' }}>
                    {!isMe && <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 600, color: '#6366F1' }}>{m.sender?.name || 'Responsable'}</p>}
                    <div style={{ ...s.bubble, ...(isMe ? s.bubbleMe : s.bubbleThem) }}>
                      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{m.content}</p>
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 11, color: '#94A3B8', textAlign: isMe ? 'right' : 'left' }}>
                      {new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              )
            })
        }
      </div>
      <div style={s.chatInputRow}>
        <input style={{ ...s.input, flex: 1 }} placeholder="Écrivez votre message..." value={content}
          onChange={e => setContent(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
        <button style={s.btn} onClick={send}>Envoyer</button>
      </div>
    </div>
  )
}

// ─── ClientMeetings.jsx ───────────────────────────────────────────────────────
export function ClientMeetings({ meetings }) {
  const STATUS = { scheduled: { label: 'Planifiée', color: '#1E40AF', bg: '#DBEAFE' }, completed: { label: 'Terminée', color: '#166534', bg: '#DCFCE7' }, cancelled: { label: 'Annulée', color: '#991B1B', bg: '#FEE2E2' } }
  return (
    <div style={s.card}>
      <h2 style={s.pageTitle}>Réunions</h2>
      <p style={{ ...s.pageSub, marginBottom: 24 }}>Consultez vos réunions planifiées avec votre responsable.</p>
      {meetings.length === 0 ? <Empty msg="Aucune réunion planifiée pour l'instant." /> : meetings.map(m => (
        <div key={m.id} style={s.meetingRow}>
          <div style={s.dateBox}>
            <p style={s.dateDay}>{new Date(m.scheduled_at).getDate()}</p>
            <p style={s.dateMonth}>{new Date(m.scheduled_at).toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase()}</p>
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#0F172A' }}>{m.title}</p>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>
              {new Date(m.scheduled_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              {m.duration_minutes && ` — ${m.duration_minutes} min`}
              {m.location && ` — ${m.location}`}
            </p>
            {m.agenda   && <p style={{ margin: '8px 0 0', fontSize: 13, color: '#374151' }}>Ordre du jour : {m.agenda}</p>}
            {m.summary  && <div style={s.summaryBox}><strong>Compte-rendu :</strong> {m.summary}</div>}
          </div>
          <span style={{ ...s.badge, background: STATUS[m.status]?.bg, color: STATUS[m.status]?.color }}>{STATUS[m.status]?.label}</span>
        </div>
      ))}
    </div>
  )
}

export function ClientFiles({ deliverables, setDeliverables, project }) {
  const [feedback, setFeedback] = useState({})
  const [loading, setLoading]   = useState({})

  const STATUS = {
    pending:  { label: 'En attente', color: '#854D0E', bg: '#FEF9C3' },
    approved: { label: 'Validé',     color: '#166534', bg: '#DCFCE7' },
    rejected: { label: 'Refusé',     color: '#991B1B', bg: '#FEE2E2' },
    revision: { label: 'Révision',   color: '#5B21B6', bg: '#EDE9FE' },
  }

  const validate = async (id) => {
    setLoading(prev => ({ ...prev, [id]: 'validating' }))
    try {
      await api.post(`/api/deliverables/${id}/validate`)
      setDeliverables(prev =>
        prev.map(d => d.id === id ? { ...d, status: 'approved' } : d)
      )
    } catch(e) {
      console.error('Erreur validation:', e.response?.data || e.message)
    }
    setLoading(prev => ({ ...prev, [id]: null }))
  }

  const reject = async (id) => {
    setLoading(prev => ({ ...prev, [id]: 'rejecting' }))
    try {
      await api.post(`/api/deliverables/${id}/reject`, {
        feedback: feedback[id] || 'Révision demandée'
      })
      setDeliverables(prev =>
        prev.map(d => d.id === id
          ? { ...d, status: 'rejected', client_feedback: feedback[id] }
          : d
        )
      )
    } catch(e) {
      console.error('Erreur rejet:', e.response?.data || e.message)
    }
    setLoading(prev => ({ ...prev, [id]: null }))
  }

  return (
    <div style={s.card}>
      <h2 style={s.pageTitle}>Livrables</h2>
      <p style={{ ...s.pageSub, marginBottom: 24 }}>
        Consultez et validez les fichiers envoyés par WebalProd.
      </p>

      {deliverables.length === 0 ? (
        <Empty msg="Aucun livrable partagé pour l'instant." />
      ) : (
        deliverables.map(d => (
          <div key={d.id} style={{
            border: `1px solid ${d.status === 'pending' ? '#E2E8F0' : STATUS[d.status]?.bg}`,
            borderRadius: 12, padding: '18px 20px', marginBottom: 14,
            background: d.status === 'pending' ? '#fff' : STATUS[d.status]?.bg + '44',
            transition: 'all 0.2s',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              {/* Icone */}
              <div style={{
                width: 44, height: 44, borderRadius: 10,
                background: (d.file_type || '').includes('pdf') ? '#EEF2FF' : '#F0FDF4',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 800,
                color: (d.file_type || '').includes('pdf') ? '#6366F1' : '#16A34A',
                flexShrink: 0,
              }}>
                {(d.file_type || '').includes('pdf') ? 'PDF' : 'FIC'}
              </div>

              {/* Infos */}
              
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#0D0D0D' }}>
                  {d.title}
                </p>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: '#6B7280' }}>
                  {d.file_name}
                </p>
                {d.client_feedback && (
                  <p style={{
                    margin: '8px 0 0', fontSize: 13, color: '#374151',
                    fontStyle: 'italic', padding: '8px 12px',
                    background: '#F9FAFB', borderRadius: 8,
                    borderLeft: '3px solid #D1D5DB',
                  }}>
                    "{d.client_feedback}"
                  </p>
                )}
              </div>

              {/* Badge statut */}
              <span style={{
                padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                background: STATUS[d.status]?.bg,
                color: STATUS[d.status]?.color,
                flexShrink: 0,
              }}>
                {STATUS[d.status]?.label}
              </span>
            </div>

            {/* Actions — uniquement si en attente */}
            {d.status === 'pending' && (
              <div style={{
                marginTop: 16, paddingTop: 14,
                borderTop: '1px solid #E2E8F0',
                display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap',
              }}>
                {/* Bouton Valider */}
                <button
                  onClick={() => validate(d.id)}
                  disabled={loading[d.id]}
                  onMouseEnter={e => e.currentTarget.style.background = '#5A9E2F'}
                  onMouseLeave={e => e.currentTarget.style.background = '#7BC940'}
                  style={{
                    padding: '9px 20px', background: '#7BC940',
                    color: '#fff', border: 'none', borderRadius: 8,
                    cursor: 'pointer', fontWeight: 700, fontSize: 13,
                    transition: 'all 0.2s',
                    opacity: loading[d.id] ? 0.6 : 1,
                  }}>
                  {loading[d.id] === 'validating' ? 'Validation...' : 'Valider'}
                </button>

                {/* Champ commentaire */}
                <input
                  style={{
                    flex: 1, minWidth: 200, padding: '9px 14px',
                    border: '1.5px solid #E2E8F0', borderRadius: 8,
                    fontSize: 13, outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  placeholder="Commentaire pour le rejet (optionnel)..."
                  value={feedback[d.id] || ''}
                  onChange={e => setFeedback(prev => ({ ...prev, [d.id]: e.target.value }))}
                  onFocus={e => e.target.style.borderColor = '#7BC940'}
                  onBlur={e => e.target.style.borderColor = '#E2E8F0'}
                />

                {/* Bouton Rejeter */}
                <button
                  onClick={() => reject(d.id)}
                  disabled={loading[d.id]}
                  onMouseEnter={e => { e.currentTarget.style.background = '#DC2626'; e.currentTarget.style.color = '#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#991B1B' }}
                  style={{
                    padding: '9px 20px',
                    background: '#FEE2E2', color: '#991B1B',
                    border: '1px solid #FECACA', borderRadius: 8,
                    cursor: 'pointer', fontWeight: 700, fontSize: 13,
                    transition: 'all 0.2s',
                    opacity: loading[d.id] ? 0.6 : 1,
                  }}>
                  {loading[d.id] === 'rejecting' ? 'Rejet...' : 'Rejeter'}
                </button>
              </div>
            )}

            {/* Message si validé */}
            {d.status === 'approved' && (
              <div style={{
                marginTop: 12, padding: '10px 14px',
                background: '#DCFCE7', borderRadius: 8,
                fontSize: 13, color: '#166534', fontWeight: 500,
              }}>
                Vous avez validé ce livrable.
              </div>
            )}

            {/* Message si refusé */}
            {d.status === 'rejected' && (
              <div style={{
                marginTop: 12, padding: '10px 14px',
                background: '#FEE2E2', borderRadius: 8,
                fontSize: 13, color: '#991B1B', fontWeight: 500,
              }}>
                Vous avez refusé ce livrable.
                {d.client_feedback && ` Motif : "${d.client_feedback}"`}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  )
}

// ─── Shared helpers ───────────────────────────────────────────────────────────
function Empty({ msg }) {
  return <p style={{ color: '#94A3B8', fontSize: 14, padding: '24px 0' }}>{msg}</p>
}

const s = {
  card:        { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 28, marginBottom: 20 },
  pageTitle:   { margin: '0 0 4px', fontSize: 20, fontWeight: 800, color: '#0F172A' },
  pageSub:     { margin: 0, color: '#64748B', fontSize: 14 },
  grid2:       { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 24 },
  label:       { display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600, color: '#374151' },
  input:       { width: '100%', padding: '11px 14px', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 14, boxSizing: 'border-box', outline: 'none' },
  textarea:    { width: '100%', padding: '11px 14px', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 14, boxSizing: 'border-box', resize: 'vertical', outline: 'none' },
  btn:         { padding: '11px 24px', background: '#6366F1', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  progressBg:  { height: 10, background: '#EEF2FF', borderRadius: 999, overflow: 'hidden', marginBottom: 12 },
  progressFill:{ height: '100%', background: '#6366F1', borderRadius: 999 },
  taskRow:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #F1F5F9' },
  taskNum:     { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 },
  badge:       { padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  chatBox:     { minHeight: 280, maxHeight: 380, overflowY: 'auto', padding: '8px 0', marginBottom: 16, borderBottom: '1px solid #F1F5F9' },
  chatInputRow:{ display: 'flex', gap: 12 },
  bubble:      { padding: '10px 14px', borderRadius: 10, wordBreak: 'break-word' },
  bubbleMe:    { background: '#6366F1', color: '#fff', borderBottomRightRadius: 3 },
  bubbleThem:  { background: '#F1F5F9', color: '#0F172A', borderBottomLeftRadius: 3 },
  meetingRow:  { display: 'flex', alignItems: 'flex-start', gap: 18, padding: '18px 0', borderBottom: '1px solid #F1F5F9' },
  dateBox:     { background: '#EEF2FF', borderRadius: 10, padding: '10px 14px', textAlign: 'center', minWidth: 54 },
  dateDay:     { margin: 0, fontSize: 22, fontWeight: 800, color: '#6366F1' },
  dateMonth:   { margin: 0, fontSize: 10, fontWeight: 600, color: '#64748B' },
  summaryBox:  { marginTop: 10, padding: '10px 14px', background: '#F0FDF4', borderRadius: 8, fontSize: 13, color: '#166534' },
  fileRow:     { display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0', borderBottom: '1px solid #F1F5F9' },
  fileIconBox: { width: 42, height: 42, background: '#EEF2FF', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#6366F1' },
}