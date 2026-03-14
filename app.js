const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const dprRoutes = require('./routes/dprRoutes');

const app = express();

// ── Middleware ──
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health check ──
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'GetFlyTech API is running.',
        version: '1.0.0',
    });
});

// ── Routes ──
app.use('/auth', authRoutes);
app.use('/projects', projectRoutes);
app.use('/projects/:id/dpr', dprRoutes);

// ── 404 handler ──
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.originalUrl} not found.`,
    });
});

// ── Global error handler ──
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error.',
    });
});

module.exports = app;
