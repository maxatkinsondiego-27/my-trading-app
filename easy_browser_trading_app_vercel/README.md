# Easy Browser Trading App

This is the simpler version:
- No desktop app
- No local backend
- Deploy to Vercel
- Alpaca paper trading keys stay in Vercel Environment Variables
- Browser app opens from a normal link

## Easiest setup

### 1. Create accounts

Create free accounts:
- Alpaca: https://alpaca.markets
- Vercel: https://vercel.com

Use Alpaca **Paper Trading** first.

### 2. Upload this project to Vercel

The easiest ways:
- Drag this whole folder into a new GitHub repo, then import it in Vercel
- Or use Vercel's "Add New Project" flow and connect the repo

### 3. Add Vercel Environment Variables

In Vercel:
Project → Settings → Environment Variables

Add these:

```txt
ALPACA_BASE_URL=https://paper-api.alpaca.markets
ALPACA_DATA_BASE_URL=https://data.alpaca.markets
ALPACA_API_KEY_ID=your Alpaca paper key
ALPACA_API_SECRET_KEY=your Alpaca paper secret
ENABLE_ORDER_PLACEMENT=false
MAX_ORDER_DOLLARS=100
```

Then redeploy.

### 4. Open your Vercel link

You can:
- View paper account
- View positions
- Get quotes
- Preview orders

Order placement stays blocked until:

```txt
ENABLE_ORDER_PLACEMENT=true
```

Keep it false while testing.

## Safety

This is wired for Alpaca paper trading. Do not use live trading until you understand the risks.

The app requires:
- `CONFIRM` before order placement
- `MAX_ORDER_DOLLARS` limit
- Server-side keys only

## Files

- `public/index.html` — UI
- `public/styles.css` — styling
- `public/app.js` — browser logic
- `api/*.js` — Vercel serverless backend
- `.env.example` — variables to copy into Vercel
