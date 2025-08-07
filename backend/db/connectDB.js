
import mongoose from 'mongoose'; 

export const connectDB = async ()=>{
    try {
       const mongo = await mongoose.connect(process.env.MONGO_URL);
       console.log('database is connected!', mongo.connection.host);
    }catch(err) {
        console.error('error connect mongoose DB', err.message);
        process.exit(1);
    }
}
