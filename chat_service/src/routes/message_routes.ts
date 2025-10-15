import { Router } from "express";
import Middleware from "../middleware/middleware";
import MessageController from "../controller/message_controller";

const messageRoutes = Router();
const middleware = new Middleware();
const messageController = new MessageController();

// @ts-ignore
messageRoutes.post("/send", middleware.authMiddleware, messageController.send);
messageRoutes.get(
    "/get/:receiverId",
    // @ts-ignore
    middleware.authMiddleware,
    messageController.getConversation
);

export default messageRoutes;
