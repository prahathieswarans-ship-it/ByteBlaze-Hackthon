---
name: uyirthuli
description: Build and extend UyirThuli, a blood bank platform consisting of a Telegram bot (for people who need blood to submit name, blood type, and location) and a web dashboard (for blood banks to view and accept nearby requests). Use this skill whenever the user mentions "UyirThuli" by name, or asks to build, modify, or discuss any part of this blood bank request/dashboard system — including the Telegram bot, the request-matching logic, the staff web dashboard, the color theme/design system, or the sample data model — even if they don't repeat the full project description.
---

# UyirThuli

UyirThuli ("uyir" = life, "thuli" = drop, in Tamil) is a blood bank request platform. This skill captures the project's architecture and design decisions so far, to keep future work consistent.

## System overview

1. A person who needs blood uses a **Telegram bot** to submit their name, blood type, and location.
2. The backend matches the request to the **nearest blood banks** and forwards the request to them.
3. Blood bank staff see incoming requests on a **web dashboard**, and can accept, decline, or mark them fulfilled.

## Current scope decisions

- **Backend**: Python (Flask or FastAPI).
- **Dashboard updates**: manual refresh — no real-time/websocket requirement.
- **Data**: sample/mock data for now (blood banks, requests, stock levels), structured so it can later be swapped for a real database and a real Telegram bot token without restructuring.

When picking up new work on this project, assume these decisions unless the user says otherwise. If the user asks to add real-time updates, a real database, or a live Telegram token, treat that as a scope change and confirm before rearchitecting.

## Design system

The visual direction is deliberately **not** generic AI-tool/"vibe-coded" — no gradients, no glassmorphism, no floating heavy-shadow cards, no default sidebar-plus-four-stat-cards template, no emoji-as-icons. It should read as a restrained, institutional, medical/civic product.

- Flat surfaces, hairline borders only, no drop shadows or blur.
- One distinctive heading font (serif or a distinctive sans) + a plain readable sans for body/data — avoid a generic system font everywhere.
- Simple outline icons, used sparingly (blood drop, pin, clock, phone) — never decorative.
- Data-dense screens (the request table) should look like a real operations tool.

### Color palette — "Clinical trust"
| Role | Hex | Use |
|---|---|---|
| Primary red | `#C1272D` | Urgency, primary actions, blood-type badges |
| Charcoal | `#22292F` | Headers, primary text, dark UI elements |
| Warm white | `#FAF7F2` | Page background (not pure white) |
| Slate blue | `#3E5C76` | Secondary actions, info states, links |
| Light red tint | `#F4D9D9` | Backgrounds for urgent/pending rows, subtle highlights |

Reserve full-saturation red for urgency and primary actions — don't wash whole backgrounds in it. Charcoal carries most text weight.

## Pages / screens

1. **Login** — staff login for a specific blood bank branch. Minimal form.
2. **Request queue (main dashboard)** — table of incoming requests (name, blood type badge, location/distance, time received, status), sortable/filterable by blood type, distance, status. Manual refresh button. Urgent/aging requests get the light red tint row background.
3. **Request detail** — full requester info, location, blood type, timestamp, primary action "Accept this request," secondary actions (contact requester, decline, mark fulfilled).
4. **Inventory / stock overview** — current stock per blood type (A+, A-, B+, B-, AB+, AB-, O+, O-) for the branch, shown as simple bars/levels, not a heavy chart library.
5. **History** — read-only log of past requests handled by the branch.

## Sample data model

Structure mock data as JSON so it's a clean swap to a real database later:

```json
// blood_banks.json
{ "id": "bb_001", "name": "...", "location": "...", "lat": 0.0, "lng": 0.0 }

// requests.json
{ "id": "req_001", "name": "...", "blood_type": "O+", "location": "...",
  "lat": 0.0, "lng": 0.0, "timestamp": "...", "status": "pending" }
// status: pending | accepted | fulfilled | expired

// stock.json (per blood bank)
{ "blood_bank_id": "bb_001", "A+": 12, "A-": 3, "B+": 8, "B-": 2,
  "AB+": 4, "AB-": 1, "O+": 20, "O-": 5 }
```

## Implementation notes

- Keep UI components modular (request table, request detail, stock panel, login) so Telegram bot integration and a real database can be dropped in later without restructuring.
- REST endpoints served by Flask/FastAPI; frontend can be plain HTML/CSS/JS or React — match whatever the user has already started with in the current project files, if any exist on disk.
- When building UI visuals or mockups for this project, apply the palette and design direction above rather than defaulting to generic dashboard styling.