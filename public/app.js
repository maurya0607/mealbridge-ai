const I18N = {
  en: {
    greeting: 'MealBridge here. Are you arranging collection for surplus food?',
    askMissing: (missing) => `To check eligible partners, please share: ${missing.join(', ')}.`,
    askStorage: 'When were they packed, and how have they been kept since then?',
    readBack: (s, partner) =>
      `A registered partner (${partner.name}) meets all 4 checks. Summary: ${s.mealCount} ${s.category} meals at ${s.venue}, ${s.storage}. Collection is NOT confirmed yet. Shall I send the details for acceptance?`,
    submitted: (id) =>
      `Request ${id} is submitted (Status: Partner asked). I’ll mark it arranged only after the partner confirms the pickup.`,
    noPartner:
      'No registered partner matches or accepted in time. Keeping request pending and offering a human coordinator. Collection is not promised.',
    safetyStop:
      'Safety concern or conflicting information detected. Automated matching stopped and escalated to a human coordinator. Note: MealBridge does not inspect or certify food as safe.',
    confirmed: (id) =>
      `Partner confirmed pickup for ${id}! Status is now Accepted. Both sides have confirmed.`,
    collected: (id) => `Request ${id} marked as Collected. Thank you for rescuing surplus meals!`
  },
  hi: {
    greeting: 'मीलब्रिज (MealBridge) बोल रहा है। क्या आप बचे हुए खाने के कलेक्शन की व्यवस्था कर रहे हैं?',
    askMissing: (missing) => `सही पार्टनर खोजने के लिए कृपया बताएं: ${missing.join(', ')}।`,
    askStorage: 'खाना कब पैक किया गया था, और तब से इसे कैसे रखा गया है?',
    readBack: (s, partner) =>
      `पार्टनर (${partner.name}) सभी 4 जांचों पर खरा उतरता है। विवरण: ${s.venue} में ${s.mealCount} ${s.category} मील्स, ${s.storage}। अभी कलेक्शन कन्फर्म नहीं हुआ है। क्या मैं स्वीकृति के लिए विवरण भेजूं?`,
    submitted: (id) =>
      `अनुरोध ${id} भेज दिया गया है (स्थिति: Partner asked)। पार्टनर की पुष्टि के बाद ही इसे पक्का माना जाएगा।`,
    noPartner:
      'कोई भी पार्टनर समय पर उपलब्ध नहीं है। अनुरोध पेंडिंग रखा गया है और मानव समन्वयक (Human Coordinator) को जोड़ा जा रहा है।',
    safetyStop:
      'सुरक्षा चिंता या विरोधाभासी जानकारी मिली है। ऑटोमैटिक मैचिंग रोक दी गई है और केस को एस्केलेट किया गया है।',
    confirmed: (id) => `पार्टनर ने ${id} के लिए पिकअप कन्फर्म कर दिया है! स्थिति अब Accepted है।`,
    collected: (id) => `अनुरोध ${id} को Collected चिह्नित किया गया। धन्यवाद!`
  },
  te: {
    greeting: 'మీల్‌బ్రిడ్జ్ (MealBridge) మాట్లాడుతోంది. మిగిలిపోయిన ఆహారం సేకరణ కోసం మీరు ఏర్పాట్లు చేస్తున్నారా?',
    askMissing: (missing) => `సరైన భాగస్వామిని కనుగొనడానికి దయచేసి చెప్పండి: ${missing.join(', ')}.`,
    askStorage: 'ఆహారం ఎప్పుడు ప్యాక్ చేశారు, అప్పటి నుండి ఎలా భద్రపరిచారు?',
    readBack: (s, partner) =>
      `నమోదిత భాగస్వామి (${partner.name}) 4 తనిఖీలకు సరిపోతున్నారు. వివరాలు: ${s.venue} వద్ద ${s.mealCount} ${s.category} భోజనాలు. ఇంకా సేకరణ నిర్ధారించబడలేదు. అంగీకారం కోసం వివరాలు పంపమంటారా?`,
    submitted: (id) =>
      `అభ్యర్థన ${id} పంపబడింది (స్థితి: Partner asked). భాగస్వామి నిర్ధారించిన తర్వాతే బుకింగ్ ఖరారు అవుతుంది.`,
    noPartner:
      'సమయానికి ఏ భాగస్వామి అంగీకరించలేదు. అభ్యర్థన పెండింగ్‌లో ఉంచబడింది మరియు మానవ సమన్వయకర్తకు (Human Coordinator) పంపబడింది.',
    safetyStop:
      'భద్రతా సమస్య గుర్తించబడింది. ఆటోమేటెడ్ మ్యాచింగ్ నిలిపివేయబడింది మరియు మానవ సమన్వయకర్తకు బదిలీ చేయబడింది.',
    confirmed: (id) => `${id} కోసం భాగస్వామి పికప్ నిర్ధారించారు! స్థితి ఇప్పుడు Accepted.`,
    collected: (id) => `అభ్యర్థన ${id} Collected గా గుర్తించబడింది. ధన్యవాదాలు!`
  }
};

