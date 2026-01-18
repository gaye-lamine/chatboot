
/**
 * BACKEND IMPLEMENTATION (Node.js + Express + Socket.IO)
 * 
 * Instructions to run locally:
 * 1. Create a folder 'backend'
 * 2. Run 'npm init -y'
 * 3. Run 'npm install express socket.io dotenv @google/genai cors'
 * 4. Create a .env file with AI_API_KEY
 * 5. Save this code as index.js and run 'node index.js'
 */

/*
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 4000;
const API_KEY = process.env.AI_API_KEY;

if (!API_KEY) {
  console.error("FATAL ERROR: AI_API_KEY is not defined in .env file");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

app.get('/health', (req, res) => {
  res.json({ status: 'ok', socket: io.engine.clientsCount });
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('user_message', async (data) => {
    const { prompt } = data;
    console.log('Received prompt:', prompt);

    try {
      socket.emit('bot_typing');

      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      for await (const chunk of responseStream) {
        const textChunk = chunk.text;
        if (textChunk) {
          socket.emit('bot_message_chunk', { chunk: textChunk });
        }
      }

      socket.emit('bot_message_end');

    } catch (error) {
      console.error('API Error:', error);
      socket.emit('error', { message: 'Failed to generate AI response' });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
*/
