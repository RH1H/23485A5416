// src/app.js
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const loggingMiddleware = require('./middleware/logger');
const shorturlsRoute = require('./routes/shorturls');

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(loggingMiddleware);
app.use('/shorturls', shorturlsRoute);

const PORT = process.env.PORT || 5000;

mongoose.connect('mongodb://localhost:27017/urlshortener', { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
    .catch(err => console.error(err));
