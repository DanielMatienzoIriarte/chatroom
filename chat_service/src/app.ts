import express, { Express } from "express";
import Middleware from "./middleware/middleware"
import userRouter from './routes/message_routes'

const middleware = new Middleware();

const app: Express = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(userRouter);
app.use(middleware.errorConverter);
app.use(middleware.errorHandler);

export default app;