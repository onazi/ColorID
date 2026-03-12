# Chromapage — Technical Requirements Document

## Overview
This document defines the technical requirements for Chromapage MVP using **Option B**: a split architecture with **Next.js** for the product UI, **Vercel** for frontend hosting, a **Playwright-based extraction service** hosted on **Railway**, and **Supabase** as the backend foundation for future persistence and product growth.

The MVP goal is still narrow:

> Paste a URL → render the page → extract colours → normalize them → return a usable palette.

This stack is intentionally more capable than the simplest version. It gives us a clean path to add saved scans, user accounts, usage history, and extension support later, while keeping the MVP focused.

---

## Technical Goals

### Primary goals
- Ship a working MVP in a few days
- Keep the system simple enough to build with AI coding tools
- Support extraction from real rendered pages, not just static HTML
- Keep hosting under $20/month at MVP stage
- Leave room for future product expansion

### Non-goals for MVP
- No payments
- No file uploads
- No multi-page crawling
- No gradient detection
- No typography extraction
- No design token generation
- No browser extension yet
- No complex background job system

---

## Architecture

## High-level system
The product is split into 3 parts:

### 1. Frontend app
**Technology:** Next.js  
**Hosted on:** Vercel

Responsible for:
- landing page
- URL input
- loading/error states
- results page
- copy/download interactions
- calling backend APIs

### 2. Extraction service
**Technology:** Node.js service with Playwright  
**Hosted on:** Railway

Responsible for:
- opening the target URL in a real browser
- waiting for page render
- reading styles from the DOM
- extracting colour values
- normalizing and counting colours
- returning structured palette results

### 3. Backend foundation
**Technology:** Supabase

Used in MVP for:
- optional persistence of scan results
- future-ready backend foundation
- lightweight analytics/logging if needed later

Not required for core extraction logic.

---

## Why this architecture
This project’s hardest technical problem is page rendering and colour extraction. Running that inside a dedicated service is safer than mixing it directly into the frontend hosting layer.

This split gives us:
- a clean frontend deployment
- a dedicated place for browser automation
- room to add auth/history later without rebuilding the app

---

## Core Technical Requirements

## 1. Frontend

### Requirements
- Single-page web app with a clean utility-style UI
- Input field for URL submission
- Submit button to start scan
- Results state that shows:
  - scanned URL
  - colour swatches
  - hex values
  - usage counts
- Copy-to-clipboard interaction on each swatch
- Download palette as JSON or CSV
- Loading state while scan is running
- Error state for:
  - invalid URL
  - scan failure
  - blocked page
  - timeout
  - no colours found

### Frontend behavior
- User submits URL
- Frontend sends request to extraction service
- Frontend waits for response
- Frontend renders palette response
- User can copy or download results

### Constraints
- UI should be lightweight
- No auth required for MVP
- No dashboard required for MVP
- No saved history UI required for MVP

---

## 2. Extraction Service

### Responsibilities
The extraction service is the core engine of the product.

It must:
- accept a URL
- launch a headless browser
- visit the page
- wait for the page to render
- inspect visible DOM elements and styles
- collect colour values from relevant properties
- normalize all colours into a standard format
- deduplicate identical colours
- count usage frequency
- return the final palette payload

### Colour sources to inspect
For MVP, inspect only standard colour properties that are most useful and realistic:

- color
- background-color
- border-color
- outline-color
- fill
- stroke

Do not include gradients for MVP.

### Extraction scope
MVP should scan a **single page only**.

### Output format
Return structured JSON like:

```json
{
  "url": "https://example.com",
  "colors": [
    {
      "hex": "#FFFFFF",
      "count": 42
    },
    {
      "hex": "#1A73E8",
      "count": 26
    }
  ],
  "totalColors": 2
}
```

### Browser behavior
- Use headless browser mode
- Wait until page is reasonably loaded before extraction
- Set a timeout so scans do not hang forever
- Fail gracefully if page cannot be loaded

### Constraints
- No multi-page crawling
- No screenshots
- No hidden feature detection beyond colour extraction
- No pseudo-element support unless easy and stable
- No JS-heavy retry logic unless needed for baseline reliability

---

## 3. Colour Normalization Logic

### Requirements
The system must normalize multiple colour formats into a single output format.

Supported input examples:
- #fff
- #ffffff
- rgb(255,255,255)
- rgba(255,255,255,1)

### Output standard
All final colours should be returned as 6-digit uppercase HEX values.

Example:
- `#fff` → `#FFFFFF`
- `rgb(255,255,255)` → `#FFFFFF`

### Rules
- Deduplicate visually identical colours
- Ignore fully transparent values
- Ignore invalid values
- Count repeated occurrences

### Nice-to-have
- Optionally filter near-duplicate colours later
- Optionally exclude very rare colours later

Not required for MVP.

---

## 4. API Requirements

## Frontend → Extraction service

### Endpoint
`POST /extract`

### Request body
```json
{
  "url": "https://example.com"
}
```

