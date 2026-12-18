require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const Partner = require('./models/Partner');
const FoodRequest = require('./models/FoodRequest');
const { evaluatePartners } = require('./services/matchingEngine');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mealbridge';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Fictional Hyderabad Partner Directory (Seed Data)
const SEED_PARTNERS = [
  {
    partnerId: 'P-01',
    name: 'Annapurna Seva Trust',
    serviceAreas: ['Banjara Hills', 'Jubilee Hills', 'Somajiguda'],
    openingHours: '08:00 - 23:30',
    acceptedCategories: ['vegetarian', 'packaged'],
    maxCapacity: 150,
    availableCapacity: 120,
    pickupSlots: ['Immediate (30-45 mins)', 'Evening (19:00 - 23:00)'],
    contactRoute: 'WhatsApp +91-98490-XXXXX (Dispatch Desk)',
    acceptanceRule: 'Requires covered/packed vegetarian meals prepared within 4 hours.'
  },
  {
    partnerId: 'P-02',
    name: 'Hyderabad Food Rescue Collective',
    serviceAreas: ['All Hyderabad Zones', 'Banjara Hills', 'Madhapur', 'Kondapur', 'Gachibowli', 'Kukatpally', 'Ameerpet'],
    openingHours: '09:00 - 23:59',
    acceptedCategories: ['vegetarian', 'non-vegetarian', 'packaged'],
    maxCapacity: 250,
    availableCapacity: 200,
    pickupSlots: ['Immediate (30-45 mins)', 'Late Night (21:00 - 23:45)'],
    contactRoute: 'Voice Hotline +91-90001-XXXXX',
    acceptanceRule: 'Accepts veg & non-veg across all Hyderabad zones if stored safely and packed in food-grade containers.'
  },
  {
    partnerId: 'P-03',
    name: 'Deccan Care Shelter',
    serviceAreas: ['Secunderabad', 'Begumpet', 'Somajiguda'],
    openingHours: '07:00 - 21:00',
    acceptedCategories: ['vegetarian'],
    maxCapacity: 80,
    availableCapacity: 60,
    pickupSlots: ['Daytime (12:00 - 20:30)'],
    contactRoute: 'Coordinator Call +91-98480-XXXXX',
    acceptanceRule: 'Vegetarian only; no pickups after 21:00.'
  },
  {
    partnerId: 'P-04',
    name: 'Nizamia Community Kitchen',
    serviceAreas: ['Charminar', 'Mehdipatnam', 'Banjara Hills'],
    openingHours: '10:00 - 22:30',
    acceptedCategories: ['vegetarian', 'non-vegetarian'],
    maxCapacity: 100,
    availableCapacity: 40,
    pickupSlots: ['Evening (18:00 - 22:00)'],
    contactRoute: 'SMS +91-99890-XXXXX',
    acceptanceRule: 'Max 40 meals remaining capacity tonight.'
  }
];

let useMongo = false;
let requestCounter = 204;
const memoryRequests = [
  {
    id: 'MB203',
    requestId: 'MB203',
    timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
    venue: 'Jubilee Hills Convention Hall',
    mealCount: 110,
    category: 'vegetarian',
    prepTime: '45 mins ago',
    storage: 'Covered in insulated cambros',
    pickupWindow: 'Immediate (30-45 mins)',
    organiserConsent: true,
    partnerId: 'P-01',
    partnerName: 'Annapurna Seva Trust',
    status: 'Collected',
    checks: { serviceAreaFit: true, foodCategoryFit: true, capacityFit: true, pickupWindowFit: true },
    notes: 'Confirmed by both organiser and partner.'
  }
];

mongoose
  .connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 })
  .then(async () => {
    useMongo = true;
    console.log('Connected to MongoDB');
    const count = await Partner.countDocuments();
    if (count === 0) await Partner.insertMany(SEED_PARTNERS);
  })
  .catch(() => {
    console.log('MongoDB not running locally — using in-memory store for hackathon demo.');
  });

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'MealBridge AI (Express + React)',
    database: useMongo ? 'MongoDB' : 'In-Memory Fallback',
    deepgramConfigured: Boolean(process.env.DEEPGRAM_API_KEY)
  });
});

app.get('/api/partners', async (req, res) => {
  const partners = useMongo ? await Partner.find().lean() : SEED_PARTNERS;
  res.json({ partners });
});

