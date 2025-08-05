// src/models/ShortUrl.js
const mongoose = require('mongoose');

const clickSchema = new mongoose.Schema({
    timestamp: Date,
    referrer: String,
    location: String
}, {_id: false});

const shortUrlSchema = new mongoose.Schema({
    url: { type: String, required: true },
    shortcode: { type: String, unique: true, required: true },
    createdAt: { type: Date, default: Date.now },
    expiry: { type: Date, required: true },
    clicks: [clickSchema]
});

module.exports = mongoose.model('ShortUrl', shortUrlSchema);
