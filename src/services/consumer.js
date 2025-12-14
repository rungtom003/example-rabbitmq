const { createConsumerChannel } = require('../config/rabbitmq');

const consumeQueue = async (queueName, processFn, prefetchCount = 10) => {
    try {
        const channel = await createConsumerChannel();

        await channel.assertQueue(queueName, { durable: true });

        // PREFETCH: Support variable prefetch (1 for strict order, 10 for others)
        channel.prefetch(prefetchCount);

        console.log(`Waiting for messages in '${queueName}' with prefetch ${prefetchCount}...`);

        channel.consume(queueName, async (msg) => {
            if (msg !== null) {
                try {
                    const content = JSON.parse(msg.content.toString());
                    console.log(`[${process.pid}] Received from '${queueName}'`);

                    // Execute the specific business logic passed as callback
                    await processFn(content);

                    channel.ack(msg);
                } catch (err) {
                    console.error(`[${process.pid}] Error processing message from ${queueName}:`, err.message);

                    // ERROR HANDLING STRATEGY:
                    // If it's a transient error (like DB connection), we want to REQUEUE.
                    // To avoid "hot loops" (infinite instant retries), we add a delay.

                    // In a real app, you might check err.isTransient or retryCount headers.

                    console.log(`[${process.pid}] Requeuing message in 3 seconds...`);
                    setTimeout(() => {
                        try {
                            // nack(message, allUpTo=false, requeue=true)
                            channel.nack(msg, false, true);
                        } catch (nackErr) {
                            console.error("Error nacking message:", nackErr);
                        }
                    }, 3000);
                }
            }
        });
    } catch (error) {
        console.error(`Error starting consumer for ${queueName}:`, error);
    }
};

const setupBranchConsumers = async () => {
    try {
        const channel = await createConsumerChannel();

        // Assert Exchange
        const exchangeName = 'branch_exchange';
        await channel.assertExchange(exchangeName, 'direct', { durable: true });

        // Assert Queues
        const qA = 'queue_server_A';
        const qB = 'queue_server_B';
        await channel.assertQueue(qA, { durable: true });
        await channel.assertQueue(qB, { durable: true });

        // Bind Queues to Exchange
        await channel.bindQueue(qA, exchangeName, 'branch_A');
        await channel.bindQueue(qB, exchangeName, 'branch_B');

        console.log('Branch consumers setup complete. Queues bound to exchange.');

        // Start consuming
        // Reuse our generic consumeQueue but we need to call it FOR existing queues
        // Actually we can just call consumeQueue normally now that they exist?
        // Yes, consumeQueue asserts queue again which is fine.

        return { qA, qB };
    } catch (err) {
        console.error('Error setting up branch consumers:', err);
    }
};

module.exports = { consumeQueue, setupBranchConsumers };
