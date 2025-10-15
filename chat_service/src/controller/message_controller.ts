import { Response } from "express";
import { AuthRequest } from "../utils/interfaces";
import ApiError from "../utils/api_error";
import { StatusCodes } from "http-status-codes";
import Message from "../database/models/MessageModel";
import { handleMessageReceived } from "../utils/handle_received_message";

class MessageController {
    public validateReceiver = (senderId: string, receiverId: string) => {
        if (!receiverId) {
            throw new ApiError(StatusCodes.NOT_FOUND, 'Receiver id is non existent');
        }
        
        if (senderId == receiverId) {
            throw new ApiError(StatusCodes.BAD_REQUEST, 'Sender and receiver are the same');
        }
    }

    public getConversation = async (req: AuthRequest, res: Response) => {
        try {
            const { receiverId } = req.params;
            const senderId = req.user._id;

            const messages = await Message.find({
                $or: [
                    { senderId, receiverId },
                    { senderId: receiverId, receiverId: senderId },
                ],
            });

            return res.json({
                status: StatusCodes.OK,
                message: "Messages retrieved successfully!",
                data: messages,
            });
        } catch (error: any) {
            return res.json({
                status: StatusCodes.INTERNAL_SERVER_ERROR,
                message: error.message,
            });
        }
    };

    public send = async (req: AuthRequest, response: Response) => {
        try {
            const { receiverId, message } = req.body;
            const { _id, email, name } = req.user;

            this.validateReceiver(_id, receiverId);

            const newMessage = await Message.create({
                senderId: _id,
                receiverId,
                message,
            });

            await handleMessageReceived(name, email, _id, message);

            return response.json({
                status: StatusCodes.OK,
                message: 'Message Sent successully',
                data: newMessage
            });
        } catch (error: any) {
            return response.json({
                status: StatusCodes.INTERNAL_SERVER_ERROR,
                message: error.message,
            });
        }
    };
}

export default MessageController;