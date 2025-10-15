import express, { Express } from "express";
import { Server } from "http";
import userRouter from "./routes/auth-routes";
import { errorConverter, errorHandler } from "./middleware";
import { connectDB } from "./database";
import config from "./config/config";
import { rabbitMQService } from "./services/rabbit-mq-services";

const app: Express = express();
let server: Server;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(userRouter);
app.use(errorConverter);
app.use(errorHandler);

server = app.listen(config.PORT, () => {
    console.log(`User Server running on port ${config.PORT}`);
});

const initializeRabbitMQClient = async() => {
    try{
        await rabbitMQService.init();
        console.log('RabbitMQ client initialized');
    } catch (error: any) {
        console.log('Failed to initialize RabbitMQ');
    }
};

connectDB();

initializeRabbitMQClient();

/**
 * Shutdown mechanism.
 */
const exitHandler = () => {
    if (server) {
        server.close(() => {
            console.info('Server closed');
            process.exit(1);
        });
    } else {
        process.exit(1);
    }
};

/**
 * Registers event listeners for uncaught exceptions and unhandled rejections.
 * @param error 
 */
const unexpectedErrorHandler = (error: unknown) => {
    console.error(error);
    exitHandler();
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);