let currentLang = 'en';
let callState = {
  venue: '',
  mealCount: 0,
  category: '',
  storage: '',
  pickupWindow: 'Immediate',
  matchedPartner: null,
  activeRequestId: null,
  stage: 'Draft'
};

const transcriptEl = document.getElementById('transcript');
const actionBarEl = document.getElementById('actionBar');
const callForm = document.getElementById('callForm');
const userInput = document.getElementById('userInput');
const micBtn = document.getElementById('micBtn');

// Initialize
async function init() {
  try {
    const res = await fetch('/api/health');
    const data = await res.json();
    const statusEl = document.getElementById('apiStatus');
    statusEl.innerHTML = `<span class="dot"></span><span>Engine Ready ${data.deepgramConfigured ? '• Voice Key Loaded' : ''}</span>`;
  } catch {
    document.getElementById('apiStatus').innerHTML = `<span class="dot" style="background:#b91c1c"></span><span>Offline</span>`;
  }
  await loadDirectory();
  await loadRequests();
  resetCall();
}

function addMsg(role, text) {
  const div = document.createElement('div');
  div.className = `msg msg-${role}`;
  const label = role === 'agent' ? 'AGENT' : role === 'user' ? 'ORGANISER' : 'SYSTEM';
  div.innerHTML = `<span class="msg-role">${label}</span>${text}`;
  transcriptEl.appendChild(div);
  transcriptEl.scrollTop = transcriptEl.scrollHeight;
  if (role === 'agent' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = currentLang === 'hi' ? 'hi-IN' : currentLang === 'te' ? 'te-IN' : 'en-IN';
    window.speechSynthesis.speak(utter);
  }
}

function updateSummaryUI() {
  document.getElementById('sumVenue').textContent = callState.venue || '—';
  document.getElementById('sumMeals').textContent = callState.mealCount ? `${callState.mealCount} meals` : '—';
  document.getElementById('sumCategory').textContent = callState.category || '—';
  document.getElementById('sumStorage').textContent = callState.storage || '—';

  const badge = document.getElementById('requestStageBadge');
  badge.textContent = callState.stage;
  badge.className = 'stage-badge';
  if (callState.stage === 'Draft') badge.classList.add('stage-draft');
  else if (callState.stage === 'Partner asked') badge.classList.add('stage-asked');
  else if (callState.stage === 'Accepted') badge.classList.add('stage-accepted');
  else if (callState.stage === 'Collected') badge.classList.add('stage-collected');
  else badge.classList.add('stage-escalated');
}

function resetCall() {
  callState = {
    venue: '',
    mealCount: 0,
    category: '',
    storage: '',
    pickupWindow: 'Immediate',
    matchedPartner: null,
    activeRequestId: null,
    stage: 'Draft'
  };
  transcriptEl.innerHTML = '';
  actionBarEl.classList.add('hidden');
  actionBarEl.innerHTML = '';
  document.getElementById('partnerMatches').innerHTML =
    '<p class="empty-state">Start a call or pick a scenario to evaluate Hyderabad food-relief partners.</p>';
  updateSummaryUI();
  addMsg('agent', I18N[currentLang].greeting);
}

