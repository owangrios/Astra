// server-proxy.js
// Minimal Express proxy for OpenAI Chat API
import express from 'express';
import fetch from 'node-fetch'; // or built-in fetch in modern Node
import cors from 'cors';
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

const OPENAI_KEY = process.env.OPENAI_API_KEY;
if(!OPENAI_KEY) { console.error('Set OPENAI_API_KEY in env'); process.exit(1); }

app.post('/api/chat', async (req, res) => {
  try{
    const { messages, model = 'gpt-4.1-mini', temperature = 0.2 } = req.body;
    if(!messages) return res.status(400).json({error:'messages required'});

    const payload = {
      model,
      messages,
      temperature
    };

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify(payload)
    });

    if(!r.ok){
      const t = await r.text();
      return res.status(r.status).send(t);
    }
    const body = await r.json();
    const text = (body.choices && body.choices[0] && (body.choices[0].message?.content || body.choices[0].text)) || '';
    res.json({text, raw: body});
  }catch(err){
    console.error(err);
    res.status(500).json({error: err.message});
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log('Server proxy running on port', PORT));
