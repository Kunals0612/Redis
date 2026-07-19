import express from 'express';
import Redis from 'ioredis';

const app = express();
const PORT = 3000;

app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

function otpKey(phone) {
    return `otp:${phone}`;
}

app.post('/otp', async (req, res) => {

    const { phone } = req.body;
    const otp = Math.floor(10000 + Math.random() * 90000).toString();
    await redis.set(otpKey(phone), otp, 'EX', 30);

    res.status(200).json({ message: `OTP send: ${otp}` });
});

app.post('/otp/verify', async(req, res) => {
    const { phone, otp } = req.body;
    const savedOTP = await redis.get(otpKey(phone));
    
    if(!otp){
        return res.status(400).json({ message: 'OTP expired or not found' });
    }

    if(savedOTP !== otp){
        return res.status(400).json({ message: 'Invalid OTP' });
    }

    await redis.del(otpKey(phone));
    return res.status(200).json({ message: 'OTP verified successfully' });
});

app.get('/otp/:phone/ttl', async(req, res) => {
    const phone = req.params.phone;
    const ttl = await redis.ttl(otpKey(phone));
    res.status(200).json({ ttl });
});

app.listen(PORT, () => {
    console.log(`App is running on ${PORT}`);
});

