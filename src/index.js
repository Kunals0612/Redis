import express from 'express';
import Redis from 'ioredis';
import mongoose from 'mongoose';

const PORT = 3000;
const app = express();

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
redis.on('error', (err) => console.error('Redis error:', err.message));

async function connectMongo() {
    const url = process.env.MONGO_URL || 'mongodb://localhost:27017/redis_tut';
    await mongoose.connect(url);
    console.log('MongoDB Connected..');
}

app.get('/redis', async (req, res) => {
    try {
        const reply = await redis.ping();
        return res.json({ redis: reply });
    } catch (err) {
        return res.status(503).json({ error: err.message });
    }
});

app.get('/mongo', async (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    return res.json({ mongo: connected ? 'connected' : 'not connected' });
});

async function start() {
    try {
        await connectMongo();
        app.listen(PORT, () => {
            console.log(`App is listining on PORT ${PORT}`);
        });
    } catch (err) {
        console.log('Startup failed: ', err.message);
        process.exit(1);
    }
}

start();