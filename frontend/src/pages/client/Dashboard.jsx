import { useEffect, useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/axios'
import Layout from '../../components/Layout'
import ClientHome from './ClientHome'
import ClientBrief from './ClientBrief'
import { ClientTasks, ClientMessages, ClientMeetings, ClientFiles } from './ClientPages'

const NAV_ITEMS = [
  { id: 'home',     label: 'Accueil' },
  { id: 'brief',    label: 'Mon brief' },
  { id: 'tasks',    label: 'Avancement' },
  { id: 'messages', label: 'Messages' },
  { id: 'meetings', label: 'Reunions' },
  { id: 'files',    label: 'Livrables' },
]

export default function ClientDashboard() {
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
        const list = Array.isArray(data) ? data : []
        setProjects(list)
        if (list.length > 0) setSelectedProject(list[0])
      })
      .catch(() => {
        setProjects([])
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (!selectedProject) return
    const id = selectedProject.id
    api.get(`/api/projects/${id}/tasks`).then(r => setTasks(Array.isArray(r.data) ? r.data : [])).catch(() => setTasks([]))
    api.get(`/api/projects/${id}/messages`).then(r => setMessages(Array.isArray(r.data) ? r.data : [])).catch(() => setMessages([]))
    api.get(`/api/projects/${id}/meetings`).then(r => setMeetings(Array.isArray(r.data) ? r.data : [])).catch(() => setMeetings([]))
    api.get(`/api/projects/${id}/deliverables`).then(r => setDeliverables(Array.isArray(r.data) ? r.data : [])).catch(() => setDeliverables([]))
  }, [selectedProject])

  const addMessage = (msg) => setMessages(prev => [...prev, msg])

  const pages = {
    home:     <ClientHome user={user} project={selectedProject} tasks={tasks} messages={messages} meetings={meetings} deliverables={deliverables} projects={projects} setSelectedProject={setSelectedProject} setActive={setActive} />,
    brief:    <ClientBrief project={selectedProject} />,
    tasks:    <ClientTasks tasks={tasks} project={selectedProject} />,
    messages: <ClientMessages messages={messages} project={selectedProject} user={user} onSend={addMessage} />,
    meetings: <ClientMeetings meetings={meetings} />,
    files:    <ClientFiles deliverables={deliverables}   setDeliverables={setDeliverables} />,
  }

  return (
    <Layout navItems={NAV_ITEMS} active={active} setActive={setActive} accentColor="#7BC940">
      {loading
        ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
            <div>
              <div style={{ width: 48, height: 48, background: '#7BC940', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900, color: '#fff', margin: '0 auto 16px' }}>W</div>
              <p style={{ color: '#9CA3AF', textAlign: 'center', fontSize: 14 }}>Chargement de votre espace...</p>
            </div>
          </div>
        : pages[active]
      }
    </Layout>
  )
}