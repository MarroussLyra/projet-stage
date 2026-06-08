import { useState , useEffect} from 'react'
import api from '../../lib/axios'
import { NewProjectModal } from './AdminHome'

const STATUS_CONFIG = {
  brief:       { label: 'Brief',        color: '#4338CA', bg: '#EEF2FF' },
  planning:    { label: 'Planification',color: '#854D0E', bg: '#FEF9C3' },
  in_progress: { label: 'En cours',     color: '#1E40AF', bg: '#DBEAFE' },
  review:      { label: 'En revision',  color: '#991B1B', bg: '#FEE2E2' },
  delivered:   { label: 'Livre',        color: '#166534', bg: '#DCFCE7' },
  archived:    { label: 'Archive',      color: '#374151', bg: '#F3F4F6' },
}

// ─── AdminProjects ────────────────────────────────────────────────────────────
export default function AdminProjects({ projects, selectedProject, setSelectedProject, setActive, onStatusChange, onProjectAdded }) {
  const [showModal, setShowModal] = useState(false)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={s.pageTitle}>Tous les projets</h2>
        <button style={s.btnOrange} onClick={() => setShowModal(true)}>+ Nouveau projet</button>
      </div>

      {projects.length === 0 ? (
        <div style={s.card}><p style={{ color: '#94A3B8' }}>Aucun projet. Cliquez sur Nouveau projet pour commencer.</p></div>
      ) : projects.map(p => (
        <div key={p.id} style={{ ...s.card, ...s.projectCard, ...(selectedProject?.id === p.id ? s.projectCardActive : {}) }}
          onClick={() => setSelectedProject(p)}>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#0F172A' }}>{p.name}</p>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>
              Client : {p.client?.name || 'Non assigné'} &nbsp;•&nbsp;
              Deadline : {p.deadline ? new Date(p.deadline).toLocaleDateString('fr-FR') : 'Non définie'}
            </p>
            {p.description && <p style={{ margin: '6px 0 0', fontSize: 13, color: '#374151' }}>{p.description}</p>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
            <span style={{ ...s.badge, background: STATUS_CONFIG[p.status]?.bg, color: STATUS_CONFIG[p.status]?.color }}>
              {STATUS_CONFIG[p.status]?.label}
            </span>
            <select
              style={s.statusSelect}
              value={p.status}
              onClick={e => e.stopPropagation()}
              onChange={e => { setSelectedProject(p); onStatusChange(e.target.value) }}
            >
              {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        </div>
      ))}

      {showModal && <NewProjectModal onClose={() => setShowModal(false)} onCreated={(p) => { onProjectAdded(p); setShowModal(false) }} />}
    </div>
  )
}

// ─── AdminTasks ───────────────────────────────────────────────────────────────
export function AdminTasks({ tasks, project, onAdd, onUpdate, onRemove }) {
  const [form, setForm]     = useState({ title: '', description: '', due_date: '', priority: 'medium', status: 'todo' })
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const create = async () => {
  if (!form.title || !project) return
  setSaving(true)
  try {
    const res = await api.post(`/api/projects/${project.id}/tasks`, form)
    onAdd(res.data)
    setForm({ title: '', description: '', due_date: '', priority: 'medium', status: 'todo' })
    setShowForm(false)
  } catch(e) {
    console.error('Erreur tache:', e.response?.data || e.message)
    alert(e.response?.data?.message || 'Erreur lors de la creation')
  }
  setSaving(false)
}

  const changeStatus = async (task, status) => {
    try {
      await api.put(`/api/tasks/${task.id}`, { status })
      onUpdate({ ...task, status })
    } catch {}
  }

  const remove = async (id) => {
    try { await api.delete(`/api/tasks/${id}`); onRemove(id) } catch {}
  }

  const COLS = [
    { key: 'todo',        label: 'A faire',   bg: '#F8FAFC' },
    { key: 'in_progress', label: 'En cours',  bg: '#EFF6FF' },
    { key: 'done',        label: 'Termine',   bg: '#F0FDF4' },
    { key: 'blocked',     label: 'Bloque',    bg: '#FFF5F5' },
  ]
  const TASK_COLORS = { todo: { color: '#64748B', bg: '#F1F5F9' }, in_progress: { color: '#1E40AF', bg: '#DBEAFE' }, done: { color: '#166534', bg: '#DCFCE7' }, blocked: { color: '#991B1B', bg: '#FEE2E2' } }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={s.pageTitle}>Taches — {project?.name || 'Aucun projet'}</h2>
        <button style={s.btnOrange} onClick={() => setShowForm(!showForm)}>+ Nouvelle tache</button>
      </div>

      {showForm && (
        <div style={s.card}>
          <h3 style={{ margin: '0 0 18px', fontSize: 15, fontWeight: 700 }}>Nouvelle tache</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div><label style={s.label}>Titre *</label><input style={s.input} placeholder="Titre" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
            <div><label style={s.label}>Priorite</label>
              <select style={s.input} value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Basse</option><option value="medium">Moyenne</option><option value="high">Haute</option>
              </select>
            </div>
            <div><label style={s.label}>Deadline</label><input type="date" style={s.input} value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} /></div>
            <div><label style={s.label}>Statut initial</label>
              <select style={s.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="todo">A faire</option><option value="in_progress">En cours</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 14 }}><label style={s.label}>Description</label><textarea style={s.textarea} rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button style={s.btnOrange} onClick={create} disabled={saving}>{saving ? 'Creation...' : 'Creer'}</button>
            <button style={s.btnGray} onClick={() => setShowForm(false)}>Annuler</button>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {COLS.map(col => (
          <div key={col.key} style={{ background: col.bg, borderRadius: 12, padding: 16, minHeight: 180 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <h4 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{col.label}</h4>
              <span style={{ background: '#E2E8F0', borderRadius: 20, padding: '2px 8px', fontSize: 12, fontWeight: 700 }}>
                {tasks.filter(t => t.status === col.key).length}
              </span>
            </div>
            {tasks.filter(t => t.status === col.key).map(task => (
              <div key={task.id} style={s.kanbanCard}>
                <p style={{ margin: '0 0 4px', fontWeight: 600, fontSize: 13, color: '#0F172A' }}>{task.title}</p>
                {task.description && <p style={{ margin: '0 0 8px', fontSize: 12, color: '#64748B' }}>{task.description}</p>}
                {task.due_date && <p style={{ margin: '0 0 8px', fontSize: 11, color: '#E67E22' }}>{new Date(task.due_date).toLocaleDateString('fr-FR')}</p>}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {col.key !== 'done'        && <button style={s.miniBtn} onClick={() => changeStatus(task, 'done')}>Terminer</button>}
                  {col.key === 'todo'        && <button style={s.miniBtn} onClick={() => changeStatus(task, 'in_progress')}>Demarrer</button>}
                  {col.key !== 'blocked'     && <button style={{ ...s.miniBtn, color: '#991B1B' }} onClick={() => changeStatus(task, 'blocked')}>Bloquer</button>}
                  <button style={{ ...s.miniBtn, color: '#DC2626' }} onClick={() => remove(task.id)}>Supprimer</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── AdminMessages ────────────────────────────────────────────────────────────
export function AdminMessages({ messages, project, user, onSend }) {
  const [content, setContent] = useState('')

  const send = async () => {
    if (!content.trim() || !project) return
    try {
      const res = await api.post(`/api/projects/${project.id}/messages`, { content })
      onSend(res.data)
      setContent('')
    } catch {}
  }

  return (
    <div style={s.card}>
      <h2 style={s.pageTitle}>Messages — {project?.name || 'Aucun projet'}</h2>
      <p style={{ color: '#64748B', fontSize: 14, margin: '4px 0 20px' }}>Communication directe avec le client.</p>
      <div style={s.chatBox}>
        {messages.length === 0
          ? <p style={{ color: '#94A3B8', textAlign: 'center', padding: 40, fontSize: 14 }}>Aucun message. Commencez la conversation.</p>
          : messages.map((m, i) => {
              const isMe = m.sender_id === user?.id || m.sender?.id === user?.id
              return (
                <div key={i} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: 14 }}>
                  <div style={{ maxWidth: '68%' }}>
                    {!isMe && <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 600, color: '#E67E22' }}>{m.sender?.name || 'Client'}</p>}
                    <div style={{ ...s.bubble, ...(isMe ? s.bubbleAdmin : s.bubbleThem) }}>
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
      <div style={{ display: 'flex', gap: 12 }}>
        <input style={{ ...s.input, flex: 1 }} placeholder="Repondre au client..." value={content}
          onChange={e => setContent(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
        <button style={s.btnOrange} onClick={send}>Envoyer</button>
      </div>
    </div>
  )
}

// ─── AdminMeetings ────────────────────────────────────────────────────────────
export function AdminMeetings({ meetings, project, onAdd, onUpdate }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', scheduled_at: '', duration_minutes: 60, location: '', agenda: '' })
  const STATUS = { scheduled: { label: 'Planifiee', color: '#1E40AF', bg: '#DBEAFE' }, completed: { label: 'Terminee', color: '#166534', bg: '#DCFCE7' }, cancelled: { label: 'Annulee', color: '#991B1B', bg: '#FEE2E2' } }

  const create = async () => {
  if (!form.title || !form.scheduled_at || !project) {
    alert('Titre et date sont obligatoires')
    return
  }
  try {
    const res = await api.post(`/api/projects/${project.id}/meetings`, {
      title:            form.title,
      scheduled_at:     form.scheduled_at,
      duration_minutes: form.duration_minutes,
      location:         form.location,
      agenda:           form.agenda,
    })
    onAdd(res.data)
    setForm({ title: '', scheduled_at: '', duration_minutes: 60, location: '', agenda: '' })
    setShowForm(false)
  } catch(e) {
    console.error('Erreur reunion:', e.response?.data || e.message)
    alert(e.response?.data?.message || 'Erreur lors de la creation')
  }
}

  const addSummary = async (meeting, summary) => {
    try {
      const res = await api.put(`/api/meetings/${meeting.id}`, { summary, status: 'completed' })
      onUpdate({ ...meeting, summary, status: 'completed' })
    } catch {}
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={s.pageTitle}>Reunions — {project?.name || 'Aucun projet'}</h2>
        <button style={s.btnOrange} onClick={() => setShowForm(!showForm)}>+ Planifier</button>
      </div>

      {showForm && (
        <div style={s.card}>
          <h3 style={{ margin: '0 0 18px', fontSize: 15, fontWeight: 700 }}>Nouvelle reunion</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div><label style={s.label}>Titre *</label><input style={s.input} placeholder="Ex : Reunion de suivi" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
            <div><label style={s.label}>Date et heure *</label><input type="datetime-local" style={s.input} value={form.scheduled_at} onChange={e => setForm({ ...form, scheduled_at: e.target.value })} /></div>
            <div><label style={s.label}>Duree (min)</label><input type="number" style={s.input} value={form.duration_minutes} onChange={e => setForm({ ...form, duration_minutes: e.target.value })} /></div>
            <div><label style={s.label}>Lieu / Lien</label><input style={s.input} placeholder="Google Meet, Zoom..." value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></div>
          </div>
          <div style={{ marginBottom: 14 }}><label style={s.label}>Ordre du jour</label><textarea style={s.textarea} rows={2} value={form.agenda} onChange={e => setForm({ ...form, agenda: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button style={s.btnOrange} onClick={create}>Planifier</button>
            <button style={s.btnGray} onClick={() => setShowForm(false)}>Annuler</button>
          </div>
        </div>
      )}

      <div style={s.card}>
        {meetings.length === 0 ? <p style={{ color: '#94A3B8', fontSize: 14 }}>Aucune reunion planifiee.</p>
        : meetings.map(m => (
          <div key={m.id} style={s.meetingRow}>
            <div style={s.dateBox}>
              <p style={s.dateDay}>{new Date(m.scheduled_at).getDate()}</p>
              <p style={s.dateMonth}>{new Date(m.scheduled_at).toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase()}</p>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 15 }}>{m.title}</p>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>
                {new Date(m.scheduled_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                {m.duration_minutes && ` — ${m.duration_minutes} min`}
                {m.location && ` — ${m.location}`}
              </p>
              {m.agenda && <p style={{ margin: '6px 0 0', fontSize: 13 }}>Ordre du jour : {m.agenda}</p>}
              {m.summary ? (
                <div style={s.summaryBox}>Compte-rendu : {m.summary}</div>
              ) : m.status === 'scheduled' && (
                <div style={{ marginTop: 8 }}>
                  <input style={{ ...s.input, fontSize: 13 }} placeholder="Ajouter un compte-rendu apres la reunion..."
                    onBlur={e => e.target.value && addSummary(m, e.target.value)} />
                </div>
              )}
            </div>
            <span style={{ ...s.badge, background: STATUS[m.status]?.bg, color: STATUS[m.status]?.color }}>
              {STATUS[m.status]?.label || m.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── AdminDeliverables ────────────────────────────────────────────────────────
export function AdminDeliverables({ deliverables, project, setDeliverables }) {
  const STATUS = { pending: { label: 'En attente', color: '#854D0E', bg: '#FEF9C3' }, approved: { label: 'Valide', color: '#166534', bg: '#DCFCE7' }, rejected: { label: 'Refuse', color: '#991B1B', bg: '#FEE2E2' } }

  const upload = async (e) => {
  const file = e.target.files[0]
  if (!file || !project) {
    alert('Selectionnez un projet d\'abord')
    return
  }
  const formData = new FormData()
  formData.append('file', file)
  formData.append('title', file.name)
  formData.append('description', '')
  try {
    const res = await api.post(
      `/api/projects/${project.id}/deliverables`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    setDeliverables(prev => [...prev, res.data])
    alert('Fichier envoye avec succes !')
  } catch(e) {
    console.error('Erreur upload:', e.response?.data || e.message)
    alert(e.response?.data?.message || 'Erreur upload')
  }
}

  return (
    <div>
      <h2 style={{ ...s.pageTitle, marginBottom: 20 }}>Livrables — {project?.name || 'Aucun projet'}</h2>
      <div style={s.card}>
        <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700 }}>Envoyer un fichier au client</h3>
        <label style={s.uploadLabel}>
          Choisir un fichier
          <input type="file" style={{ display: 'none' }} onChange={upload} />
        </label>
      </div>
      <div style={s.card}>
        <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Historique des livrables</h3>
        {deliverables.length === 0 ? <p style={{ color: '#94A3B8', fontSize: 14 }}>Aucun livrable partagé.</p>
        : deliverables.map(d => (
          <div key={d.id} style={s.fileRow}>
            <div style={s.fileIcon}>{(d.file_type || '').includes('pdf') ? 'PDF' : 'FIC'}</div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 600, fontSize: 15 }}>{d.title}</p>
              <p style={{ margin: '2px 0 0', fontSize: 13, color: '#64748B' }}>{d.file_name}</p>
              {d.client_feedback && <p style={{ margin: '6px 0 0', fontSize: 13, fontStyle: 'italic' }}>"{d.client_feedback}"</p>}
            </div>
            <span style={{ ...s.badge, background: STATUS[d.status]?.bg, color: STATUS[d.status]?.color }}>
              {STATUS[d.status]?.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── AdminClients ─────────────────────────────────────────────────────────────
export function AdminClients({ projects }) {
  const clients = [...new Map(projects.filter(p => p.client).map(p => [p.client.id, p.client])).values()]

  return (
    <div>
      <h2 style={{ ...s.pageTitle, marginBottom: 20 }}>Clients</h2>
      {clients.length === 0 ? (
        <div style={s.card}><p style={{ color: '#94A3B8' }}>Aucun client pour l'instant.</p></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {clients.map(client => {
            const clientProjects = projects.filter(p => p.client?.id === client.id)
            return (
              <div key={client.id} style={s.card}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid #F1F5F9' }}>
                  <div style={s.avatar}>{client.name?.[0]?.toUpperCase()}</div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 15 }}>{client.name}</p>
                    <p style={{ margin: 0, fontSize: 13, color: '#64748B' }}>{client.email}</p>
                  </div>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 600, color: '#64748B' }}>{clientProjects.length} projet(s)</p>
                {clientProjects.map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F8FAFC' }}>
                    <span style={{ fontSize: 13 }}>{p.name}</span>
                    <span style={{ ...s.badge, background: STATUS_CONFIG[p.status]?.bg, color: STATUS_CONFIG[p.status]?.color, fontSize: 11 }}>
                      {STATUS_CONFIG[p.status]?.label}
                    </span>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
// ─── AdminBrief ───────────────────────────────────────────────────────────────
export function AdminBrief({ project }) {
  const [brief, setBrief]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!project) { setLoading(false); return }
    api.get(`/api/projects/${project.id}/brief`)
      .then(res => setBrief(res.data))
      .catch(() => setBrief(null))
      .finally(() => setLoading(false))
  }, [project])

  if (!project) return (
    <div style={s.card}>
      <p style={{ color: '#94A3B8' }}>Selectionnez un projet dans la sidebar.</p>
    </div>
  )

  if (loading) return (
    <div style={s.card}><p style={{ color: '#94A3B8' }}>Chargement...</p></div>
  )

  if (!brief || Object.keys(brief).length === 0) return (
    <div style={s.card}>
      <h2 style={s.pageTitle}>Brief — {project.name}</h2>
      <div style={{ textAlign: 'center', padding: '40px 0' }}>
        <p style={{ fontSize: 16, fontWeight: 700, color: '#374151', marginBottom: 8 }}>
          Aucun brief soumis pour l'instant
        </p>
        <p style={{ fontSize: 14, color: '#6B7280' }}>
          Le client n'a pas encore rempli et soumis son brief.
        </p>
      </div>
    </div>
  )

  const STATUS = {
    draft:     { label: 'Brouillon', bg: '#F3F4F6', color: '#374151' },
    submitted: { label: 'Soumis',    bg: '#DBEAFE', color: '#1E40AF' },
    validated: { label: 'Valide',    bg: '#DCFCE7', color: '#166534' },
  }

  const sections = [
    {
      title: 'Informations generales',
      color: '#7BC940',
      fields: [
        { label: 'Type de projet',  value: brief.project_type },
        { label: 'Objectifs',       value: brief.objectives },
        { label: 'Audience cible',  value: brief.target_audience },
        { label: 'Concurrents',     value: brief.competitors },
      ]
    },
    {
      title: 'Technique & fonctionnalites',
      color: '#1565C0',
      fields: [
        { label: 'Fonctionnalites', value: brief.technical_requirements },
        { label: 'Integrations',    value: brief.integrations },
        { label: 'Technologies',    value: brief.technologies },
      ]
    },
    {
      title: 'Design & identite visuelle',
      color: '#4527A0',
      fields: [
        { label: 'Style prefere',    value: brief.design_preferences },
        { label: 'Palette couleurs', value: brief.color_palette },
        { label: 'Sites inspirants', value: brief.reference_links },
        { label: 'Inspirations',     value: brief.inspirations },
      ]
    },
    {
      title: 'Budget & delais',
      color: '#E65100',
      fields: [
        { label: 'Budget estime', value: brief.budget },
        { label: 'Notes budget',  value: brief.budget_notes },
      ]
    },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Header */}
      <div style={{ ...s.card, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#0D0D0D' }}>
            Brief — {project.name}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6B7280' }}>
            Client : {project.client?.name || 'Non assigne'} — {project.client?.email || ''}
          </p>
          {brief.submitted_at && (
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#9CA3AF' }}>
              Soumis le : {new Date(brief.submitted_at).toLocaleDateString('fr-FR')}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{
            padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 700,
            background: STATUS[brief.status]?.bg,
            color: STATUS[brief.status]?.color
          }}>
            {STATUS[brief.status]?.label || brief.status}
          </span>
          {brief.status === 'submitted' && (
            <button
              style={{ padding: '9px 20px', background: '#7BC940', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}
              onClick={async () => {
                try {
                  await api.put(`/api/projects/${project.id}/brief`, { status: 'validated' })
                  setBrief({ ...brief, status: 'validated' })
                } catch(e) {
                  console.error(e)
                }
              }}>
              Valider le brief
            </button>
          )}
        </div>
      </div>

      {/* Sections 2 colonnes */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {sections.map(section => (
          <div key={section.title} style={{ ...s.card, borderTop: `3px solid ${section.color}`, padding: 20 }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 700, color: section.color }}>
              {section.title}
            </h3>
            {section.fields.map(field => (
              <div key={field.label} style={{ marginBottom: 14 }}>
                <p style={{ margin: '0 0 3px', fontSize: 11, fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {field.label}
                </p>
                <p style={{ margin: 0, fontSize: 14, color: field.value ? '#0D0D0D' : '#D1D5DB', fontStyle: field.value ? 'normal' : 'italic', lineHeight: 1.6 }}>
                  {field.value || 'Non rempli'}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

const s = {
  pageTitle:   { margin: 0, fontSize: 22, fontWeight: 800, color: '#0F172A' },
  card:        { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 24, marginBottom: 20 },
  projectCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', cursor: 'pointer', transition: 'box-shadow 0.15s' },
  projectCardActive: { borderColor: '#E67E22', boxShadow: '0 0 0 3px rgba(230,126,34,0.12)' },
  badge:       { padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  statusSelect:{ padding: '6px 10px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 12, background: '#fff', cursor: 'pointer' },
  label:       { display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600, color: '#374151' },
  input:       { width: '100%', padding: '11px 14px', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' },
  textarea:    { width: '100%', padding: '11px 14px', border: '1.5px solid #E2E8F0', borderRadius: 8, fontSize: 14, boxSizing: 'border-box', resize: 'vertical' },
  btnOrange:   { padding: '10px 20px', background: '#E67E22', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  btnGray:     { padding: '10px 20px', background: '#F1F5F9', color: '#374151', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  kanbanCard:  { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8, padding: 12, marginBottom: 10 },
  miniBtn:     { padding: '4px 8px', background: '#F1F5F9', border: 'none', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontWeight: 500, color: '#374151' },
  chatBox:     { minHeight: 260, maxHeight: 360, overflowY: 'auto', marginBottom: 16, borderBottom: '1px solid #F1F5F9', padding: '8px 0' },
  bubble:      { padding: '10px 14px', borderRadius: 10, wordBreak: 'break-word' },
  bubbleAdmin: { background: '#E67E22', color: '#fff', borderBottomRightRadius: 3 },
  bubbleThem:  { background: '#F1F5F9', color: '#0F172A', borderBottomLeftRadius: 3 },
  meetingRow:  { display: 'flex', alignItems: 'flex-start', gap: 18, padding: '18px 0', borderBottom: '1px solid #F1F5F9' },
  dateBox:     { background: '#FEF3C7', borderRadius: 10, padding: '10px 14px', textAlign: 'center', minWidth: 54 },
  dateDay:     { margin: 0, fontSize: 22, fontWeight: 800, color: '#E67E22' },
  dateMonth:   { margin: 0, fontSize: 10, fontWeight: 600, color: '#64748B' },
  summaryBox:  { marginTop: 10, padding: '10px 14px', background: '#F0FDF4', borderRadius: 8, fontSize: 13, color: '#166534' },
  uploadLabel: { display: 'inline-block', padding: '11px 24px', background: '#E67E22', color: '#fff', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  fileRow:     { display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0', borderBottom: '1px solid #F1F5F9' },
  fileIcon:    { width: 42, height: 42, background: '#FEF3C7', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#E67E22' },
  avatar:      { width: 42, height: 42, borderRadius: '50%', background: '#E67E22', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16 },
}