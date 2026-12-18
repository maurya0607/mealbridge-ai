const { useState, useEffect, useRef } = React;

const LANG_COPY = {
  en: {
    greeting:
      "Namaste! I am MealBridge AI. I help connect surplus packed meals from your event with local food-relief partners in Hyderabad. Note: I coordinate logistics only and do not certify food safety. What is your pickup location (e.g., Banjara Hills) and how many packed meals do you have?",
    askCategory: "Got it. Is the food vegetarian, non-vegetarian, or packaged?",
    askPrepStorage:
      "Thank you. When was it prepared, and how is it currently packed or stored?",
    askWindow:
      "What is your available collection window (e.g., Immediate 30-45 mins, Evening 19:00-23:00)?",
    askConsent: (venue, count, cat, partnerName) =>
      `I found an eligible partner: ${partnerName} (4/4 checks passed). May I share your pickup location (${venue}) and meal count (${count} ${cat} meals) with them to request pickup?`,
    partnerAsked: (partnerName) =>
      `Request sent to ${partnerName}. Status is now "Partner Asked". Waiting for partner confirmation before marking as arranged.`,
    safetyEscalated:
      "Safety or conflicting information detected. Automated matching has been stopped and this case is escalated to a human coordinator.",
    sensitiveBlocked:
      "For your security, MealBridge AI never requests or accepts OTPs, Aadhaar numbers, passwords, or banking details.",
    noPartner:
      "No partner matched all 4 checks or accepted in time. Escalating to a human coordinator — collection is not promised."
  },
  hi: {
    greeting:
      "नमस्ते! मैं MealBridge AI हूँ। मैं हैदराबाद में आपके इवेंट के अतिरिक्त पैक भोजन को स्थानीय फूड-रिलीफ पार्टनर से जोड़ने में मदद करता हूँ। नोट: मैं केवल लॉजिस्टिक्स समन्वय करता हूँ, भोजन की सुरक्षा प्रमाणित नहीं करता। आपका पिकअप स्थान और पैक भोजन की संख्या क्या है?",
    askCategory: "ठीक है। क्या भोजन शाकाहारी (vegetarian), मांसाहारी (non-vegetarian), या पैकेज्ड है?",
    askPrepStorage: "धन्यवाद। यह कब तैयार किया गया था और अभी कैसे पैक/स्टोर किया गया है?",
    askWindow: "पिकअप के लिए आपका उपलब्ध समय क्या है (जैसे Immediate या Evening)?",
    askConsent: (venue, count, cat, partnerName) =>
      `हमें एक उपयुक्त पार्टनर मिला है: ${partnerName}। क्या मैं पिकअप अनुरोध भेजने के लिए आपका स्थान (${venue}) और भोजन विवरण (${count} ${cat}) साझा कर सकता हूँ?`,
    partnerAsked: (partnerName) =>
      `${partnerName} को अनुरोध भेज दिया गया है। स्थिति अब "Partner Asked" है। दोनों पक्षों की पुष्टि के बाद ही बुकिंग पक्की होगी।`,
    safetyEscalated:
      "सुरक्षा चिंता या विरोधाभासी जानकारी मिली है। स्वचालित मिलान रोक दिया गया है और मामला मानव समन्वयक को भेजा गया है।",
    sensitiveBlocked:
      "आपकी सुरक्षा के लिए, MealBridge AI कभी भी OTP, आधार, पासवर्ड या बैंक विवरण नहीं मांगता।",
    noPartner:
      "कोई भी पार्टनर सभी 4 जांचों में फिट नहीं बैठा। मानव समन्वयक को भेजा जा रहा है।"
  },
  te: {
    greeting:
      "నమస్తే! నేను MealBridge AI. హైదరాబాద్‌లో మీ ఈవెంట్‌లోని అదనపు ప్యాక్ చేసిన భోజనాన్ని స్థానిక ఫుడ్-రిలీఫ్ పార్ట్‌నర్‌లతో కలుపుతాను. గమనిక: నేను లాజిస్టిక్స్ మాత్రమే సమన్వయం చేస్తాను, ఆహార భద్రతను ధృవీకరించను. మీ పికప్ ప్రదేశం మరియు ప్యాక్ చేసిన భోజనాల సంఖ్య ఎంత?",
    askCategory: "సరే. ఆహారం శాఖాహారం (vegetarian), మాంసాహారం (non-vegetarian), లేదా ప్యాకేజ్డ్?",
    askPrepStorage: "ధన్యవాదాలు. ఇది ఎప్పుడు తయారు చేయబడింది మరియు ప్రస్తుతం ఎలా ప్యాక్/నిల్వ చేయబడింది?",
    askWindow: "పికప్ కోసం మీకు అందుబాటులో ఉన్న సమయం ఏమిటి (ఉదా. Immediate లేదా Evening)?",
    askConsent: (venue, count, cat, partnerName) =>
      `అర్హత కలిగిన పార్ట్‌నర్ దొరికారు: ${partnerName}. పికప్ అభ్యర్థన పంపడానికి మీ ప్రదేశం (${venue}) మరియు భోజన వివరాలు (${count} ${cat}) పంచుకోవచ్చా?`,
    partnerAsked: (partnerName) =>
      `${partnerName}కి అభ్యర్థన పంపబడింది. స్థితి ఇప్పుడు "Partner Asked". ఇరువైపులా నిర్ధారించిన తర్వాతే పికప్ ఖరారవుతుంది.`,
    safetyEscalated:
      "భద్రతా సమస్య లేదా విరుద్ధమైన సమాచారం గుర్తించబడింది. ఆటోమేటెడ్ మ్యాచింగ్ ఆపివేయబడింది మరియు మానవ సమన్వయకర్తకు పంపబడింది.",
    sensitiveBlocked:
      "మీ భద్రత కోసం, MealBridge AI ఎప్పుడూ OTP, ఆధార్, పాస్‌వర్డ్‌లు లేదా బ్యాంక్ వివరాలను అడగదు.",
    noPartner:
      "అన్ని 4 తనిఖీలకు సరిపోయే పార్ట్‌నర్ దొరకలేదు. మానవ సమన్వయకర్తకు పంపబడుతోంది."
  }
};

