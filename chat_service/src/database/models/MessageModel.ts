import mongoose from "mongoose";
import { MessageSchema } from "../schemas/model_schema";
import { IMessage } from "../../utils/interfaces";

const Message = mongoose.model<IMessage>('Message', MessageSchema);
export default Message;
