import mongoose from 'mongoose';


const connectDB = async () => {
    try {
        const conn = await mongoose.connect("mongodb+srv://Tanmay_Mankar:rXLzkcpeAGZ3tnXE@cluster0.ihmqzvy.mongodb.net/auth_db");
        console.log("connected to MongoDB");
    } catch (error) {
        console.log(error);
        process.exit(1);
    }
}

export default connectDB;