### Success response
```json
{
  "url": "https://example.com",
  "colors": [
    {
      "hex": "#FFFFFF",
      "count": 42
    },
    {
      "hex": "#1A73E8",
      "count": 26
    }
  ],
  "totalColors": 2
}
```

### Error response
```json
{
  "error": "Failed to extract colors from the provided URL"
}
```

### Validation
The API must:
- reject empty input
- reject malformed URLs
- reject unsupported protocols
- return clear error messages

---

## 5. Supabase Requirements

Supabase is included as the backend foundation, but MVP should use it lightly.

### MVP usage
At minimum, Supabase can be used for one of these:
- storing scan records
- logging extraction attempts
- keeping a simple table of scan results for future use

### Recommended table for MVP
`scans`
- id
- url
- status
- result_json
- created_at

### Important note
The product must still work even if scan persistence is minimal. Supabase is not the core dependency for first value. The extraction service is.

---

## Pages / Technical Scope

## 1. Home page
### Responsibilities
- Render title, description, and URL input
- Validate URL format on the client before submission
- Trigger extraction request
- Show loading state

## 2. Results page or results state
### Responsibilities
- Render palette grid
- Display swatch, hex, count
- Enable copy action
- Enable download action
- Show error states when needed

No additional pages are required for MVP.

---

## Data Model

## Scan result
```ts
type ScanResult = {
  url: string
  colors: {
    hex: string
    count: number
  }[]
  totalColors: number
}
```

## Optional persisted scan
```ts
type PersistedScan = {
  id: string
  url: string
  status: "success" | "failed"
  result_json: object | null
  created_at: string
}
```

---

## Performance Requirements

### MVP expectations
- Scan should ideally complete within 5–15 seconds
- Hard timeout should be enforced
- Frontend must show a clear loading state during scan
- Failures should return quickly and clearly

### Trade-off
Some websites will be slow, blocked, or difficult to scan. The system should prioritize graceful failure over trying to handle every edge case.

---

## Error Handling

The product must handle these cases:

- invalid URL
- URL cannot be reached
- browser timeout
- target site blocks automation
- page returns no usable colours
- extraction service unavailable

### UX requirement
Errors should be human-readable.

Example:
- “That URL could not be scanned.”
- “This page took too long to load.”
- “No usable colours were found on this page.”

---

## Security / Abuse Considerations

Even for MVP, basic guardrails are needed.

### Must-have
- validate URLs server-side
- allow only http/https
- set timeouts on extraction
- limit request size
- avoid exposing internal service details in errors

### Later
- rate limiting
- domain restrictions if abuse happens
- bot protection

---

## Deployment Requirements

## Vercel
Used for:
- frontend hosting
- fast deploy previews
- easy environment variable management for frontend app

## Railway
Used for:
- extraction service deployment
- Playwright/browser environment
- container-based runtime for more reliable browser automation

## Supabase
Used for:
- optional persistence
- future auth/database expansion

### Environment variables
The app will need:
- extraction service base URL
- Supabase project URL
- Supabase anon key
- any internal service secrets if required later

---

## Local Development Requirements

The local development setup should support:
- running frontend app
- running extraction service
- connecting frontend to local extraction service
- optional Supabase connection

### Minimum local workflow
- start frontend
- start extraction service
- submit test URL
- inspect returned palette

---

## Testing Requirements

### Must test
- valid URL submission
- invalid URL rejection
- successful extraction response
- empty extraction response
- copy-to-clipboard behavior
- download behavior
- service error handling

### Priority
Manual testing is acceptable for MVP.
Automated tests are helpful but should not slow down shipping.

---

## Out of Scope
Not part of this technical version:

- auth flows
- team accounts
- saved history UI
- browser extension architecture
- queues/workers for batch jobs
- crawl scheduler
- Figma integration
- image upload pipeline
- payment system
- advanced analytics stack

---

## Recommended Build Order

### 1. Extraction service first
Build the Playwright service and make sure it can:
- accept URL
- render page
- extract colours
- return clean JSON

If this does not work, the product does not work.

### 2. Frontend second
Build the Next.js UI:
- input
- button
- loading
- results grid
- copy/download

### 3. Supabase third
Add optional persistence only after the scan flow works end to end.

---

## Technical Risks

### Highest risk
Reliable colour extraction from real websites.

Why:
- sites render differently
- colours appear in multiple formats
- some pages block automation
- some pages generate too many noisy values

### Secondary risk
Deployment issues with browser automation.

Why:
- browser binaries
- memory usage
- timeout behavior
- environment-specific setup

### Lowest risk
Frontend UI and copy/download behavior.

---

## Definition of Done for MVP

The MVP is done when:

- a user can paste a page URL
- the system scans that page
- the tool returns a palette of deduplicated colours
- colours are shown as swatches with hex values
- usage counts are visible
- colours can be copied
- palette can be downloaded
- the full flow is deployed publicly

---

## Final principle
Do not overbuild this.

The technical system only needs to do one thing reliably:

> render one page and return a clean colour palette.