function extractDetails(text) {
  const lower = text.toLowerCase();

  // Safety / sensitive boundary check
  const safetyWords = ['spoiled', 'smell', 'stale', 'rotten', 'yesterday', 'uncovered', 'sick', 'otp', 'aadhaar', 'password', 'bank'];
  if (safetyWords.some((w) => lower.includes(w))) {
    return { safetyTriggered: true };
  }

  const countMatch = text.match(/(\d+)\s*(packed|veg|vegetarian|non-veg|meals|plates|boxes)?/i);
  if (countMatch && Number(countMatch[1]) > 0) {
    callState.mealCount = Number(countMatch[1]);
  }

  if (lower.includes('non-veg') || lower.includes('non veg') || lower.includes('chicken') || lower.includes('mutton')) {
    callState.category = 'non-vegetarian';
  } else if (lower.includes('veg') || lower.includes('vegetarian')) {
    callState.category = 'vegetarian';
  } else if (lower.includes('packaged')) {
    callState.category = 'packaged';
  }

  const zones = ['Banjara Hills', 'Jubilee Hills', 'Madhapur', 'Somajiguda', 'Kondapur', 'Gachibowli', 'Secunderabad', 'Kukatpally', 'Ameerpet', 'Begumpet', 'Charminar', 'LB Nagar', 'Hitech City', 'Miyapur'];
  let matchedZone = '';
  for (const z of zones) {
    if (lower.includes(z.toLowerCase())) {
      matchedZone = z;
      break;
    }
  }
  if (!matchedZone) {
    const areaMatch = text.match(/(?:in|at|from|near|venue(?:\s+is)?)\s+([A-Za-z][A-Za-z\s]{2,28}?)(?=[.,;!?]|$|\s+(?:and|with|about|around|meals|veg|non))/i);
    if (areaMatch && areaMatch[1]) {
      matchedZone = areaMatch[1].trim();
    }
  }
  if (matchedZone) {
    callState.venue = matchedZone;
  }

  if (lower.includes('covered') || lower.includes('packed') || lower.includes('ago') || lower.includes('fridge') || lower.includes('warm')) {
    callState.storage = text;
  }

  return { safetyTriggered: false };
}

async function processUserTurn(text) {
  addMsg('user', text);
  const { safetyTriggered } = extractDetails(text);
  updateSummaryUI();

  if (safetyTriggered) {
    callState.stage = 'Escalated';
    updateSummaryUI();
    addMsg('agent', I18N[currentLang].safetyStop);
    await createRequestRecord('Escalated', 'Safety concern or boundary trigger — escalated to human.');
    return;
  }

  const missing = [];
  if (!callState.mealCount) missing.push('meal count');
  if (!callState.category) missing.push('food category (veg/non-veg)');
  if (!callState.venue) missing.push('venue area in Hyderabad');

  if (missing.length > 0) {
    addMsg('agent', I18N[currentLang].askMissing(missing));
    return;
  }

  if (!callState.storage) {
    addMsg('agent', I18N[currentLang].askStorage);
    return;
  }

  // Run 4-check partner matching
  const res = await fetch('/api/match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(callState)
  });
  const { matches } = await res.json();
  renderMatches(matches);

  const eligible = matches.find((m) => m.eligible);
  if (!eligible) {
    callState.stage = 'Pending (Human)';
    updateSummaryUI();
    addMsg('agent', I18N[currentLang].noPartner);
    await createRequestRecord('Pending (Human)', 'No eligible partner matched all 4 checks.');
    return;
  }

  callState.matchedPartner = eligible.partner;
  addMsg('agent', I18N[currentLang].readBack(callState, eligible.partner));
  showPermissionActions();
}

function renderMatches(matches) {
  const container = document.getElementById('partnerMatches');
  container.innerHTML = matches
    .map(
      (m) => `
    <div class="partner-card ${m.eligible ? 'eligible' : ''}">
      <div class="partner-top">
        <strong>${m.partner.name}</strong>
        <span class="muted">${m.score}/4 Checks</span>
      </div>
      <div class="checks-row">
        <span class="check-pill ${m.checks.serviceAreaFit ? 'ok' : ''}">Area</span>
        <span class="check-pill ${m.checks.foodCategoryFit ? 'ok' : ''}">Category</span>
        <span class="check-pill ${m.checks.capacityFit ? 'ok' : ''}">Capacity (${m.partner.availableCapacity})</span>
        <span class="check-pill ${m.checks.pickupWindowFit ? 'ok' : ''}">Window</span>
      </div>
    </div>
  `
    )
    .join('');
}

function showPermissionActions() {
  actionBarEl.classList.remove('hidden');
  actionBarEl.innerHTML = `
    <button class="btn btn-primary" onclick="submitToPartner()">Yes, send to partner</button>
    <button class="btn btn-ghost" onclick="resetCall()">Cancel</button>
  `;
}

async function submitToPartner() {
  callState.stage = 'Partner asked';
  updateSummaryUI();
  const req = await createRequestRecord('Partner asked', 'Organiser approved sending details.');
  callState.activeRequestId = req.id;
  addMsg('agent', I18N[currentLang].submitted(req.id));

  actionBarEl.innerHTML = `
    <span class="muted" style="align-self:center;">Simulate Partner Response:</span>
    <button class="btn btn-success" onclick="partnerRespond(true)">Partner Confirms Pickup</button>
    <button class="btn btn-danger" onclick="partnerRespond(false)">Partner Declines / Timeout</button>
  `;
}

