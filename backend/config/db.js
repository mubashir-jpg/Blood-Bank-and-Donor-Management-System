import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
try {
  
    const connectDB = await mongoose.connect(process.env.MONGO_URI);
    console.log('database connected')
    
} catch (error) {
  console.log(error)
  
}
}

export default connectDB