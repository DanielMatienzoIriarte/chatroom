class FCMService {
    async sendPushNotification(token: string, message: string) {
        const payload = {
            notification: {
                title: 'New Message',
                body: message,
            },
            token: token,
        };

    }
}

export default FCMService;