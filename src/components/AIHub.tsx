import { useMemo, useState } from 'react'
import { isSecureProviderUrl } from '../domain/aiProviders'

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
  { id: 'stability-ai', name: 'Stability AI', company: 'Stability AI', category: 'Image', freeTier: 'Check current pricing', description: 'Image generation and editing through the Stability AI API.', docsUrl: 'https://platform.stability.ai/docs', pricingUrl: 'https://stability.ai/pricing' },
  { id: 'black-forest-labs', name: 'Black Forest Labs (FLUX)', company: 'Black Forest Labs', category: 'Image', freeTier: 'Check current pricing', description: 'FLUX image models and developer API.', docsUrl: 'https://docs.bfl.ai/', pricingUrl: 'https://bfl.ai/pricing' },
  { id: 'runway', name: 'Runway', company: 'Runway', category: 'Video', freeTier: 'Check current pricing', description: 'Video generation API and developer platform.', docsUrl: 'https://docs.dev.runwayml.com/', pricingUrl: 'https://runwayml.com/pricing' },
  { id: 'luma', name: 'Luma AI', company: 'Luma AI', category: 'Video', freeTier: 'Check current pricing', description: 'Dream Machine and Luma API for video generation.', docsUrl: 'https://docs.lumalabs.ai/', pricingUrl: 'https://lumalabs.ai/pricing' },
  { id: 'fal', name: 'fal.ai', company: 'fal', category: 'Gateway', freeTier: 'Check current pricing', description: 'Model API platform with image and video generation endpoints.', docsUrl: 'https://docs.fal.ai/', pricingUrl: 'https://fal.ai/pricing' },
]

const storageKey = 'desi-studio:ai-hub:v1'
type SavedState = { addedIds: string[]; activeId: string; custom: Provider[] }

