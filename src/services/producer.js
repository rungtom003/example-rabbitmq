const { getPublishChannel } = require('../config/rabbitmq');

const publishToQueue = async (queueName, data) => {
    try {
        const channel = await getPublishChannel();
        await channel.assertQueue(queueName, { durable: true });

        // sendToQueue returns false if buffer is full (flow control)
        const result = channel.sendToQueue(queueName, Buffer.from(JSON.stringify(data)), {
            persistent: true
        });

        if (!result) {
            console.warn('RabbitMQ buffer full, message flow control triggered.');
        } else {
            console.log(`Message sent to queue '${queueName}':`, data);
        }
    } catch (error) {
        console.error(`Error publishing to queue ${queueName}:`, error);
        // In production, we might want to store this in a dead-letter local file or retry
    }
};

const publishToExchange = async (exchangeName, routingKey, message) => {
    try {
        const channel = await getPublishChannel();

        // Assert Exchange (Idempotent)
        await channel.assertExchange(exchangeName, 'direct', { durable: true });

        const sent = channel.publish(exchangeName, routingKey, Buffer.from(JSON.stringify(message)), {
            persistent: true
        });

        if (sent) {
            console.log(`Message sent to exchange '${exchangeName}' with key '${routingKey}':`, message);
        } else {
            console.warn(`Buffer full, failed to send message to exchange '${exchangeName}'`);
        }
    } catch (error) {
        console.error(`Error publishing to exchange ${exchangeName}:`, error);
    }
};

module.exports = { publishToQueue, publishToExchange };
