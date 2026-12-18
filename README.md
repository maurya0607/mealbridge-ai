# MealBridge AI

> **A phone line that turns surplus meals into a confirmed collection — not just another donation lead.**  
> *Akashwani Calling / Idea Brief*

MealBridge AI is a multilingual voice agent (Telugu, Hindi, and English) for event organisers that finds an eligible local food-relief partner, checks the partner’s stated capacity and collection window, and coordinates a two-sided pickup confirmation before the request is marked as arranged.

---

## The Problem
At the close of a wedding or community event, caterers and venue managers are juggling staff, venue clearance, and transport. Calling multiple charities and repeating the same details often leads to missed connections—leaving packed meals without a recipient.

## Why Voice?
In a kitchen or loading area with hands occupied and little time to type, a phone call lets organisers naturally describe the food and collection window in **Telugu, Hindi, or English**. The agent asks only the next useful question and reads back the request before submitting it.

---

## How It Works
Instead of acting as a simple donation hotline, MealBridge AI ranks possible partners using four recorded checks:
1. **Service-area fit**
2. **Accepted food category**
3. **Available capacity**
4. **Pickup-window fit**

### Request Lifecycle
`Draft` → `Partner asked` → `Accepted` → `Collected`

If a partner declines or the pickup window expires, the agent reopens the search or routes the case to a human coordinator. A request is **never** marked as a booking until both sides confirm.

---

## Edge Cases & Escalation
- **Unclear food details:** Asks focused follow-ups; does not infer missing facts.
- **No partner accepts in time:** Keeps the request pending, offers a human coordinator, and never promises collection.
- **Safety concern or conflicting information:** Stops automated matching and escalates immediately. *(The agent does not inspect or certify food as safe.)*

---

## Trust & Boundaries
- Coordinates logistics only; does not determine whether food is safe to eat.
- Shares only necessary collection details with a proposed partner after getting the organiser’s permission.
- Clearly distinguishes between a **pending request** and a **confirmed pickup**.
- Never asks for OTPs, Aadhaar, passwords, or bank/card details.

---

## Prototype Scope
- **Location:** One Hyderabad zone (e.g., Banjara Hills)
- **Data:** Fictional partner directory, service areas, opening hours, food categories, capacity, pickup slots, and request logs
- **Languages:** Telugu, Hindi, and English call flow
- **Target Metric:** 70% share of eligible requests receiving partner-confirmed pickup across a controlled set of mock calls without manual coordinator intervention
