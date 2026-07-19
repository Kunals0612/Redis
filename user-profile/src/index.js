import express from 'express';
import Redis from 'ioredis';

const app = express();
const PORT = 3000;

app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

app.post("/user/:id/json", async(req, res) => {
    await redis.set(`user:${req.params.id}:json`, JSON.stringify(req.body));
    res.json({ savedAs: "json" });
});

app.get("/user/:id/json", async(req, res) => {
    const raw = await redis.get(`user:${req.params.id}:json`);
    res.json({ user: raw ? JSON.parse(raw) : null });
});

app.post("/user/:id/hash", async(req, res) => {
    await redis.hset(`user:${req.params.id}:hash`, req.body);
    res.json({ savedAs: "hash" });
});

app.get("/user/:id/hash", async(req, res) => {
    const user = await redis.hgetall(`user:${req.params.id}:hash`);
    res.json({ user});
});

app.get("/user/:id/exists", async(req, res) => {
    const exists = await redis.exists(`user:${req.params.id}:hash`);
    res.json({ exists: exists === 1 });
});

app.delete("/user/:id/delete", async(req, res) => {
    await redis.del(`user:${req.params.id}:hash`);
    res.json({ message: "deleted successfully "});
});

app.listen(PORT, () => {
    console.log(`App is running on PORT:${PORT}`);
});