async function partnerRespond(accepted) {
  if (!callState.activeRequestId) return;
  if (accepted) {
    callState.stage = 'Accepted';
    updateSummaryUI();
    await fetch(`/api/requests/${callState.activeRequestId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Accepted', notes: 'Two-sided confirmation complete.' })
    });
    addMsg('agent', I18N[currentLang].confirmed(callState.activeRequestId));
    actionBarEl.innerHTML = `
      <button class="btn btn-primary" onclick="markCollected()">Mark as Collected</button>
    `;
  } else {
    callState.stage = 'Pending (Human)';
    updateSummaryUI();
    await fetch(`/api/requests/${callState.activeRequestId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Pending (Human)', notes: 'Partner declined or timed out.' })
    });
    addMsg('agent', I18N[currentLang].noPartner);
    actionBarEl.classList.add('hidden');
  }
  await loadRequests();
}

async function markCollected() {
  callState.stage = 'Collected';
  updateSummaryUI();
  await fetch(`/api/requests/${callState.activeRequestId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Collected' })
  });
  addMsg('agent', I18N[currentLang].collected(callState.activeRequestId));
  actionBarEl.classList.add('hidden');
  await loadRequests();
}

async function createRequestRecord(status, notes) {
  const res = await fetch('/api/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...callState,
      partnerId: callState.matchedPartner?.id || null,
      partnerName: callState.matchedPartner?.name || 'Human Coordinator',
      status,
      notes
    })
  });
  const data = await res.json();
  await loadRequests();
  return data.request;
}

async function loadDirectory() {
  const res = await fetch('/api/partners');
  const { partners } = await res.json();
  document.getElementById('directoryList').innerHTML = partners
    .map(
      (p) => `
    <div class="partner-card">
      <div class="partner-top"><strong>${p.name}</strong><span class="muted">${p.openingHours}</span></div>
      <div class="muted">Areas: ${p.serviceAreas.join(', ')} • Cap: ${p.availableCapacity}</div>
      <div class="muted">Rule: ${p.acceptanceRule}</div>
    </div>
  `
    )
    .join('');
}

async function loadRequests() {
  const res = await fetch('/api/requests');
  const { requests } = await res.json();
  document.getElementById('requestLogList').innerHTML = requests
    .map(
      (r) => `
    <div class="partner-card">
      <div class="partner-top"><strong>${r.id} — ${r.venue}</strong><span class="stage-badge stage-draft">${r.status}</span></div>
      <div class="muted">${r.mealCount} ${r.category} meals • Partner: ${r.partnerName}</div>
    </div>
  `
    )
    .join('');
}

// Event Listeners
callForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = userInput.value.trim();
  if (!val) return;
  userInput.value = '';
  processUserTurn(val);
});

document.getElementById('resetCallBtn').addEventListener('click', resetCall);

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentLang = btn.dataset.lang;
    resetCall();
  });
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab === 'logs' ? 'tabLogs' : 'tabDirectory').classList.add('active');
  });
});

document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', async () => {
    resetCall();
    const s = chip.dataset.scenario;
    if (s === 'ideal') {
      await processUserTurn('Yes. About 80 packed vegetarian meals remain after our event.');
      await processUserTurn('Thirty minutes ago; covered and kept aside. Pickup is from our venue in Banjara Hills.');
    } else if (s === 'unclear') {
      await processUserTurn('We have some food left over after a wedding.');
    } else if (s === 'nopartner') {
      await processUserTurn('400 non-vegetarian meals in Secunderabad, packed 20 mins ago and covered.');
    } else if (s === 'safety') {
      await processUserTurn('50 meals in Banjara Hills, kept uncovered since yesterday with a slight smell.');
    }
  });
});

// Browser Voice Input (Web Speech API)
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRec();
  recognition.continuous = false;
  micBtn.addEventListener('click', () => {
    recognition.lang = currentLang === 'hi' ? 'hi-IN' : currentLang === 'te' ? 'te-IN' : 'en-IN';
    micBtn.classList.add('listening');
    recognition.start();
  });
  recognition.onresult = (e) => {
    micBtn.classList.remove('listening');
    const text = e.results[0][0].transcript;
    processUserTurn(text);
  };
  recognition.onerror = () => micBtn.classList.remove('listening');
} else {
  micBtn.style.display = 'none';
}

init();