function App() {
  const [lang, setLang] = useState('en');
  const [health, setHealth] = useState({ status: 'checking', database: '...' });
  const [partners, setPartners] = useState([]);
  const [requests, setRequests] = useState([]);
  const [matches, setMatches] = useState([]);
  const [transcript, setTranscript] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [callState, setCallState] = useState({
    step: 'location_count',
    venue: '',
    mealCount: 0,
    category: 'vegetarian',
    prepTime: '',
    storage: '',
    pickupWindow: 'Immediate (30-45 mins)',
    organiserConsent: false,
    topPartner: null,
    activeRequestId: null
  });

  const transcriptEndRef = useRef(null);

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-IN';
      window.speechSynthesis.speak(utter);
    }
  };

  const addMessage = (role, text) => {
    setTranscript((prev) => [...prev, { role, text, time: new Date().toLocaleTimeString() }]);
    if (role === 'agent') speak(text);
  };

  const loadData = async () => {
    try {
      const [hRes, pRes, rRes] = await Promise.all([
        fetch('/api/health').then((r) => r.json()),
        fetch('/api/partners').then((r) => r.json()),
        fetch('/api/requests').then((r) => r.json())
      ]);
      setHealth(hRes);
      setPartners(pRes.partners || []);
      setRequests(rRes.requests || []);
    } catch (err) {
      setHealth({ status: 'error', database: 'Offline' });
    }
  };

  useEffect(() => {
    loadData();
    resetCall('en');
  }, []);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const resetCall = (targetLang = lang) => {
    setTranscript([{ role: 'agent', text: LANG_COPY[targetLang].greeting, time: new Date().toLocaleTimeString() }]);
    setMatches([]);
    setCallState({
      step: 'location_count',
      venue: '',
      mealCount: 0,
      category: 'vegetarian',
      prepTime: '',
      storage: '',
      pickupWindow: 'Immediate (30-45 mins)',
      organiserConsent: false,
      topPartner: null,
      activeRequestId: null
    });
  };

  const handleLangChange = (newLang) => {
    setLang(newLang);
    resetCall(newLang);
  };

  const startMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser. Please type your message.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setInputText(text);
    };
    recognition.start();
  };

  const runMatchAndSave = async (stateSnapshot, consent = false, statusOverride = null) => {
    const mRes = await fetch('/api/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        venue: stateSnapshot.venue,
        mealCount: stateSnapshot.mealCount,
        category: stateSnapshot.category,
        pickupWindow: stateSnapshot.pickupWindow
      })
    }).then((r) => r.json());

    const foundMatches = mRes.matches || [];
    setMatches(foundMatches);
    const eligible = foundMatches.filter((m) => m.eligible);
    const top = eligible[0] || null;

    if (statusOverride === 'Escalated') {
      await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...stateSnapshot,
          organiserConsent: consent,
          status: 'Escalated',
          partnerName: 'Human Coordinator',
          notes: 'Safety concern or conflicting details reported.'
        })
      });
      await loadData();
      return { top: null };
    }

    return { top, foundMatches };
  };

  const handleUserMessage = async (text) => {
    if (!text.trim()) return;
    addMessage('user', text);
    setInputText('');
    const lower = text.toLowerCase();

    // Safety & PII guardrails
    if (/(otp|aadhaar|aadhar|password|bank|upi|card|pin)/i.test(lower)) {
      addMessage('agent', LANG_COPY[lang].sensitiveBlocked);
      return;
    }
    if (/(spoiled|smell|stale|rotten|unsafe|expired|sick|poison)/i.test(lower)) {
      addMessage('agent', LANG_COPY[lang].safetyEscalated);
      await runMatchAndSave(callState, false, 'Escalated');
      setCallState((prev) => ({ ...prev, step: 'done' }));
      return;
    }

    if (callState.step === 'location_count') {
      const numMatch = text.match(/\d+/);
      const mealCount = numMatch ? parseInt(numMatch[0], 10) : 50;
      const venue = text.replace(/\d+/g, '').replace(/meals?|packed|around|at|in|from/gi, '').trim() || 'Banjara Hills';
      const next = { ...callState, venue, mealCount, step: 'category' };
      setCallState(next);
      addMessage('agent', LANG_COPY[lang].askCategory);
    } else if (callState.step === 'category') {
      const category = lower.includes('non') ? 'non-vegetarian' : lower.includes('pack') ? 'packaged' : 'vegetarian';
      const next = { ...callState, category, step: 'prep_storage' };
      setCallState(next);
      addMessage('agent', LANG_COPY[lang].askPrepStorage);
    } else if (callState.step === 'prep_storage') {
      const next = { ...callState, prepTime: text, storage: text, step: 'window' };
      setCallState(next);
      addMessage('agent', LANG_COPY[lang].askWindow);
    } else if (callState.step === 'window') {
      const next = { ...callState, pickupWindow: text, step: 'consent' };
      setCallState(next);
      const { top } = await runMatchAndSave(next);
      if (!top) {
        addMessage('agent', LANG_COPY[lang].noPartner);
        await fetch('/api/requests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...next,
            status: 'Escalated',
            partnerName: 'Human Coordinator',
            notes: 'No eligible partner matched all 4 checks.'
          })
        });
        await loadData();
        setCallState((prev) => ({ ...prev, step: 'done' }));
      } else {
        setCallState((prev) => ({ ...prev, topPartner: top }));
        addMessage('agent', LANG_COPY[lang].askConsent(next.venue, next.mealCount, next.category, top.name));
      }
    } else if (callState.step === 'consent') {
      const agreed = /(yes|ok|sure|share|proceed|haan|ha|avunu|సరే|हाँ)/i.test(lower);
      if (!agreed) {
        addMessage('agent', 'Understood. I will not share your details without permission. Escalating to a human coordinator.');
        setCallState((prev) => ({ ...prev, step: 'done' }));
        return;
      }
      const partner = callState.topPartner;
      await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          venue: callState.venue,
          mealCount: callState.mealCount,
          category: callState.category,
          prepTime: callState.prepTime,
          storage: callState.storage,
          pickupWindow: callState.pickupWindow,
          organiserConsent: true,
          partnerId: partner.partnerId,
          partnerName: partner.name,
          status: 'Partner Asked',
          checks: partner.checks,
          notes: 'Organiser consented. Waiting for partner confirmation.'
        })
      });
      await loadData();
      addMessage('agent', LANG_COPY[lang].partnerAsked(partner.name));
      setCallState((prev) => ({ ...prev, organiserConsent: true, step: 'done' }));
    }
  };

  const updateRequestStatus = async (id, status, notes) => {
    await fetch(`/api/requests/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes })
    });
    await loadData();
  };

  const runScenario = async (type) => {
    resetCall(lang);
    if (type === 'ideal') {
      await handleUserMessage('80 meals at Banjara Hills');
    } else if (type === 'safety') {
      await handleUserMessage('The food smells slightly spoiled and was left uncovered.');
    } else if (type === 'nopartner') {
      await handleUserMessage('500 meals at Madhapur');
    }
  };

  const stats = {
    total: requests.length,
    collected: requests.filter((r) => r.status === 'Collected' || r.status === 'Accepted').length,
    pending: requests.filter((r) => r.status === 'Partner Asked' || r.status === 'Draft').length,
    escalated: requests.filter((r) => r.status === 'Escalated' || r.status === 'Declined').length
  };

  return (
    <div>
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">MB</div>
          <div>
            <h1>MealBridge AI</h1>
            <p className="subtitle">Multilingual Voice Agent (React + Express + MongoDB + Halloo Converse)</p>
          </div>
        </div>
        <div className="topbar-controls">
          <div className="status-pill">
            <span className={`dot ${health.status === 'ok' ? 'ok' : ''}`}></span>
            <span>{health.status === 'ok' ? `${health.database} Ready` : 'Connecting...'}</span>
          </div>
          <div className="lang-switch">
            {['en', 'hi', 'te'].map((l) => (
              <button key={l} className={`lang-btn ${lang === l ? 'active' : ''}`} onClick={() => handleLangChange(l)}>
                {l === 'en' ? 'English' : l === 'hi' ? 'हिंदी' : 'తెలుగు'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="trust-banner">
        <strong>Trust & Boundaries:</strong> MealBridge coordinates logistics only; it does not inspect or certify food as safe. Never asks for OTPs, Aadhaar, passwords, or bank/card details. A request is not a booking until both sides confirm.
      </div>

      <main className="workspace">
        <section className="card call-panel">
          <div className="card-header">
            <div>
              <h2>01 / Voice Call Simulator</h2>
              <span className="muted">Hyderabad Zone • Halloo Converse Compatible Flow</span>
            </div>
            <button className="btn btn-ghost" onClick={() => resetCall(lang)}>New Call</button>
          </div>

          <div className="scenario-bar">
            <span className="scenario-label">Quick Scenarios:</span>
            <button className="chip" onClick={() => runScenario('ideal')}>Ideal (80 Veg, Banjara Hills)</button>
            <button className="chip" onClick={() => runScenario('nopartner')}>No Partner (500 Meals)</button>
            <button className="chip" onClick={() => runScenario('safety')}>Safety Concern (Escalate)</button>
          </div>

          <div className="transcript">
            {transcript.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                <div className="msg-meta">{m.role === 'agent' ? 'MealBridge AI' : 'Organiser'} • {m.time}</div>
                <div>{m.text}</div>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>

          <form
            className="call-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              handleUserMessage(inputText);
            }}
          >
            <button type="button" className={`btn btn-mic ${isListening ? 'listening' : ''}`} onClick={startMic}>
              🎙️
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type or speak organiser response..."
            />
            <button type="submit" className="btn btn-primary">Send</button>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2>02 / Admin Dashboard & Request Logs</h2>
              <span className="muted">Two-Sided Confirmation Workflow: Draft → Partner Asked → Accepted → Collected</span>
            </div>
          </div>

          <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
            <div className="stat-box"><strong>{stats.total}</strong><span>Total Requests</span></div>
            <div className="stat-box"><strong>{stats.collected}</strong><span>Accepted / Collected</span></div>
            <div className="stat-box"><strong>{stats.pending}</strong><span>Partner Asked / Draft</span></div>
            <div className="stat-box"><strong>{stats.escalated}</strong><span>Escalated / Declined</span></div>
          </div>

          <h3>Request History & Partner Confirmation</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Venue & Meals</th>
                  <th>Partner</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.id}</strong></td>
                    <td>{r.venue} ({r.mealCount} {r.category})</td>
                    <td>{r.partnerName}</td>
                    <td><span className={`badge status-${r.status.toLowerCase().replace(/\s+/g, '-')}`}>{r.status}</span></td>
                    <td>
                      {r.status === 'Partner Asked' && (
                        <>
                          <button className="btn btn-sm" onClick={() => updateRequestStatus(r.id, 'Accepted', 'Partner confirmed pickup.')}>Partner Accept</button>{' '}
                          <button className="btn btn-sm btn-ghost" onClick={() => updateRequestStatus(r.id, 'Escalated', 'Partner declined; escalated to coordinator.')}>Decline</button>
                        </>
                      )}
                      {r.status === 'Accepted' && (
                        <button className="btn btn-sm" onClick={() => updateRequestStatus(r.id, 'Collected', 'Meals collected.')}>Mark Collected</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 style={{ marginTop: '20px' }}>Hyderabad Partner Directory (4-Check Matching)</h3>
          <div className="partner-list">
            {partners.map((p) => (
              <div key={p.partnerId} className="partner-card">
                <strong>{p.name}</strong> ({p.partnerId}) — Capacity: {p.availableCapacity}/{p.maxCapacity}
                <div className="muted">Areas: {p.serviceAreas.join(', ')} | Categories: {p.acceptedCategories.join(', ')}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
