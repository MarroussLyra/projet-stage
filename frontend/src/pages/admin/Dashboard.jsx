import { useEffect, useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/axios'
import Layout from '../../components/Layout'
import AdminHome from './AdminHome'
import AdminProjects, {
  AdminTasks, AdminMessages, AdminMeetings,
  AdminDeliverables, AdminClients,
  AdminBrief    
} from './AdminPages'


const NAV_ITEMS = [
  { id: 'home',         label: 'Vue globale' },
  { id: 'projects',     label: 'Projets' },
    { id: 'brief',        label: 'Brief client' },
  { id: 'tasks',        label: 'Taches' },
  { id: 'messages',     label: 'Messages' },
  { id: 'meetings',     label: 'Reunions' },
  { id: 'deliverables', label: 'Livrables' },
  { id: 'clients',      label: 'Clients' },
]

export default function AdminDashboard() {
  const { user } = useAuthStore()
  const [active, setActive]                   = useState('home')
  const [projects, setProjects]               = useState([])
  const [selectedProject, setSelectedProject] = useState(null)
  const [tasks, setTasks]                     = useState([])
  const [messages, setMessages]               = useState([])
  const [meetings, setMeetings]               = useState([])
  const [deliverables, setDeliverables]       = useState([])
  const [loading, setLoading]                 = useState(true)

  useEffect(() => {
    api.get('/api/projects')
      .then(res => {
        const data = res.data.data || res.data
        setProjects(data)
        if (data.length > 0) setSelectedProject(data[0])
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedProject) return
    const id = selectedProject.id
    api.get(`/api/projects/${id}/tasks`).then(r => setTasks(r.data)).catch(() => setTasks([]))
    api.get(`/api/projects/${id}/messages`).then(r => setMessages(r.data)).catch(() => setMessages([]))
    api.get(`/api/projects/${id}/meetings`).then(r => setMeetings(r.data)).catch(() => setMeetings([]))
    api.get(`/api/projects/${id}/deliverables`).then(r => setDeliverables(r.data)).catch(() => setDeliverables([]))
  }, [selectedProject])

  const addMessage  = (msg)     => setMessages(prev => [...prev, msg])
  const addTask     = (task)    => setTasks(prev => [...prev, task])
  const updateTask  = (updated) => setTasks(prev => prev.map(t => t.id === updated.id ? updated : t))
  const removeTask  = (id)      => setTasks(prev => prev.filter(t => t.id !== id))
  const addMeeting  = (m)       => setMeetings(prev => [...prev, m])
  const updateMeeting = (updated) => setMeetings(prev => prev.map(m => m.id === updated.id ? updated : m))
  const addProject  = (p)       => { setProjects(prev => [p, ...prev]); setSelectedProject(p) }
  const updateProjectStatus = async (status) => {
    if (!selectedProject) return
    await api.put(`/api/projects/${selectedProject.id}`, { status })
    setProjects(prev => prev.map(p => p.id === selectedProject.id ? { ...p, status } : p))
    setSelectedProject(prev => ({ ...prev, status }))
  }

  const pages = {
    home:         <AdminHome projects={projects} tasks={tasks} meetings={meetings} deliverables={deliverables} selectedProject={selectedProject} setSelectedProject={setSelectedProject} setActive={setActive} onProjectAdded={addProject} />,

    projects:     <AdminProjects projects={projects} selectedProject={selectedProject} setSelectedProject={setSelectedProject} setActive={setActive} onStatusChange={updateProjectStatus} onProjectAdded={addProject} />,
      brief:        <AdminBrief project={selectedProject} />,
    tasks:        <AdminTasks tasks={tasks} project={selectedProject} onAdd={addTask} onUpdate={updateTask} onRemove={removeTask} />,
    messages:     <AdminMessages messages={messages} project={selectedProject} user={user} onSend={addMessage} />,
    meetings:     <AdminMeetings meetings={meetings} project={selectedProject} onAdd={addMeeting} onUpdate={updateMeeting} />,
    deliverables: <AdminDeliverables deliverables={deliverables} project={selectedProject} setDeliverables={setDeliverables} />,
    clients:      <AdminClients projects={projects} />,
  }

  return (
    <Layout navItems={NAV_ITEMS} active={active} setActive={setActive} accentColor="#E67E22">
      {loading ? <p style={{ color: '#94A3B8', padding: 40 }}>Chargement...</p> : pages[active]}
    </Layout>
  )
}