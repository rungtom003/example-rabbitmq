const { publishToQueue } = require('../services/producer');

const createOrder = async (req, res) => {
    const { orderId, product, quantity } = req.body;

    if (!orderId || !product) {
        return res.status(400).json({ error: 'Missing orderId or product' });
    }

    const orderData = {
        orderId,
        product,
        quantity: quantity || 1,
        timestamp: new Date().toISOString()
    };

    try {
        // Send to RabbitMQ queue
        await publishToQueue('orders_queue', orderData);

        res.status(202).json({
            message: 'Order received and being processed',
            order: orderData
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

const getOrders = (req, res) => {
    res.json({ message: 'List of orders would go here (requires DB implementation)' });
};

module.exports = { createOrder, getOrders };
