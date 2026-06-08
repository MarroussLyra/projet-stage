import { useEffect, useState } from 'react'
import api from '../../lib/axios'

const GREEN = '#7BC940'
const DARK  = '#0D0D0D'

const STEPS = [
  { id: 1, label: 'Informations generales',    icon: '01' },
  { id: 2, label: 'Technique & fonctionnalites', icon: '02' },
  { id: 3, label: 'Design & identite visuelle', icon: '03' },
  { id: 4, label: 'Budget & delais',            icon: '04' },
]

export default function ClientBrief({ project }) {
  const [step, setStep]       = useState(0) // 0 = page d'accueil du brief
  const [brief, setBrief]     = useState({
    project_type: '', objectives: '', target_audience: '', competitors: '',
    technical_requirements: '', integrations: '', technologies: '',
    design_preferences: '', color_palette: '', reference_links: '', inspirations: '',
    budget: '', budget_notes: '',
  })
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!project) { setLoading(false); return }
    api.get(`/api/projects/${project.id}/brief`)
      .then(res => {
        if (res.data) {
          setBrief(b => ({ ...b, ...res.data }))
          if (res.data.status === 'submitted' || res.data.status === 'validated') setSubmitted(true)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [project])

  const save = async (andSubmit = false) => {
    if (!project) return
    setSaving(true)
    try {
      await api.post(`/api/projects/${project.id}/brief`, {
        ...brief,
        status: andSubmit ? 'submitted' : 'draft',
      })
      setSaved(true)
      if (andSubmit) { setSubmitted(true); setStep(0) }
      setTimeout(() => setSaved(false), 3000)
    } catch {}
    setSaving(false)
  }

  const fields  = ['project_type', 'objectives', 'target_audience', 'design_preferences', 'budget']
  const filled  = fields.filter(f => brief[f]?.toString().trim()).length
  const pct     = Math.round((filled / fields.length) * 100)

  if (loading) return <p style={{ padding: 40, color: '#9CA3AF' }}>Chargement...</p>

  // Page d'accueil du brief (etape 0)
  if (step === 0) {
    return (
      <div style={s.page}>
        {/* Definition du brief */}
        <div style={s.definitionCard}>
          <div style={s.defLeft}>
            <div style={s.defBadge}>Brief client</div>
            <h2 style={s.defTitle}>Qu'est-ce qu'un brief projet ?</h2>
            <p style={s.defText}>
              Le brief est le document fondateur de votre projet. Il permet a WebalProd de comprendre
              precisement vos besoins, vos objectifs et vos attentes avant de commencer tout travail.
              Plus votre brief est detaille, meilleure sera la realisation de votre projet.
            </p>
            <div style={s.defPoints}>
              {[
                'Vos objectifs et besoins principaux',
                'Votre audience et vos concurrents',
                'Vos preferences design et techniques',
                'Votre budget et vos delais',
              ].map((pt, i) => (
                <div key={i} style={s.defPoint}>
                  <div style={s.defDot} />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={s.defRight}>
            <div style={s.howCard}>
              <h4 style={s.howTitle}>Comment ca marche ?</h4>
              {[
                { num: '1', text: 'Remplissez le formulaire en 4 etapes simples' },
                { num: '2', text: 'Sauvegardez votre progression a tout moment' },
                { num: '3', text: 'Soumettez votre brief a WebalProd' },
                { num: '4', text: 'Votre responsable vous contacte sous 24h' },
              ].map(item => (
                <div key={item.num} style={s.howStep}>
                  <div style={s.howNum}>{item.num}</div>
                  <p style={s.howText}>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Statut du brief */}
        <div style={s.statusCard}>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 700, color: DARK }}>
              {submitted ? 'Brief soumis a WebalProd' : pct === 0 ? 'Votre brief n\'est pas encore commence' : `Brief en cours — ${pct}% complete`}
            </h3>
            <p style={{ margin: 0, fontSize: 14, color: '#6B7280' }}>
              {submitted
                ? 'Votre responsable va analyser votre brief et vous recontacter sous 24h.'
                : pct === 0
                ? 'Commencez a remplir votre brief pour que WebalProd puisse demarrer votre projet.'
                : 'Continuez a remplir votre brief. Plus il est complet, mieux WebalProd peut vous accompagner.'}
            </p>
          </div>
          {!submitted && (
            <div style={s.pctCircle}>
              <svg width="70" height="70" viewBox="0 0 70 70">
                <circle cx="35" cy="35" r="30" fill="none" stroke="#E5E7EB" strokeWidth="6" />
                <circle cx="35" cy="35" r="30" fill="none" stroke={GREEN} strokeWidth="6"
                  strokeDasharray={`${2 * Math.PI * 30}`}
                  strokeDashoffset={`${2 * Math.PI * 30 * (1 - pct / 100)}`}
                  strokeLinecap="round" transform="rotate(-90 35 35)" />
                <text x="35" y="40" textAnchor="middle" fontSize="14" fontWeight="800" fill={DARK}>{pct}%</text>
              </svg>
            </div>
          )}
          {submitted && (
            <div style={s.submittedBadge}>
              <span style={{ fontSize: 20, marginRight: 6 }}>✓</span> Envoye
            </div>
          )}
        </div>

        {/* Bouton demarrer */}
        {!submitted ? (
          <button style={s.startBtn} onClick={() => setStep(1)}>
            {pct === 0 ? 'Commencer mon brief' : 'Continuer mon brief'} →
          </button>
        ) : (
          <div style={s.submittedCard}>
            <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700, color: '#166534' }}>Brief soumis avec succes</h3>
            <p style={{ margin: 0, fontSize: 14, color: '#166534' }}>
              Merci ! Votre responsable WebalProd va analyser vos informations et vous recontacter tres bientot.
            </p>
          </div>
        )}
      </div>
    )
  }

  // Formulaire multi-etapes
  return (
    <div style={s.page}>

      {/* Header formulaire */}
      <div style={s.formHeader}>
        <div>
          <button style={s.backBtn} onClick={() => setStep(0)}>← Retour</button>
          <h2 style={s.formTitle}>Formulaire de brief</h2>
          <p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>Projet : {project?.name || 'Non defini'}</p>
        </div>
        <div style={s.pctBox}>
          <p style={s.pctNum}>{pct}%</p>
          <p style={s.pctLabel}>Complete</p>
          <div style={s.pctBg}><div style={{ ...s.pctFill, width: `${pct}%` }} /></div>
        </div>
      </div>

      {/* Stepper */}
      <div style={s.stepperCard}>
        {STEPS.map((st, i) => {
          const isActive = step === st.id
          const isDone   = step > st.id
          return (
            <button key={st.id} style={s.stepItem} onClick={() => setStep(st.id)}>
              <div style={{
                ...s.stepCircle,
                background: isActive ? GREEN : isDone ? GREEN : '#F3F4F6',
                color: isActive || isDone ? '#fff' : '#9CA3AF',
                boxShadow: isActive ? `0 0 0 4px ${GREEN}25` : 'none',
              }}>
                {isDone ? '✓' : st.icon}
              </div>
              <span style={{ fontSize: 12, fontWeight: isActive ? 700 : 400, color: isActive ? GREEN : isDone ? DARK : '#9CA3AF', textAlign: 'center', lineHeight: 1.3 }}>
                {st.label}
              </span>
              {i < STEPS.length - 1 && <div style={{ ...s.stepConnector, background: isDone ? GREEN : '#E5E7EB' }} />}
            </button>
          )
        })}
      </div>

      {/* Contenu */}
      <div style={s.formCard}>
        {step === 1 && <StepGeneral brief={brief} setBrief={setBrief} />}
        {step === 2 && <StepTechnique brief={brief} setBrief={setBrief} />}
        {step === 3 && <StepDesign brief={brief} setBrief={setBrief} />}
        {step === 4 && <StepBudget brief={brief} setBrief={setBrief} onSubmit={() => save(true)} saving={saving} submitted={submitted} />}

        <div style={s.navRow}>
          <button style={s.btnGray} onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1}>
            Precedent
          </button>
          <div style={{ display: 'flex', gap: 10 }}>
            <button style={s.btnOutline} onClick={() => save(false)} disabled={saving || submitted}>
              {saving ? 'Sauvegarde...' : saved ? '✓ Sauvegarde' : 'Sauvegarder'}
            </button>
            {step < 4 ? (
              <button style={s.btnGreen} onClick={() => setStep(s => s + 1)}>
                Suivant →
              </button>
            ) : (
              <button
              type="button"
              style={{ ...s.btnGreen, opacity: submitted ? 0.5 : 1 }}
                onClick={() => save(true)} disabled={saving || submitted}>
                {submitted ? 'Brief envoye' : 'Soumettre a WebalProd'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, required, hint, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <label style={{ display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 700, color: '#1F2937' }}>
        {label} {required && <span style={{ color: GREEN }}>*</span>}
      </label>
      {hint && <p style={{ margin: '0 0 8px', fontSize: 12, color: '#9CA3AF', lineHeight: 1.5 }}>{hint}</p>}
      {children}
    </div>
  )
}

function StepGeneral({ brief, setBrief }) {
  const f = (k, v) => setBrief(b => ({ ...b, [k]: v }))
  const TYPES = ['Site vitrine', 'E-commerce', 'Application mobile', 'Application web', 'Refonte de site', 'Autre']
  return (
    <div>
      <div style={s.stepHeader}>
        <h3 style={s.stepTitle}>Informations generales</h3>
        <p style={s.stepSubtitle}>Decrivez votre projet et vos objectifs. Ces informations sont essentielles pour que WebalProd comprenne votre vision.</p>
      </div>
      <Field label="Type de projet" required hint="Selectionnez le type qui correspond le mieux a votre besoin.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 12 }}>
          {TYPES.map(type => (
            <button key={type}
              style={{ ...s.typeBtn, ...(brief.project_type === type ? s.typeBtnActive : {}) }}
              onClick={() => f('project_type', type)}>
              {type}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Objectifs du projet" required hint="Que voulez-vous accomplir ? Soyez aussi precis que possible.">
        <textarea style={s.textarea} rows={4}
          placeholder="Ex : Je souhaite creer un site e-commerce pour vendre mes produits artisanaux au Maroc et a l'international. L'objectif est d'augmenter mes ventes de 50% en 6 mois..."
          value={brief.objectives} onChange={e => f('objectives', e.target.value)} />
      </Field>
      <Field label="Audience cible" required hint="Decrivez vos clients ideaux : age, profession, localisation, habitudes...">
        <textarea style={s.textarea} rows={3}
          placeholder="Ex : Femmes entre 25 et 45 ans, residant au Maroc et en Europe, interessees par l'artisanat marocain authentique..."
          value={brief.target_audience} onChange={e => f('target_audience', e.target.value)} />
      </Field>
      <Field label="Concurrents" hint="Citez des sites ou entreprises similaires. Qu'est-ce que vous aimez ou n'aimez pas chez eux ?">
        <textarea style={s.textarea} rows={3}
          placeholder="Ex : www.artisanat.ma — J'aime leur design. www.concurrent.com — Trop complique a naviguer..."
          value={brief.competitors} onChange={e => f('competitors', e.target.value)} />
      </Field>
    </div>
  )
}

function StepTechnique({ brief, setBrief }) {
  const f = (k, v) => setBrief(b => ({ ...b, [k]: v }))
  const FEATURES = ['Formulaire de contact', 'Espace client', 'Paiement en ligne', 'Blog / Actualites', 'Galerie photos', 'Chat en direct', 'Multilingue', 'SEO avance', 'Application mobile', 'Tableau de bord']
  const [selected, setSelected] = useState(brief.technical_requirements ? brief.technical_requirements.split(',').map(s => s.trim()) : [])
  const toggle = (feat) => {
    const next = selected.includes(feat) ? selected.filter(s => s !== feat) : [...selected, feat]
    setSelected(next)
    f('technical_requirements', next.join(', '))
  }
  return (
    <div>
      <div style={s.stepHeader}>
        <h3 style={s.stepTitle}>Technique & fonctionnalites</h3>
        <p style={s.stepSubtitle}>Selectionnez les fonctionnalites dont vous avez besoin et decrivez vos contraintes techniques.</p>
      </div>
      <Field label="Fonctionnalites souhaitees" required hint="Selectionnez tout ce dont votre projet a besoin.">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {FEATURES.map(feat => (
            <button key={feat}
              style={{ ...s.featBtn, ...(selected.includes(feat) ? s.featBtnActive : {}) }}
              onClick={() => toggle(feat)}>
              {selected.includes(feat) && <span style={{ marginRight: 4 }}>✓</span>}
              {feat}
            </button>
          ))}
        </div>
        <textarea style={s.textarea} rows={2}
          placeholder="Autres fonctionnalites specifiques a votre projet..."
          value={brief.integrations} onChange={e => f('integrations', e.target.value)} />
      </Field>
      <Field label="Integrations souhaitees" hint="Y a-t-il des outils ou services externes a connecter ?">
        <input style={s.input}
          placeholder="Ex : WhatsApp Business, Google Maps, Instagram, Mailchimp, Stripe..."
          value={brief.integrations} onChange={e => f('integrations', e.target.value)} />
      </Field>
      <Field label="Contraintes ou preferences techniques" hint="Avez-vous des exigences specifiques sur les technologies ?">
        <input style={s.input}
          placeholder="Ex : Doit fonctionner sur mobile, doit etre rapide, preference pour WordPress..."
          value={brief.technologies} onChange={e => f('technologies', e.target.value)} />
      </Field>
    </div>
  )
}

function StepDesign({ brief, setBrief }) {
  const f = (k, v) => setBrief(b => ({ ...b, [k]: v }))
  const STYLES = [
    { label: 'Moderne & minimaliste', desc: 'Epure, beaucoup d\'espace blanc' },
    { label: 'Classique & elegant',   desc: 'Sobre, professionnel, intemporel' },
    { label: 'Colore & dynamique',    desc: 'Vivant, energique, jeune' },
    { label: 'Corporate & serieux',   desc: 'Formel, institutionnel' },
    { label: 'Creatif & original',    desc: 'Unique, artistique, innovant' },
    { label: 'Marocain & local',      desc: 'Inspire du patrimoine marocain' },
  ]
  return (
    <div>
      <div style={s.stepHeader}>
        <h3 style={s.stepTitle}>Design & identite visuelle</h3>
        <p style={s.stepSubtitle}>Aidez WebalProd a comprendre votre vision esthetique et l'image que vous souhaitez projeter.</p>
      </div>
      <Field label="Style prefere" required hint="Choisissez le style qui correspond le mieux a votre marque.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 12 }}>
          {STYLES.map(st => (
            <button key={st.label}
              style={{ ...s.styleBtn, ...(brief.design_preferences === st.label ? s.styleBtnActive : {}) }}
              onClick={() => f('design_preferences', st.label)}>
              <span style={{ fontSize: 13, fontWeight: 600, display: 'block' }}>{st.label}</span>
              <span style={{ fontSize: 11, opacity: 0.7, display: 'block', marginTop: 2 }}>{st.desc}</span>
            </button>
          ))}
        </div>
      </Field>
      <Field label="Palette de couleurs" hint="Quelles couleurs representent votre marque ? Mentionnez vos couleurs actuelles si vous en avez.">
        <input style={s.input}
          placeholder="Ex : Vert et noir (couleurs de mon logo), tons chauds, bleu marine et or..."
          value={brief.color_palette} onChange={e => f('color_palette', e.target.value)} />
      </Field>
      <Field label="Sites ou applications inspirants" hint="Partagez des liens de sites dont vous aimez le design. Expliquez pourquoi.">
        <textarea style={s.textarea} rows={3}
          placeholder="Ex : www.apple.com — J'aime la simplicite et le luxe. www.airbnb.com — Navigation tres intuitive..."
          value={brief.reference_links} onChange={e => f('reference_links', e.target.value)} />
      </Field>
      <Field label="Autres inspirations" hint="Images, marques, evenements, personnalites qui inspirent votre vision.">
        <textarea style={s.textarea} rows={2}
          placeholder="Tout ce qui peut aider WebalProd a comprendre l'univers visuel de votre projet..."
          value={brief.inspirations} onChange={e => f('inspirations', e.target.value)} />
      </Field>
    </div>
  )
}

function StepBudget({ brief, setBrief }) {
  const f = (k, v) => setBrief(b => ({ ...b, [k]: v }))
  const BUDGETS = [
    { label: 'Moins de 5 000 MAD',    desc: 'Site simple, landing page' },
    { label: '5 000 - 15 000 MAD',    desc: 'Site vitrine complet' },
    { label: '15 000 - 30 000 MAD',   desc: 'Site avec fonctionnalites' },
    { label: '30 000 - 50 000 MAD',   desc: 'Projet complexe' },
    { label: 'Plus de 50 000 MAD',    desc: 'Application ou plateforme' },
    { label: 'A definir ensemble',     desc: 'On en discute' },
  ]
  return (
    <div>
      <div style={s.stepHeader}>
        <h3 style={s.stepTitle}>Budget & delais</h3>
        <p style={s.stepSubtitle}>Ces informations nous aident a vous proposer la solution la mieux adaptee a vos moyens et a vos contraintes de temps.</p>
      </div>
      <Field label="Budget estime" required hint="Choisissez une fourchette approximative. Tout reste negociable.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
          {BUDGETS.map(b => (
            <button key={b.label}
              style={{ ...s.budgetBtn, ...(brief.budget === b.label ? s.budgetBtnActive : {}) }}
              onClick={() => f('budget', b.label)}>
              <span style={{ fontSize: 12, fontWeight: 700, display: 'block' }}>{b.label}</span>
              <span style={{ fontSize: 11, opacity: 0.65, display: 'block', marginTop: 3 }}>{b.desc}</span>
            </button>
          ))}
        </div>
      </Field>
      <Field label="Remarques sur le budget" hint="Avez-vous des contraintes ou des precisions sur votre budget ?">
        <textarea style={s.textarea} rows={3}
          placeholder="Ex : Je souhaite commencer par une version simple, puis ajouter des fonctionnalites progressivement..."
          value={brief.budget_notes} onChange={e => f('budget_notes', e.target.value)} />
      </Field>

      {/* Recapitulatif */}
      <div style={s.recapCard}>
        <h4 style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 700, color: DARK }}>Recapitulatif de votre brief</h4>
        {[
          { label: 'Type de projet',  value: brief.project_type },
          { label: 'Budget',          value: brief.budget },
          { label: 'Style prefere',   value: brief.design_preferences },
          { label: 'Fonctionnalites', value: brief.technical_requirements },
        ].map(item => (
          <div key={item.label} style={s.recapRow}>
            <span style={s.recapLabel}>{item.label}</span>
            <span style={{ ...s.recapVal, color: item.value ? DARK : '#9CA3AF' }}>
              {item.value || 'Non rempli'}
            </span>
          </div>
        ))}
        <p style={{ margin: '14px 0 0', fontSize: 12, color: '#9CA3AF', lineHeight: 1.6 }}>
          En soumettant ce brief, votre responsable WebalProd recevra une notification et vous contactera sous 24h pour discuter de votre projet.
        </p>
      </div>
    </div>
  )
}

const s = {
  page:           { display: 'flex', flexDirection: 'column', gap: 20 },
  definitionCard: { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', overflow: 'hidden' },
  defLeft:        { padding: 32 },
  defBadge:       { display: 'inline-block', padding: '4px 12px', background: `${GREEN}18`, border: `1px solid ${GREEN}44`, borderRadius: 20, fontSize: 12, fontWeight: 700, color: GREEN, marginBottom: 16 },
  defTitle:       { margin: '0 0 14px', fontSize: 22, fontWeight: 800, color: DARK, lineHeight: 1.3 },
  defText:        { margin: '0 0 20px', fontSize: 14, color: '#6B7280', lineHeight: 1.75 },
  defPoints:      { display: 'flex', flexDirection: 'column', gap: 10 },
  defPoint:       { display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: '#374151' },
  defDot:         { width: 8, height: 8, borderRadius: '50%', background: GREEN, flexShrink: 0 },
  defRight:       { background: '#F9FAFB', borderLeft: '1px solid #E5E7EB', padding: 32, display: 'flex', alignItems: 'center' },
  howCard:        { width: '100%' },
  howTitle:       { margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: DARK },
  howStep:        { display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 18 },
  howNum:         { width: 28, height: 28, borderRadius: '50%', background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, flexShrink: 0 },
  howText:        { margin: 0, fontSize: 13, color: '#374151', lineHeight: 1.5, paddingTop: 4 },
  statusCard:     { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 14, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 20 },
  pctCircle:      { flexShrink: 0 },
  submittedBadge: { display: 'flex', alignItems: 'center', padding: '10px 20px', background: `${GREEN}18`, border: `1px solid ${GREEN}44`, borderRadius: 10, color: GREEN, fontWeight: 700, fontSize: 15 },
  startBtn:       { padding: '15px 32px', background: GREEN, color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 15, fontWeight: 700, alignSelf: 'flex-start', transition: 'all 0.2s' },
  submittedCard:  { background: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: 12, padding: '20px 24px' },
  formHeader:     { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 14, padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  backBtn:        { display: 'block', marginBottom: 6, background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#6B7280', padding: 0, fontWeight: 500 },
  formTitle:      { margin: '0 0 2px', fontSize: 20, fontWeight: 800, color: DARK },
  pctBox:         { textAlign: 'center' },
  pctNum:         { margin: '0 0 2px', fontSize: 28, fontWeight: 800, color: GREEN },
  pctLabel:       { margin: '0 0 6px', fontSize: 11, color: '#9CA3AF', fontWeight: 600 },
  pctBg:          { width: 80, height: 6, background: '#E5E7EB', borderRadius: 999, overflow: 'hidden', margin: '0 auto' },
  pctFill:        { height: '100%', background: GREEN, borderRadius: 999, transition: 'width 0.5s' },
  stepperCard:    { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: '16px 24px', display: 'flex', alignItems: 'center' },
  stepItem:       { display: 'flex', alignItems: 'center', gap: 10, flex: 1, background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  stepCircle:     { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0, transition: 'all 0.2s' },
  stepConnector:  { flex: 1, height: 2, borderRadius: 999, margin: '0 8px', transition: 'background 0.3s' },
  formCard:       { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: 32 },
  stepHeader:     { marginBottom: 28, paddingBottom: 20, borderBottom: '1px solid #F3F4F6' },
  stepTitle:      { margin: '0 0 6px', fontSize: 20, fontWeight: 800, color: DARK },
  stepSubtitle:   { margin: 0, fontSize: 14, color: '#6B7280', lineHeight: 1.6 },
  input:          { width: '100%', padding: '12px 14px', border: '1.5px solid #E5E7EB', borderRadius: 8, fontSize: 14, color: DARK, background: '#FAFAFA', boxSizing: 'border-box', outline: 'none' },
  textarea:       { width: '100%', padding: '12px 14px', border: '1.5px solid #E5E7EB', borderRadius: 8, fontSize: 14, color: DARK, background: '#FAFAFA', boxSizing: 'border-box', resize: 'vertical', outline: 'none', lineHeight: 1.6 },
  typeBtn:        { padding: '12px 8px', background: '#F9FAFB', border: '1.5px solid #E5E7EB', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 500, color: '#374151', transition: 'all 0.15s' },
  typeBtnActive:  { background: `${GREEN}12`, border: `1.5px solid ${GREEN}`, color: GREEN, fontWeight: 700 },
  featBtn:        { padding: '8px 14px', background: '#F9FAFB', border: '1.5px solid #E5E7EB', borderRadius: 20, cursor: 'pointer', fontSize: 12, color: '#374151', transition: 'all 0.15s', fontWeight: 500 },
  featBtnActive:  { background: `${GREEN}12`, border: `1.5px solid ${GREEN}`, color: GREEN, fontWeight: 600 },
  styleBtn:       { padding: '12px 10px', background: '#F9FAFB', border: '1.5px solid #E5E7EB', borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left' },
  styleBtnActive: { background: `${GREEN}12`, border: `1.5px solid ${GREEN}` },
  budgetBtn:      { padding: '14px 10px', background: '#F9FAFB', border: '1.5px solid #E5E7EB', borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left' },
  budgetBtnActive:{ background: `${GREEN}12`, border: `1.5px solid ${GREEN}` },
  recapCard:      { background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px 24px', marginTop: 24 },
  recapRow:       { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid #F3F4F6', gap: 16 },
  recapLabel:     { fontSize: 13, color: '#6B7280', fontWeight: 600, flexShrink: 0 },
  recapVal:       { fontSize: 13, fontWeight: 500, textAlign: 'right' },
  navRow:         { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, paddingTop: 20, borderTop: '1px solid #F3F4F6' },
  btnGray:        { padding: '11px 22px', background: '#F3F4F6', color: '#374151', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  btnOutline:     { padding: '11px 22px', background: '#fff', color: DARK, border: '1.5px solid #E5E7EB', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  btnGreen:       { padding: '11px 22px', background: GREEN, color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 700 },
}