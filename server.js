// server.js – Astra Event Task Manager (Supabase + AI + Static Server)
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import fetch from "node-fetch";
import { createClient } from "@supabase/supabase-js";
import path from "path";
import { fileURLToPath } from "url";

// Get __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

app.use(cors());
app.use(bodyParser.json());

// Serve frontend folder (one level up, then into frontend)
app.use(express.static(path.join(__dirname, '../frontend')));

// AI Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, model = "gpt-4o-mini" } = req.body;
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model, messages, temperature: 0.2 }),
    });
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "No response";
    res.json({ text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// AI Smart Task Endpoint
app.post("/api/ai/smart-task", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Missing prompt" });

    const messagesPayload = [
      { role: "system", content: "You are a smart task manager AI. Generate tasks concisely in valid JSON format only." },
      { role: "user", content: `User says: "${prompt}". Generate 2-5 actionable tasks with optional due dates. Respond ONLY with valid JSON array in this exact format: [{"title":"Task name","due":"YYYY-MM-DD"}]. No markdown, no explanation, just the JSON array.` }
    ];

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: "gpt-4o-mini", messages: messagesPayload, temperature: 0.2 }),
    });

    const data = await response.json();
    let aiText = data.choices?.[0]?.message?.content || "";
    aiText = aiText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

    let tasks = [];
    try { tasks = JSON.parse(aiText); if (!Array.isArray(tasks)) tasks = [{ title: aiText, due: "" }]; }
    catch { tasks = [{ title: aiText, due: "" }]; }

    res.json({ tasks });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📁 Serving static files from frontend/`);
  console.log(`🤖 AI endpoints available`);
  console.log(`🗄️ Supabase connected`);
});