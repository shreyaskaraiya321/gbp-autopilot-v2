# GBP Autopilot

A modern, AI-powered dashboard for automating Google Business Profile (GBP) management. Built with React, Vite, Tailwind CSS v3, and the Gemini API via Vercel serverless functions.

## Features
- **Auto-Post Generator**: Crafts highly engaging, context-aware GBP posts using AI.
- **Review Responder**: Reads unanswered customer reviews and generates polite, tone-matched responses.
- **Q&A Responder**: Automatically drafts accurate answers to customer questions based on business details.
- **Action Nudges & Health Score**: Dynamically calculates profile health and alerts you to urgent tasks.
- **Weekly Digest**: Generates a quick WhatsApp-style update of the week's actions.

## Prerequisites
- Node.js (v18+)
- Vercel CLI (for local serverless function testing)
- A Gemini API Key

## Local Development Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   Create a `.env` file in the root of the project (`gbp-autopilot/.env`) and add your Gemini API Key:
   ```env
   GEMINI_API_KEY="your_api_key_here"
   ```
   *⚠️ Important: Never commit your `.env` file or expose your API key to the client. The key is only used securely in the backend Vercel serverless functions (`api/gemini.js`).*

3. **Run the Development Server**
   To test both the React frontend and the serverless API routes locally, use the Vercel CLI:
   ```bash
   # Install Vercel CLI globally if you haven't already
   npm i -g vercel

   # Start the dev environment (runs on port 3000 by default)
   vercel dev
   ```

   *(Note: If you just run `npm run dev`, Vite will start the frontend, but it will not spin up the `/api` Vercel functions, so the app will fall back to mock AI data.)*

## Deployment to Vercel

Deployment is practically zero-configuration with Vercel.

1. **Deploy via CLI**
   ```bash
   vercel
   ```
   Follow the prompts to link your project.

2. **Set Environment Variables in Vercel**
   Once deployed, go to your Vercel Project Dashboard -> **Settings** -> **Environment Variables**.
   Add `GEMINI_API_KEY` and set its value.

3. **Deploy to Production**
   ```bash
   vercel --prod
   ```

The included `vercel.json` ensures that client-side routing works flawlessly in production.
