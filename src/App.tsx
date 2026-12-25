import { useState } from 'react'

type Section = 'overview' | 'projects' | 'characters' | 'workflow' | 'settings'

const navigation: { id: Section; label: string; symbol: string }[] = [
  { id: 'overview', label: 'होम', symbol: '⌂' },
  { id: 'projects', label: 'प्रोजेक्ट', symbol: '▣' },
  { id: 'characters', label: 'कैरेक्टर', symbol: '◉' },
  { id: 'workflow', label: 'वर्कफ़्लो', symbol: '⇢' },
  { id: 'settings', label: 'सेटिंग', symbol: '⚙' },
]

function App() {
  const [section, setSection] = useState<Section>('overview')

  return (
    <div className="studio-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" onClick={() => setSection('overview')}>
          <span className="brand-mark">DS</span>
          <span><strong>Desi Studio</strong><small>AI 3D Video Workspace</small></span>
        </a>
        <nav aria-label="मुख्य नेविगेशन">
          {navigation.map((item) => (
            <button
              className={section === item.id ? 'nav-item active' : 'nav-item'}
              key={item.id}
              onClick={() => setSection(item.id)}
              type="button"
            >
              <span className="nav-symbol" aria-hidden="true">{item.symbol}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="status-dot" /> लोकल-फर्स्ट MVP
          <small>अभी शुरुआती निर्माण चरण में</small>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <p className="eyebrow">DESI AI 3D VIDEO STUDIO</p>
            <h1>{navigation.find((item) => item.id === section)?.label}</h1>
          </div>
          <span className="phase-chip">PHASE 3 · MVP</span>
        </header>

        {section === 'overview' && <Overview onNavigate={setSection} />}
        {section === 'projects' && <ComingSoon title="प्रोजेक्ट वर्कस्पेस" description="यहाँ नए कॉमेडी प्रोजेक्ट और उनके एपिसोड व्यवस्थित होंगे।" />}
        {section === 'characters' && <CharacterPanel />}
        {section === 'workflow' && <ComingSoon title="प्रोडक्शन वर्कफ़्लो" description="स्टोरी, स्टोरीबोर्ड, प्रॉम्प्ट, वीडियो पार्ट और QC की प्रक्रिया यहाँ बनेगी।" />}
        {section === 'settings' && <ComingSoon title="सेटिंग और डेटा" description="लोकल स्टोरेज, बैकअप और इम्पोर्ट/एक्सपोर्ट के विकल्प अगले निर्माण चरणों में जुड़ेंगे।" />}
      </main>
    </div>
  )
}

function Overview({ onNavigate }: { onNavigate: (section: Section) => void }) {
  return (
    <>
      <section className="welcome-panel">
        <div>
          <span className="kicker">आपका क्रिएटिव कंट्रोल रूम</span>
          <h2>नमस्ते! आज कौन-सी कहानी बनाएँ?</h2>
          <p>गट्टू चाचा की देसी कॉमेडी के लिए आपका प्रोडक्शन वर्कस्पेस तैयार हो रहा है।</p>
          <button className="primary-button" onClick={() => onNavigate('projects')} type="button">प्रोजेक्ट वर्कस्पेस खोलें <span aria-hidden="true">→</span></button>
        </div>
        <div className="mascot-card" aria-label="गट्टू चाचा का टेक्स्ट लोगो">
          <span className="mascot-eyebrow">OFFICIAL CHARACTER</span>
          <div className="mascot-face" aria-hidden="true">☺</div>
          <strong>गट्टू चाचा</strong>
          <small>CH-001 · Character locked</small>
        </div>
      </section>

      <section className="section-heading">
        <div><p className="eyebrow">PROJECT RULES</p><h2>आपके प्रोडक्शन के तय नियम</h2></div>
        <span className="muted-label">Master Bible v1.5</span>
      </section>
      <div className="rule-grid">
        <RuleCard value="45–60 sec" label="फाइनल वीडियो" />
        <RuleCard value="≤ 6" label="प्रोडक्शन पार्ट" />
        <RuleCard value="≤ 10 sec" label="हर पार्ट" />
        <RuleCard value="9:16" label="वर्टिकल फ्रेम" />
      </div>

      <section className="notice-panel">
        <div className="notice-icon">i</div>
        <div><strong>अभी क्या काम कर रहा है?</strong><p>यह शुरुआती UI shell है। CI build और unit tests पास हैं; लेकिन प्रोजेक्ट सेव करना, फाइल अपलोड, डेटाबेस, बैकअप, इम्पोर्ट/एक्सपोर्ट और AI टूल कनेक्शन अभी लागू नहीं हैं।</p></div>
      </section>
    </>
  )
}

function RuleCard({ value, label }: { value: string; label: string }) {
  return <article className="rule-card"><strong>{value}</strong><span>{label}</span></article>
}

function CharacterPanel() {
  return (
    <section className="content-panel">
      <p className="eyebrow">CHARACTER REGISTRY</p>
      <h2>गट्टू चाचा <span className="locked-pill">LOCKED</span></h2>
      <p>Character ID: <strong>CH-001</strong></p>
      <p>मूल स्वीकृत कैरेक्टर शीट ही अंतिम विज़ुअल रेफरेंस है। बिना स्पष्ट अनुमति के डिज़ाइन नहीं बदलेगा।</p>
      <div className="character-facts"><span>सरसों रंग का कुर्ता</span><span>सफेद धोती</span><span>सफेद दाढ़ी और घुमावदार मूँछ</span><span>कंधे पर सफेद गमछा</span></div>
      <p className="small-warning">नोट: मूल Character Sheet की इमेज फ़ाइल अभी GitHub में मौजूद होने की पुष्टि नहीं हुई है।</p>
    </section>
  )
}

function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <section className="content-panel coming-soon">
      <span className="coming-icon" aria-hidden="true">✳</span>
      <p className="eyebrow">UNDER CONSTRUCTION</p>
      <h2>{title}</h2>
      <p>{description}</p>
      <span className="muted-label">यह सुविधा अभी सक्रिय नहीं है।</span>
    </section>
  )
}

export default App