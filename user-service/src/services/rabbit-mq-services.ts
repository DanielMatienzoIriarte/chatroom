import amqp, { Channel, ChannelModel } from "amqplib";
import config from "../config/config";
import { IUser, User } from "../database";
import ApiError from "../utils/api-error";

class RabbitMQService {
    private requestQueue = 'USER_DETAILS_REQUEST';
    private responseQueue = 'USER_DETAILS_RESPONSE';
    private connection!: ChannelModel;
    private channel!: Channel;

    constructor() {
        this.init();
    }

    async init() {
        // Establish connection to RabbitMQ server
        this.connection = await amqp.connect(config.msgBrokerURL!);
        this.channel = await this.connection.createChannel();

        // Asserting queues ensures they exist
        await this.channel.assertQueue(this.requestQueue);
        await this.channel.assertQueue(this.responseQueue);

        // Start listening for messages on the request queue
        this.requestsListener();
    }

    /**
     * 
     * @param userId 
     * @returns Promise<IUser>
     */
    private getUserDetails = async(userId: string): Promise<IUser> => {
        const userDetails = await User.findById(userId);

        if (!userDetails) {
            throw new ApiError(404, 'User not found', true, '');
        }

        return userDetails;
    };

    /**
     * Listens for incoming messages on the request queue,
     * processes the user details request,
     * sends a response to the response queue and
     * aknowledges the processed message.
     */
    private async requestsListener() {
        this.channel.consume(this.requestQueue, async (msg) => {
            if (msg && msg.content) {
                const { userId } = JSON.parse(msg.content.toString());
                const userDetails = await this.getUserDetails(userId);

                // Send the user details response
                this.channel.sendToQueue(
                    this.responseQueue,
                    Buffer.from(JSON.stringify(userDetails)),
                    { correlationId: msg.properties.correlationId }
                );

                // Acknowledge the processed message
                this.channel.ack(msg);
            }
        })
    }
}

export const rabbitMQService = new RabbitMQService();