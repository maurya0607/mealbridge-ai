# MealBridge AI

> **A phone line that turns surplus meals into a confirmed collection — not just another donation lead.**  
> *Akashwani Calling / Hackathon Prototype*

MealBridge AI is a multilingual AI voice agent (**Telugu, Hindi, and English**) for event organisers that finds an eligible local food-relief partner in Hyderabad, checks the partner’s stated capacity and collection window, and coordinates a **two-sided pickup confirmation** before the request is marked as arranged.

---

## Tech Stack
- **Frontend:** React.js (Voice Call Simulator, Admin Dashboard, Partner Directory, Request Logs)
- **Backend:** Node.js + Express.js
- **Database:** MongoDB (Mongoose) with automatic in-memory fallback for local demos
- **Voice AI Integration:** Halloo Converse (Dynamic Webhook Tool + Post-Call Result Webhook)

---

## How It Works
Instead of acting as a simple donation hotline, MealBridge AI ranks possible partners using **four recorded checks**:
1. **Service-area fit**
2. **Accepted food category** (vegetarian, non-vegetarian, packaged)
3. **Available capacity**
4. **Pickup-window fit**

### Request Lifecycle
`Draft` → `Partner Asked` → `Accepted` → `Collected`

If a partner declines or the pickup window expires, the agent reopens the search or escalates the case to a human coordinator. A request is **never** marked as arranged until both sides confirm.

---

## Trust & Safety Boundaries
- Coordinates logistics only; **never** claims food is safe to eat or certifies food quality.
- Asks the organiser for explicit permission before sharing request details with a partner.
- Escalates safety concerns, spoiled/conflicting details, or no-partner cases to a human coordinator.
- **Never** requests OTPs, Aadhaar, passwords, or banking/card details.

---

## Quick Start

```bash
cd mealbridge-ai
npm install
npm start
```

Open `http://localhost:3000` in your browser.

---

## API Endpoints
- `GET /api/health` — Server & database status
- `GET /api/partners` — Hyderabad partner directory
- `POST /api/match` — Run 4-check partner matching
- `GET /api/requests` — List all food requests
- `POST /api/requests` — Create a new food request
- `PATCH /api/requests/:id` — Update request status (`Accepted`, `Collected`, `Escalated`)
- `POST /api/halloo/tool/match` — Halloo Converse live dynamic webhook tool
- `POST /api/halloo/webhook` — Halloo Converse post-call `call.completed` webhook
