import { MessageStatus } from "../utils/enums" 
import { Request } from 'express';

export interface IMessage extends Document {
    senderId: string;
    receiverId: string;
    message: string;
    status: MessageStatus;
};

export interface TokenPayload {
    id: string;
    name: string;
    email: string;
    iat: number;
    exp: number;
};

export interface IUser {
    _id: string;
    name: string;
    email: string;
    password: string;
    createdAt: Date;
    updatedAt: Date;
};

export interface AuthRequest extends Request {
    user: IUser;
};
