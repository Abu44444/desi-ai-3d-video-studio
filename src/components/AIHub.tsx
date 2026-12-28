import { useMemo, useState } from 'react'

type Provider = {
  id: string
  name: string
  company: string
  category: 'Text' | 'Image' | 'Video' | 'Gateway'
  freeTier: 'Listed free tier' | 'Free models' | 'Check current pricing'
  description: string
  docsUrl: string
  pricingUrl: string
  custom?: boolean
}

const catalog: Provider[] = [
  { id: 'openai', name: 'ChatGPT / OpenAI', company: 'OpenAI', category: 'Text', freeTier: 'Check current pricing', description: 'GPT models and developer API.', docsUrl: 'https://platform.openai.com/docs', pricingUrl: 'https://openai.com/api/pricing/' },
  { id: 'gemini', name: 'Gemini', company: 'Google', category: 'Text', freeTier: 'Listed free tier', description: 'Gemini models through the Google AI developer API.', docsUrl: 'https://ai.google.dev/gemini-api/docs', pricingUrl: 'https://ai.google.dev/gemini-api/docs/pricing' },
  { id: 'grok', name: 'Grok', company: 'xAI', category: 'Text', freeTier: 'Check current pricing', description: 'Grok models through the xAI API.', docsUrl: 'https://docs.x.ai/', pricingUrl: 'https://x.ai/api' },
  { id: 'claude', name: 'Claude', company: 'Anthropic', category: 'Text', freeTier: 'Check current pricing', description: 'Claude models and Messages API.', docsUrl: 'https://docs.anthropic.com/', pricingUrl: 'https://www.anthropic.com/pricing#api' },
  { id: 'deepseek', name: 'DeepSeek', company: 'DeepSeek', category: 'Text', freeTier: 'Check current pricing', description: 'DeepSeek chat and reasoning models.', docsUrl: 'https://api-docs.deepseek.com/', pricingUrl: 'https://api-docs.deepseek.com/quick_start/pricing' },
  { id: 'mistral', name: 'Mistral', company: 'Mistral AI', category: 'Text', freeTier: 'Check current pricing', description: 'Mistral models through its developer platform.', docsUrl: 'https://docs.mistral.ai/', pricingUrl: 'https://mistral.ai/pricing' },
  { id: 'groq', name: 'Groq', company: 'Groq', category: 'Gateway', freeTier: 'Listed free tier', description: 'Fast inference API for supported open models.', docsUrl: 'https://console.groq.com/docs/overview', pricingUrl: 'https://console.groq.com/docs/rate-limits' },
  { id: 'openrouter', name: 'OpenRouter', company: 'OpenRouter', category: 'Gateway', freeTier: 'Free models', description: 'One API for models from multiple providers; some models have free availability.', docsUrl: 'https://openrouter.ai/docs', pricingUrl: 'https://openrouter.ai/models?max_price=0' },
]

const storageKey = 'desi-studio:ai-hub:v1'
type SavedState = { addedIds: string[]; activeId: string; custom: Provider[] }

function readState(): SavedState {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || '{}') as Partial<SavedState>
    return { addedIds: Array.isArray(parsed.addedIds) ? parsed.addedIds : [], activeId: typeof parsed.activeId === 'string' ? parsed.activeId : '', custom: Array.isArray(parsed.custom) ? parsed.custom : [] }
  } catch {
    return { addedIds: [], activeId: '', custom: [] }
  }
}

