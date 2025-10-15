import express from "express";
import proxy from "express-http-proxy";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Proxy middleware instances configured to forward incoming requests
 * to the corresponding microservice running on different ports.
 */
const auth = proxy('http://localhost:8081');
const messages = proxy('http://localhost:8082');
const notifications = proxy('http://localhost:8083');

/**
 * Proxies middleware are mounted on specific routes.
 */
app.use('/api/auth', auth);
app.use('/api/messages', messages);
app.use('/api/notifications', notifications);

const server = app.listen('8080', () => {
    console.log('Gateway listening to port 8080');
});

/**
 * Gracefully handle uncaught exceptions.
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
 * Gracefully handle unhandled rejections
 * @param error 
 */
const unexepectedErrorHandler = (error: unknown) => {
    console.error(error);
    exitHandler();
}

process.on('uncaughtException', unexepectedErrorHandler);
process.on('unhandledRejection', unexepectedErrorHandler);
