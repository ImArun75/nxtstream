const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const { initializeDb } = require('./db');
const { setupSocket } = require('./socket');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: [process.env.CLIENT_URL || 'http://localhost:5173', 'http://localhost:5174'],
        methods: ['GET', 'POST'],
    },
});

app.use(cors({
    origin: [process.env.CLIENT_URL || 'http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Socket.IO
setupSocket(io);

const PORT = process.env.PORT || 3005;

const startServer = async () => {
    await initializeDb();
    server.listen(PORT, () => {
        console.log(`NxtStream Server running at http://localhost:${PORT}`);
        console.log(`Socket.IO ready for connections`);
    });
};

startServer();