export default function AIHub() {
  const [saved, setSaved] = useState<SavedState>(readState)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'Free options' | 'Text' | 'Image' | 'Video' | 'Gateway'>('All')
  const [showCustom, setShowCustom] = useState(false)
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [docsUrl, setDocsUrl] = useState('')
  const [pricingUrl, setPricingUrl] = useState('')
  const [category, setCategory] = useState<Provider['category']>('Text')
  const [notice, setNotice] = useState('')

  const providers = useMemo(() => [...catalog, ...saved.custom], [saved.custom])
  const visible = providers.filter(provider => {
    const matchesQuery = [provider.name, provider.company, provider.category, provider.description].join(' ').toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === 'All' || (filter === 'Free options' ? provider.freeTier !== 'Check current pricing' : provider.category === filter)
    return matchesQuery && matchesFilter
  })

  function persist(next: SavedState) {
    setSaved(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { setNotice('Browser storage उपलब्ध नहीं है; बदलाव इस session तक सीमित रह सकता है।') }
  }

  function add(provider: Provider) {
    persist({ ...saved, addedIds: saved.addedIds.includes(provider.id) ? saved.addedIds : [...saved.addedIds, provider.id] })
    setNotice(provider.name + ' को My AI Providers में जोड़ दिया गया। API अभी connect नहीं है।')
  }

  function addCustom() {
    if (!name.trim() || !/^https:\/\//i.test(docsUrl.trim())) {
      setNotice('Provider का नाम और https:// से शुरू होने वाला Documentation URL भरें।')
      return
    }
    const id = 'custom-' + name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36)
    const provider: Provider = { id, name: name.trim(), company: company.trim() || 'Custom provider', category, freeTier: 'Check current pricing', description: 'User-added provider. Verify its API compatibility and current pricing before use.', docsUrl: docsUrl.trim(), pricingUrl: pricingUrl.trim() || docsUrl.trim(), custom: true }
    persist({ ...saved, custom: [...saved.custom, provider], addedIds: [...saved.addedIds, id] })
    setName(''); setCompany(''); setDocsUrl(''); setPricingUrl(''); setShowCustom(false)
    setNotice('Custom Provider जोड़ा गया। API connection अभी उपलब्ध नहीं है।')
  }

  return <section className="content-panel wide-panel ai-hub">
    <p className="eyebrow">DISCOVER · COMPARE · ADD · SWITCH</p>
    <h2>AI Provider Hub</h2>
    <p>AI Providers और model platforms खोजें। किसी Provider को My AI Providers में जोड़ें और अपना पसंदीदा विकल्प चुनें।</p>
    <div className="ai-hub-notice"><strong>ध्यान दें:</strong> फ्री-टियर की शर्तें बदल सकती हैं। नीचे दिए गए आधिकारिक Pricing और Docs लिंक से वर्तमान लिमिट जाँचें। इस संस्करण में API Key कनेक्शन या live quota check चालू नहीं है।</div>
    <div className="ai-hub-toolbar">
      <label>Provider / Model खोजें<input value={query} onChange={event => setQuery(event.target.value)} placeholder="जैसे Gemini, free models, text..." /></label>
      <label>Filter<select value={filter} onChange={event => setFilter(event.target.value as typeof filter)}><option>All</option><option>Free options</option><option>Text</option><option>Image</option><option>Video</option><option>Gateway</option></select></label>
    </div>
    <div className="ai-provider-grid">
      {visible.map(provider => <article className="ai-provider-card" key={provider.id}>
        <div className="ai-provider-top"><div><strong>{provider.name}</strong><span>{provider.company} · {provider.category}</span></div>{saved.addedIds.includes(provider.id) && <span className="locked-pill">ADDED</span>}</div>
        <p>{provider.description}</p>
        <span className="ai-free-label">{provider.freeTier}</span>
        <div className="ai-provider-links"><a href={provider.docsUrl} target="_blank" rel="noreferrer">Official Docs ↗</a><a href={provider.pricingUrl} target="_blank" rel="noreferrer">Pricing / Free Models ↗</a></div>
        <button className={saved.addedIds.includes(provider.id) ? 'secondary-button' : 'primary-button'} disabled={saved.addedIds.includes(provider.id)} onClick={() => add(provider)}>{saved.addedIds.includes(provider.id) ? 'My AI में जोड़ा गया' : '+ Add to My AI'}</button>
      </article>)}
      {visible.length === 0 && <p>इस खोज में कोई Provider नहीं मिला। Custom Provider जोड़ सकते हैं।</p>}
    </div>
    <div className="section-heading"><div><p className="eyebrow">YOUR PROVIDERS</p><h3>My AI Providers</h3></div><button className="secondary-button" onClick={() => setShowCustom(value => !value)}>＋ Custom Provider जोड़ें</button></div>
    {saved.addedIds.length === 0 ? <p>अभी कोई Provider नहीं जोड़ा गया है। ऊपर से Provider चुनें।</p> : <div className="ai-my-list">{saved.addedIds.map(id => providers.find(provider => provider.id === id)).filter((provider): provider is Provider => Boolean(provider)).map(provider => <div className="ai-my-row" key={provider.id}><div><strong>{provider.name}</strong><span>{provider.category} · API connection pending</span></div><button className={saved.activeId === provider.id ? 'primary-button' : 'secondary-button'} onClick={() => { persist({ ...saved, activeId: provider.id }); setNotice(provider.name + ' को preferred AI चुना गया। अभी API requests नहीं भेजी जाएँगी।') }}>{saved.activeId === provider.id ? 'Preferred AI' : 'Set as Preferred'}</button></div>)}</div>}
    {showCustom && <article className="scene-editor ai-custom-form"><h3>Custom Provider</h3><label>Provider का नाम<input value={name} onChange={event => setName(event.target.value)} placeholder="जैसे नया AI Provider" /></label><label>Company / Platform<input value={company} onChange={event => setCompany(event.target.value)} /></label><label>Category<select value={category} onChange={event => setCategory(event.target.value as Provider['category'])}><option>Text</option><option>Image</option><option>Video</option><option>Gateway</option></select></label><label>Official Documentation URL<input type="url" value={docsUrl} onChange={event => setDocsUrl(event.target.value)} placeholder="https://..." /></label><label>Pricing URL<input type="url" value={pricingUrl} onChange={event => setPricingUrl(event.target.value)} placeholder="https://..." /></label><div className="button-row"><button className="primary-button" onClick={addCustom}>Save Provider</button><button className="secondary-button" onClick={() => setShowCustom(false)}>Cancel</button></div></article>}
    {notice && <p className="validation-ok" role="status">{notice}</p>}
  </section>
}
