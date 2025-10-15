import amqp, { Channel } from "amqplib";
import FCMService from "./fcm-service";
import EmailService from "./email-service";
import UserStatusStore from "../utils/user-status-store";
import config from "../config/config";

class RabbitMQService {
    private channel!: Channel;
    //private fcmService = new FCMService();
    private emailService = new EmailService();
    private userStatusStore = new UserStatusStore();

    constructor() {
        this.init();
    }

    async init() {
        const connection = await amqp.connect(config.msgBrokerURL as string);
        this.channel = await connection.createChannel();
        await this.consumeNotification()
    }

    async consumeNotification() {
        await this.channel.assertQueue(config.queue.notifications);
        this.channel.consume(config.queue.notifications, async (msg) => {
            if (msg) {
                const {
                    type,
                    userId,
                    message,
                    userEmail,
                    userToken,
                    fromName,
                } = JSON.parse(msg.content.toString());

                if (type === 'MESSAGE RECEIVED') {
                    const isUserOnline = this.userStatusStore.isUserOnline(userId);

                    if (isUserOnline && userToken) {
                        //TODO firebase messaging
                    } else if (userEmail) {
                        await this.emailService.sendEmail(
                            userEmail,
                            `New Email From: ${fromName}`,
                            message
                        )
                    }
                }

                // Acknowledge the message after processing
                this.channel.ack(msg);
            }
        });
    }
}

export const rabbitMQService = new RabbitMQService();