app.post('/api/match', async (req, res) => {
  const partners = useMongo ? await Partner.find().lean() : SEED_PARTNERS;
  const matches = evaluatePartners(partners, req.body || {});
  res.json({ matches });
});

app.get('/api/requests', async (req, res) => {
  if (useMongo) {
    const docs = await FoodRequest.find().sort({ createdAt: -1 }).lean();
    return res.json({ requests: docs.map((d) => ({ ...d, id: d.requestId })) });
  }
  res.json({ requests: memoryRequests });
});

app.post('/api/requests', async (req, res) => {
  const data = req.body || {};
  const id = `MB${Date.now().toString().slice(-5)}`;
  const payload = {
    id,
    requestId: id,
    timestamp: new Date().toISOString(),
    venue: data.venue || 'Unknown Venue',
    mealCount: Number(data.mealCount) || 0,
    category: data.category || 'vegetarian',
    prepTime: data.prepTime || 'Not specified',
    storage: data.storage || 'Not specified',
    pickupWindow: data.pickupWindow || 'Immediate',
    organiserConsent: Boolean(data.organiserConsent),
    partnerId: data.partnerId || null,
    partnerName: data.partnerName || 'Pending Assignment',
    status: data.status || 'Draft',
    checks: data.checks || {},
    notes: data.notes || ''
  };

  if (useMongo) {
    await FoodRequest.create(payload);
  } else {
    memoryRequests.unshift(payload);
  }
  res.status(201).json({ request: payload });
});

app.patch('/api/requests/:id', async (req, res) => {
  const { id } = req.params;
  const updates = req.body || {};

  if (useMongo) {
    const doc = await FoodRequest.findOneAndUpdate({ requestId: id }, updates, { new: true }).lean();
    if (!doc) return res.status(404).json({ error: 'Request not found' });
    return res.json({ request: { ...doc, id: doc.requestId } });
  }

  const idx = memoryRequests.findIndex((r) => r.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Request not found' });
  memoryRequests[idx] = { ...memoryRequests[idx], ...updates };
  res.json({ request: memoryRequests[idx] });
});

// Halloo Converse Dynamic Webhook Tool: Live 4-check partner matching during a call
app.post('/api/halloo/tool/match', async (req, res) => {
  const { venue, mealCount, category, pickupWindow } = req.body || {};
  const partners = useMongo ? await Partner.find().lean() : SEED_PARTNERS;
  const matches = evaluatePartners(partners, { venue, mealCount, category, pickupWindow });
  const eligible = matches.filter((m) => m.eligible);
  res.json({
    eligibleCount: eligible.length,
    topMatch: eligible[0] || null,
    matches,
    safetyNotice: 'MealBridge coordinates logistics only and does not certify food safety. Organiser consent is required before sharing details.'
  });
});

// Halloo Converse Result Webhook: Post-call transcript & outcome logging
app.post('/api/halloo/webhook', async (req, res) => {
  const { event, call_id, agent_id, outcome, summary, transcript, contact } = req.body || {};
  const id = `MB${Date.now().toString().slice(-5)}`;
  const payload = {
    id,
    requestId: id,
    timestamp: new Date().toISOString(),
    venue: contact?.venue || 'Voice Call Venue (Halloo Converse)',
    mealCount: Number(contact?.mealCount) || 0,
    category: contact?.category || 'vegetarian',
    prepTime: contact?.prepTime || 'Reported on call',
    storage: contact?.storage || 'Reported on call',
    pickupWindow: contact?.pickupWindow || 'Immediate',
    organiserConsent: Boolean(contact?.organiserConsent),
    partnerId: null,
    partnerName: 'Pending Assignment',
    status: 'Draft',
    checks: {},
    notes: `[Halloo ${event || 'call.completed'}] Call ID: ${call_id || 'N/A'} | Agent: ${agent_id || 'N/A'} | Outcome: ${outcome || 'Logged'} | Summary: ${summary || 'N/A'} | Turns: ${Array.isArray(transcript) ? transcript.length : 0}`
  };

  if (useMongo) {
    await FoodRequest.create(payload);
  } else {
    memoryRequests.unshift(payload);
  }
  res.status(200).json({ received: true, requestId: id, status: payload.status });
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`MealBridge AI Express server running at http://localhost:${PORT}`);
});
