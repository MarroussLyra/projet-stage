import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../lib/axios'

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)

  useEffect(() => {
    api.get(`/projects/${id}`)
      .then(res => setProject(res.data))
      .catch(() => navigate('/'))
  }, [id])

  if (!project) return <p style={{ padding:40 }}>Chargement...</p>

  return (
    <div style={{ maxWidth:800, margin:'0 auto', padding:32, fontFamily:'sans-serif' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom:24, cursor:'pointer', background:'none', border:'none', color:'#4f46e5', fontSize:16 }}>
        ← Retour
      </button>
      <h1>{project.name}</h1>
      <p style={{ color:'#666' }}>{project.description}</p>
      <div style={{ marginTop:24, padding:20, background:'#f9fafb', borderRadius:12 }}>
        <p><strong>Statut :</strong> {project.status}</p>
        <p><strong>Priorité :</strong> {project.priority}</p>
        <p><strong>Progression :</strong> {project.progress}%</p>
        <p><strong>Deadline :</strong> {project.deadline || 'Non définie'}</p>
      </div>
    </div>
  )
}