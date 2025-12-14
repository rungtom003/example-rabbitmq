const amqp = require('amqplib');

let connection = null;
let publishChannel = null;

const connectRabbitMQ = async () => {
    try {
        const amqpServer = process.env.RABBITMQ_URL || 'amqp://localhost';
        connection = await amqp.connect(amqpServer);

        connection.on('error', (err) => {
            console.error('RabbitMQ connection error', err);
            setTimeout(connectRabbitMQ, 5000);
        });

        connection.on('close', () => {
            console.warn('RabbitMQ connection closed, retrying...');
            setTimeout(connectRabbitMQ, 5000);
        });

        // Create a dedicated channel for publishing (Producer)
        publishChannel = await connection.createChannel();
        publishChannel.on('error', (err) => {
            console.error('Publish channel error', err);
            publishChannel = null; // Reset handling
        });

        console.log('Connected to RabbitMQ');
        return connection;
    } catch (error) {
        console.error('Failed to connect to RabbitMQ:', error);
        console.log('Retrying in 5 seconds...');
        setTimeout(connectRabbitMQ, 5000);
    }
};

const getPublishChannel = async () => {
    if (!publishChannel) {
        if (!connection) {
            console.log('Waiting for connection...');
            // Simple delay loop or improved logic could go here, 
            // but for now we assume connection manager handles it ideally.
            throw new Error('RabbitMQ connection not ready');
        }
        publishChannel = await connection.createChannel();
    }
    return publishChannel;
};

const createConsumerChannel = async () => {
    if (!connection) {
        throw new Error('RabbitMQ connection not ready');
    }
    return await connection.createChannel();
};

module.exports = { connectRabbitMQ, getPublishChannel, createConsumerChannel };
