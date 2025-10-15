import mongoose from "mongoose";
import config from "../config/config";

const connectDB = async() => {
    try {
        console.info("Connecting to DB");

        await mongoose.connect(config.MONGO_URI!);
        console.info("DB Connected");
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

export default connectDB;
