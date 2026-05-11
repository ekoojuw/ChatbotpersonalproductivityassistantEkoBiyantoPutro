import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

// Route khusus untuk menyajikan CSS langsung dari index.js
app.get('/style.css', (req, res) => {
    res.setHeader('Content-Type', 'text/css');
    res.send(`
        :root {
          --bg-dark: #0f172a;
          --surface-dark: #1e293b;
          --primary-accent: #38bdf8;
          --secondary-accent: #10b981;
          --text-main: #f8fafc;
          --text-muted: #94a3b8;
          --border-subtle: #334155;
          --user-bubble: #0284c7;
          --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }

        body {
          background-color: var(--bg-dark);
          color: var(--text-main);
          font-family: var(--font-sans);
          margin: 0;
          display: flex;
          flex-direction: column;
          height: 100vh;
          overflow: hidden;
        }

        .container {
          display: flex;
          flex-direction: column;
          height: 100vh;
          max-width: 100%;
        }

        h1 {
          padding: 1rem 2rem;
          margin: 0;
          font-size: 1.25rem;
          background: rgba(30, 41, 59, 0.5);
          border-bottom: 1px solid var(--border-subtle);
          color: var(--primary-accent);
        }

        #chat-box {
          flex: 1;
          overflow-y: auto;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .message {
          max-width: 80%;
          padding: 1rem 1.25rem;
          border-radius: 1rem;
          line-height: 1.6;
        }

        .message.user {
          align-self: flex-end;
          background-color: var(--user-bubble);
          color: white;
          border-bottom-right-radius: 0.25rem;
        }

        .message.bot {
          align-self: flex-start;
          background-color: var(--surface-dark);
          border: 1px solid var(--border-subtle);
          border-bottom-left-radius: 0.25rem;
        }

        #chat-form {
          background: rgba(15, 23, 42, 0.9);
          padding: 1.5rem 2rem;
          display: flex;
          gap: 1rem;
          border-top: 1px solid var(--border-subtle);
        }

        #user-input {
          flex: 1;
          background: var(--surface-dark);
          border: 1px solid var(--border-subtle);
          color: var(--text-main);
          padding: 0.75rem 1.25rem;
          border-radius: 9999px;
          outline: none;
        }

        button {
          background: var(--primary-accent);
          color: var(--bg-dark);
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 9999px;
          font-weight: 600;
          cursor: pointer;
        }
    `);
});

app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {
        if (!Array.isArray(conversation)) {
            throw new Error('Messages must be an array!');
        }

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }))

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.8,
                topP: 0.95,
                topK: 40,
                systemInstruction: "Anda adalah Personal Productivity Assistant yang cerdas dan kreatif. " +
                                   "Anda memiliki keahlian mendalam di bidang Kesehatan, Edukasi, dan Hobi. " +
                                   "Berikan saran yang praktis, informatif, dan memotivasi untuk meningkatkan efisiensi pengguna. " +
                                   "Jawab hanya menggunakan bahasa Indonesia.",
            },
        })

        res.status(200).json({ result: response.text });
    } catch (e) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
})

const PORT = 3002;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});