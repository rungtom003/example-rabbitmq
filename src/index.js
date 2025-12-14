const express = require('express');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const cluster = require('cluster');
const os = require('os');
const { connectRabbitMQ } = require('./config/rabbitmq');
const { consumeQueue, setupBranchConsumers } = require('./services/consumer');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');
const startOrderRoutes = require('./routes/startOrderRoutes');
const branchOrderRoutes = require('./routes/branchOrderRoutes');

dotenv.config();

const numCPUs = os.cpus().length;

if (cluster.isMaster) {
    console.log(`Master ${process.pid} is running`);
    console.log(`Forking ${numCPUs} workers...`);

    // Fork workers.
    for (let i = 0; i < numCPUs; i++) {
        cluster.fork();
    }

    cluster.on('exit', (worker, code, signal) => {
        console.log(`Worker ${worker.process.pid} died. Forking a new one...`);
        cluster.fork();
    });

    // Optional: Connection setup can technically be done in master if sharing connection, 
    // but usually it's better for workers to have their own connections or a shared pool.
    // For this pattern with amqplib, each worker having its own connection is safer/simpler for clustering.

} else {
    // Workers share the TCP connection in this server
    const app = express();
    const PORT = process.env.PORT || 3000;

    app.use(bodyParser.json());

    // Routes
    app.use('/api/orders', orderRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/start-order', startOrderRoutes);
    app.use('/api/branch-orders', branchOrderRoutes);

    const startWorker = async () => {
        // Each worker connects to RabbitMQ independently
        await connectRabbitMQ();

        // Start the consumer workers
        // In a microservices architecture, you might separate producers (API) and consumers (Workers) 
        // into completely different processes. However, for this 'monolith' example:
        // We can either have ALL workers consume, or just specific ones.
        // If all consume with same queue name, RabbitMQ round-robins them.
        consumeQueue('orders_queue', require('./processors/orderProcessor'));
        consumeQueue('users_queue', require('./processors/userProcessor'));

        // Strict Order Queue (Prefetch 1)
        consumeQueue('start_order_queue', require('./processors/startOrderProcessor'), 1);

        // Branch Consumers (Routing Logic)
        await setupBranchConsumers();
        consumeQueue('queue_server_A', require('./processors/serverAProcessor'));
        consumeQueue('queue_server_B', require('./processors/serverBProcessor'));

        app.listen(PORT, () => {
            console.log(`Worker ${process.pid} started and listening on port ${PORT}`);
        });
    };

    startWorker();
}
