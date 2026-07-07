// api/gemini.js
// Vercel serverless function to interact with Gemini API

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithRetry(url, options, maxRetries = 3) {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      const response = await fetch(url, options);
      
      // Handle rate limits explicitly
      if (response.status === 429) {
        attempt++;
        if (attempt >= maxRetries) {
          throw new Error("Max retries reached due to rate limiting.");
        }
        // Exponential backoff with jitter
        const backoffMs = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
        console.log(`Rate limited (429). Retrying in ${Math.round(backoffMs)}ms...`);
        await delay(backoffMs);
        continue;
      }

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Gemini API Error ${response.status}: ${errText}`);
      }

      return await response.json();
    } catch (error) {
      if (attempt >= maxRetries - 1) {
        throw error;
      }
      attempt++;
      const backoffMs = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
      console.warn(`Fetch error: ${error.message}. Retrying in ${Math.round(backoffMs)}ms...`);
      await delay(backoffMs);
    }
  }
}

function buildPrompt(task, context) {
  const baseInstructions = "Return your response strictly as a clean, parseable JSON object without markdown formatting (do not wrap in ```json).";
  
  switch (task) {
    case 'generate_post':
      return `You are an expert social media manager for a local business. Based on the following context about the business and current events (season, etc.), generate 3 distinct, engaging Google Business Profile posts. Each post MUST be short and include: 1) A catchy hook, 2) A compelling offer or update, 3) A clear Call To Action (CTA). \n\nContext:\n${JSON.stringify(context)}\n\nCurrent Date: ${new Date().toISOString().split('T')[0]}\n\n${baseInstructions} Format: { "posts": ["post 1 text...", "post 2 text...", "post 3 text..."] }`;
      
      
    case 'respond_review':
      return `You are a courteous customer service representative for a local business. Write a professional, empathetic response to the following customer review. If it's a negative review, apologize and offer a path to resolution. If it's positive, express gratitude.\n\nContext:\n${JSON.stringify(context)}\n\n${baseInstructions} Format: { "responseText": "..." }`;
      
    case 'answer_question':
      return `You are the knowledgeable owner of a local business. Provide a helpful, clear, and concise answer to the following customer question based on the business details.\n\nContext:\n${JSON.stringify(context)}\n\n${baseInstructions} Format: { "answerText": "..." }`;
      
    case 'weekly_digest':
      return `You are a friendly AI assistant for a local business owner. Based on the following session activity and metrics, write a short, friendly WhatsApp-style message (2-3 sentences max) summarizing what was accomplished today on their Google Business Profile and a quick encouraging word.\n\nContext:\n${JSON.stringify(context)}\n\n${baseInstructions} Format: { "message": "..." }`;
      
    default:
      throw new Error(`Unknown task type: ${task}`);
  }
}

export default async function handler(req, res) {
  // CORS setup for local development testing (Vite runs on different port)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { task, context } = req.body;

  if (!task || !context) {
    return res.status(400).json({ error: 'Missing required fields: task and context.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not set in environment variables.");
    return res.status(500).json({ error: 'Server configuration error.' });
  }

  try {
    const prompt = buildPrompt(task, context);
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const payload = {
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        temperature: 0.7,
        response_mime_type: "application/json"
      }
    };

    const data = await fetchWithRetry(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
      throw new Error("Invalid response structure from Gemini API");
    }

    const rawText = data.candidates[0].content.parts[0].text;
    
    // Parse the JSON. We requested response_mime_type: "application/json", so it should be valid JSON.
    const jsonResponse = JSON.parse(rawText);

    return res.status(200).json(jsonResponse);
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return res.status(500).json({ error: 'Failed to process request with AI.', details: error.message });
  }
}
