import { Schema } from "mongoose";
import { MessageStatus } from "../../utils/enums";

export const MessageSchema: Schema = new Schema(
    {
        senderId: {
            type: String,
            required: true,
        },
        receiverId: {
            type: String,
            required: true,
        },
        message: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: Object.values(MessageStatus),
            default: MessageStatus.NotDelivered,
        },
    },
    {
        timestamps: true,
    }
);