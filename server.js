import express from 'express';
import Redis from 'ioredis';
import mongoose from 'mongoose';

const app=express();
app.use(express.json());
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const BANNER_KEY ="app:banner";
app.get('/redis',async (req,res)=>{
    const reply = await redis.ping();
    res.json({redis:reply})
})
app.get('/mongo',async(req,res)=>{
    const mongo = await mongoose.connect('mongodb://localhost:27017/demo');
    res.json({mongo:mongo.connection.name})
})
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
app.listen(3000,()=>{
    console.log("Server is running on port 3000");
})