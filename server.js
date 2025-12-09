require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { Resend } = require('resend');
const { OpenAI } = require('openai');

const app = express();
// Set the port from environment variable or default to 3004
const PORT = process.env.PORT || 3004;
const HOST = '127.0.0.1';

console.log('Environment PORT:', process.env.PORT);
console.log('Server will start on:', `http://${HOST}:${PORT}`);

// CORS Configuration
const corsOptions = {
    origin: '*', // Allow all origins in development
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Handle preflight requests
app.options('*', cors(corsOptions));

// Debug log environment variables
console.log('Environment Variables:', {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY ? '*** Key exists ***' : 'MISSING',
    RESEND_API_KEY: process.env.RESEND_API_KEY ? '*** Key exists ***' : 'MISSING',
    NODE_ENV: process.env.NODE_ENV || 'development'
});

// Initialize APIs
const resend = new Resend(process.env.RESEND_API_KEY);
if (!process.env.OPENAI_API_KEY) {
  console.error('ERROR: OPENAI_API_KEY environment variable is not set');
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// API Routes

// Chatbot API using OpenAI
app.post('/api/chat', async (req, res) => {
    try {
        const { message, history = [], systemPrompt } = req.body;
        console.log('Received chat request:', { 
            message, 
            historyLength: history?.length || 0,
            hasSystemPrompt: !!systemPrompt
        });

        // Prepare messages array for OpenAI
        const messages = [
            {
                role: 'system',
                content: systemPrompt || 'You are a helpful assistant that provides clear, concise responses.'
            },
            ...history.map(msg => ({
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: msg.text
            })),
            { role: 'user', content: message }
        ];

        console.log('Sending to OpenAI API');
        
        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: messages,
            temperature: 0.7,
            max_tokens: 1024,
            top_p: 1,
            frequency_penalty: 0,
            presence_penalty: 0
        });

        console.log('OpenAI API Response:', JSON.stringify(completion, null, 2));

        if (!completion.choices || !completion.choices[0]?.message?.content) {
            console.error('Unexpected API response format:', JSON.stringify(completion, null, 2));
            return res.status(500).json({
                error: 'Unexpected response format from API',
                code: 'INVALID_RESPONSE'
            });
        }

        const botReply = completion.choices[0].message.content;
        console.log('Successfully got response from OpenAI');
        
        res.json({
            reply: botReply,
            isFallback: false
        });

    } catch (error) {
        console.error('Server Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Email API using Resend
app.post('/api/email', async (req, res) => {
    try {
        const { to, subject, html } = req.body;

        if (!process.env.RESEND_API_KEY) {
            return res.status(500).json({ error: 'Resend API key not configured' });
        }

        const { data, error } = await resend.emails.send({
            from: 'Elder Buddy <onboarding@resend.dev>', // Use the testing domain
            to: [to], // In testing, this must be the verified email or you can only send to yourself
            subject: subject,
            html: html,
        });

        if (error) {
            console.error('Resend API Error:', error);
            return res.status(400).json({ error: error.message });
        }

        res.json({ success: true, data });
    } catch (error) {
        console.error('Server Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Weather Proxy (Optional, if we had a key)
app.get('/api/weather', async (req, res) => {
    // Placeholder for weather logic
    // const { lat, lon } = req.query;
    // const apiKey = process.env.WEATHER_API_KEY;
    // ... fetch from openweathermap ...
    res.json({ message: "Weather API not configured yet" });
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const server = app.listen(PORT, HOST, () => {
    console.log(`Server is running on http://${HOST}:${PORT}`);
});

// Handle server errors
server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Please stop any other servers using this port.`);
    } else {
        console.error('Server error:', error);
    }
    process.exit(1);
});
