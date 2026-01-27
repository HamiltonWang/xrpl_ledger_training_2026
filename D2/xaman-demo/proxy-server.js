const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const PORT = 3001;

// Enable CORS for localhost:3000
app.use(cors({
    origin: 'http://localhost:3000'
}));

app.use(express.json());

const XAMAN_API_KEY = process.env.ACCOUNT || process.env.XAMAN_API_KEY;
const XAMAN_API_SECRET = process.env.SECRET || process.env.XAMAN_API_SECRET;

// Create payload endpoint
app.post('/api/payload', async (req, res) => {
    try {
        console.log('📤 Creating payload:', JSON.stringify(req.body, null, 2));

        const response = await fetch('https://xumm.app/api/v1/platform/payload', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': XAMAN_API_KEY,
                'X-API-Secret': XAMAN_API_SECRET
            },
            body: JSON.stringify(req.body)
        });

        const data = await response.json();
        console.log('📥 Payload response:', JSON.stringify(data, null, 2));
        res.json(data);
    } catch (error) {
        console.error('❌ Error creating payload:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get payload status endpoint
app.get('/api/payload/:uuid', async (req, res) => {
    try {
        const response = await fetch(`https://xumm.app/api/v1/platform/payload/${req.params.uuid}`, {
            headers: {
                'X-API-Key': XAMAN_API_KEY,
                'X-API-Secret': XAMAN_API_SECRET
            }
        });

        const data = await response.json();
        console.log(`📊 Status for ${req.params.uuid}: signed=${data.meta?.signed}, expired=${data.meta?.expired}`);
        res.json(data);
    } catch (error) {
        console.error('❌ Error fetching payload:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Xaman proxy server running on http://localhost:${PORT}`);
    console.log(`✅ API Key: ${XAMAN_API_KEY ? 'Loaded' : 'Missing'}`);
    console.log(`✅ API Secret: ${XAMAN_API_SECRET ? 'Loaded' : 'Missing'}`);
});
