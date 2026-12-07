import express from 'express';
import Redis from 'ioredis';
import mongoose from 'mongoose';

const app=express();
app.use(express.json());
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const BANNER_KEY ="app:banner";

//db and redis health check
app.get('/redis',async (req,res)=>{
    const reply = await redis.ping();
    res.json({redis:reply})
})
app.get('/mongo',async(req,res)=>{
    const mongo = await mongoose.connect('mongodb://localhost:27017/demo');
    res.json({mongo:mongo.connection.name})
})

//redis methods
app.post('/banner',async(req,res)=>{
    await redis.set(BANNER_KEY,req.body.message || "Welcome to redis!");
    res.status(201).json({
        status:"success",
    })
});
app.get('/banner',async(req,res)=>{
    const message = await redis.get(BANNER_KEY);
    res.status(200).json({
        message:message
    })
})
app.get('/banner/exists',async(req,res)=>{
    const exists= await redis.exists(BANNER_KEY);
    if(exists){
        res.status(200).json({
            exists:exists
        })
    }else{
        res.status(404).json({
            exists:exists
        })
    }
})
app.delete('/banner',async(req,res)=>{
    await redis.del(BANNER_KEY);
    res.status(200).json({
        status:"success"
    })
})

//ttl otp
const otpKey=(phone)=>`otp:${phone}`;

app.post('/otp',async(req,res)=>{
    const {phone} = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000);
    await redis.set(otpKey(phone),otp,"EX",30);
    res.status(201).json({
        status:"Success",
        otp
    })
})
app.post('/otp/verify',async(req,res)=>{
    const {phone,otp}=req.body;
    const storedOtp = await redis.get(otpKey(phone));
    if(!storedOtp){
        res.status(400).json({
            status:"error",
            message:"OTP expired or not found"
        })
    }
    if(storedOtp !== otp){
        res.status(400).json({
            status:"error",
            message:"Invalid OTP"
        })
    }
    await redis.del(otpKey(phone));
    res.status(200).json({
        status:"success",
        message:"OTP verified successfully"
    })
})

app.post('/otp/:phone/ttl',async(req,res)=>{

    const {phone}=req.params;
    const ttl=await redis.ttl(otpKey(phone));
    if(ttl==-2){
        res.status(404).json({
            status:"error",
            message:"OTP not found"
        })
    }
    res.status(200).json({
        ttl
 } )
    

})
app.listen(3000,()=>{
    console.log("Server is running on port 3000");
})