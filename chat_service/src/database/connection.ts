import mongoose from "mongoose";
import config from "../config/config";

export const connectDB = async () => {
    try {
        console.info('Connecting to DB');
        await mongoose.connect(config.MONGO_URI as string);
        console.info('Connected to DB');
    } catch (error: any) {
        console.error(error);
        process.exit(1);
    }
};
