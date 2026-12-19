# StockBridge

A surplus electronics component exchange for manufacturers.

**Live app:** https://YOUR-VERCEL-LINK
**Problem statement:** Excess and Slow-Moving Inventory in Manufacturing Industries (InPulse)

## Problem
Electronics manufacturers in clusters like Mysore carry large amounts of slow-moving or obsolete components. ERP systems track internal stock but do not connect companies with external buyers, so capital stays locked and carrying costs rise.

## Features
- Inventory management (add, edit, delete) with automatic slow-moving detection (90+ days unused)
- Dashboard with stock value, locked capital and category chart
- Marketplace for listing and searching surplus components
- Shortage requests that match against marketplace listings
- AI advisor (Google Gemini) that recommends an action, a resale price and a listing description for slow-moving stock

## Tech stack
Next.js (App Router), React, Tailwind CSS, React Context API, Supabase (PostgreSQL), Google Gemini API, Vercel

## Run locally
1. Clone the repository and run `npm install`
2. Create `.env.local` with:
   SUPABASE_URL=...
   SUPABASE_KEY=...
   GEMINI_API_KEY=...
3. Run `npm run dev` and open http://localhost:3000

## Author
Your Name shaheem , chethan , prajwal
versel link = https://stockbridge-rust.vercel.app