// src/middleware/logger.js
module.exports = function loggingMiddleware(req, res, next) {
    // Example logging logic
    const log = {
        method: req.method,
        url: req.originalUrl,
        body: req.body,
        time: new Date().toISOString()
    };
    console.log(JSON.stringify(log));
    next();
};