function readState(): SavedState {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || '{}') as Partial<SavedState>
    const custom = Array.isArray(parsed.custom) ? parsed.custom
      .filter((item): item is Provider =>
        !!item && typeof item.id === 'string' && typeof item.name === 'string' &&
        typeof item.company === 'string' && ['Text', 'Image', 'Video', 'Gateway'].includes(item.category) &&
        typeof item.description === 'string' && isSecureProviderUrl(item.docsUrl)
      )
      .map(item => ({ ...item, pricingUrl: isSecureProviderUrl(item.pricingUrl) ? item.pricingUrl : item.docsUrl }))
      : []
    const validIds = new Set([...catalog, ...custom].map(provider => provider.id))
    const addedIds = Array.isArray(parsed.addedIds) ? parsed.addedIds.filter((id): id is string => typeof id === 'string' && validIds.has(id)) : []
    const activeId = typeof parsed.activeId === 'string' && addedIds.includes(parsed.activeId) ? parsed.activeId : ''
    return { addedIds: [...new Set(addedIds)], activeId, custom }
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
  const visible = useMemo(() => providers.filter(provider => {
    const matchesQuery = [provider.name, provider.company, provider.category, provider.description].join(' ').toLowerCase().includes(query.trim().toLowerCase())
    const matchesFilter = filter === 'All' || (filter === 'Free options' ? provider.freeTier !== 'Check current pricing' : provider.category === filter)
    return matchesQuery && matchesFilter
  }), [providers, query, filter])

  function persist(next: SavedState) {
    setSaved(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { setNotice('Browser storage is unavailable; changes may last only for this session.') }
  }

  function add(provider: Provider) {
    persist({ ...saved, addedIds: saved.addedIds.includes(provider.id) ? saved.addedIds : [...saved.addedIds, provider.id] })
    setNotice(provider.name + ' was added to My AI Providers. Its API is not connected.')
  }

  function addCustom() {
    const cleanName = name.trim()
    const cleanDocs = docsUrl.trim()
    const cleanPricing = pricingUrl.trim()
    if (!cleanName || !isSecureProviderUrl(cleanDocs) || (cleanPricing && !isSecureProviderUrl(cleanPricing))) {
      setNotice('Enter a provider name and a valid HTTPS documentation URL. Pricing URL must also use HTTPS when supplied.')
      return
    }
    const id = 'custom-' + cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36)
    const provider: Provider = { id, name: cleanName, company: company.trim() || 'Custom provider', category, freeTier: 'Check current pricing', description: 'User-added provider. Verify its API compatibility and current pricing before use.', docsUrl: cleanDocs, pricingUrl: cleanPricing || cleanDocs, custom: true }
    persist({ ...saved, custom: [...saved.custom, provider], addedIds: [...saved.addedIds, id] })
    setName(''); setCompany(''); setDocsUrl(''); setPricingUrl(''); setShowCustom(false)
    setNotice('Custom provider added. API connection is not available yet.')
  }

  return <section className="content-panel wide-panel ai-hub">
    <p className="eyebrow">DISCOVER · COMPARE · ADD · SWITCH</p>
    <h2>AI Provider Hub</h2>
    <p>Find AI providers and model platforms. Add providers to My AI Providers and choose your preferred option.</p>
    <div className="ai-hub-notice"><strong>Note:</strong> Free-tier terms can change. Check each provider’s official pricing and documentation links for current limits. API-key connections and live quota checks are not enabled in this version.</div>
    <div className="ai-hub-toolbar">
      <label>Search providers / models<input value={query} onChange={event => setQuery(event.target.value)} placeholder="e.g. Gemini, free models, text..." /></label>
      <label>Filter<select value={filter} onChange={event => setFilter(event.target.value as typeof filter)}><option>All</option><option>Free options</option><option>Text</option><option>Image</option><option>Video</option><option>Gateway</option></select></label>
    </div>
    <div className="ai-provider-grid">
      {visible.map(provider => <article className="ai-provider-card" key={provider.id}>
        <div className="ai-provider-top"><div><strong>{provider.name}</strong><span>{provider.company} · {provider.category}</span></div>{saved.addedIds.includes(provider.id) && <span className="locked-pill">ADDED</span>}</div>
        <p>{provider.description}</p>
        <span className="ai-free-label">{provider.freeTier}</span>
        <div className="ai-provider-links"><a href={provider.docsUrl} target="_blank" rel="noopener noreferrer">Official Docs ↗</a><a href={provider.pricingUrl} target="_blank" rel="noopener noreferrer">Pricing / Free Models ↗</a></div>
        <button className={saved.addedIds.includes(provider.id) ? 'secondary-button' : 'primary-button'} disabled={saved.addedIds.includes(provider.id)} onClick={() => add(provider)}>{saved.addedIds.includes(provider.id) ? 'Added to My AI' : '+ Add to My AI'}</button>
      </article>)}
      {visible.length === 0 && <p>No providers match this search. You can add a custom provider.</p>}
    </div>
    <div className="section-heading"><div><p className="eyebrow">YOUR PROVIDERS</p><h3>My AI Providers</h3></div><button className="secondary-button" onClick={() => setShowCustom(value => !value)} aria-expanded={showCustom}>＋ Add Custom Provider</button></div>
    {saved.addedIds.length === 0 ? <p>No providers added yet. Choose one above.</p> : <div className="ai-my-list">{saved.addedIds.map(id => providers.find(provider => provider.id === id)).filter((provider): provider is Provider => Boolean(provider)).map(provider => <div className="ai-my-row" key={provider.id}><div><strong>{provider.name}</strong><span>{provider.category} · API connection pending</span></div><button className={saved.activeId === provider.id ? 'primary-button' : 'secondary-button'} aria-pressed={saved.activeId === provider.id} onClick={() => { persist({ ...saved, activeId: provider.id }); setNotice(provider.name + ' is now the preferred AI. No API requests will be sent yet.') }}>{saved.activeId === provider.id ? 'Preferred AI' : 'Set as Preferred'}</button></div>)}</div>}
    {showCustom && <article className="scene-editor ai-custom-form"><h3>Custom Provider</h3><label>Provider name<input value={name} onChange={event => setName(event.target.value)} placeholder="e.g. New AI provider" /></label><label>Company / Platform<input value={company} onChange={event => setCompany(event.target.value)} /></label><label>Category<select value={category} onChange={event => setCategory(event.target.value as Provider['category'])}><option>Text</option><option>Image</option><option>Video</option><option>Gateway</option></select></label><label>Official Documentation URL<input type="url" value={docsUrl} onChange={event => setDocsUrl(event.target.value)} placeholder="https://..." autoComplete="url" /></label><label>Pricing URL (optional)<input type="url" value={pricingUrl} onChange={event => setPricingUrl(event.target.value)} placeholder="https://..." autoComplete="url" /></label><div className="button-row"><button className="primary-button" onClick={addCustom}>Save Provider</button><button className="secondary-button" onClick={() => setShowCustom(false)}>Cancel</button></div></article>}
    {notice && <p className="validation-ok" role="status">{notice}</p>}
  </section>
}
