const express = require('express');
const ShortUrl = require('../models/ShortUrl');
const router = express.Router();

// Helper: coarse location from IP (for demo only)
const getLocation = ip => "Country, Region"; // Replace with actual logic if needed

// Helper: Dynamically import nanoid each time you need it
async function generateShortcode(len = 6) {
    const { nanoid } = await import('nanoid');
    return nanoid(len);
}

// POST /shorturls - Create Short URL
router.post('/', async (req, res) => {
    const { url, validity = 30, shortcode } = req.body;
    if (!url || typeof url !== "string" || (!/^(http|https):\/\//.test(url)))
        return res.status(400).json({ error: "Invalid URL." });
    if (typeof validity !== "number" || validity <= 0)
        return res.status(400).json({ error: "Validity must be positive." });

    let code = shortcode;
    if (code) {
        const exists = await ShortUrl.findOne({ shortcode: code });
        if (exists) return res.status(409).json({ error: "Shortcode already exists." });
    } else {
        // Try until unique
        do { code = await generateShortcode(); }
        while (await ShortUrl.findOne({ shortcode: code }));
    }

    const expiryDate = new Date(Date.now() + validity * 60000);
    const shortUrl = new ShortUrl({ url, shortcode: code, expiry: expiryDate, clicks: [] });
    await shortUrl.save();

    res.status(201).json({
        shortLink: `${req.protocol}://${req.get('host')}/${code}`,
        expiry: expiryDate.toISOString()
    });
});

// GET /shorturls/:shortcode - Get stats
router.get('/:shortcode', async (req, res) => {
    const doc = await ShortUrl.findOne({ shortcode: req.params.shortcode });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json({
        originalUrl: doc.url,
        createdAt: doc.createdAt,
        expiry: doc.expiry,
        totalClicks: doc.clicks.length,
        clicks: doc.clicks
    });
});

// GET /:shortcode - Redirect
router.get('/:shortcode', async (req, res) => {
    // Don't catch /shorturls route here
    if (req.baseUrl === '/shorturls') return res.status(404).end();

    const doc = await ShortUrl.findOne({ shortcode: req.params.shortcode });
    if (!doc) return res.status(404).json({ error: 'Shortlink not found' });
    if (doc.expiry < new Date()) return res.status(410).json({ error: 'Shortlink expired' });

    // Save click info
    doc.clicks.push({
        timestamp: new Date(),
        referrer: req.get('Referrer'),
        location: getLocation(req.ip)
    });
    await doc.save();

    res.redirect(doc.url);
});

module.exports = router;
