const mongoose = require('mongoose');
const url = process.env.MONGODB_URI;
if (!url) {
    throw new Error("Set MONGODB_URI in server/.env (see server/.env.example).");
}

module.exports = ()=>{
    const connectionParams = {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 30000, 
  socketTimeoutMS: 45000, 
  connectTimeoutMS: 30000, 
    };
    try{
        mongoose.connect(url,connectionParams);
        console.log('Connected to Database');
    } catch(error){
        console.log(error);
        console.log('Error Connecting to Database!');
    }
}