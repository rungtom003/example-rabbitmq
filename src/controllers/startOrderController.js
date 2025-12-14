const { publishToQueue } = require('../services/producer');

const createStartOrder = async (req, res) => {
    const { jobId, description } = req.body;

    if (!jobId) {
        return res.status(400).json({ error: 'Missing jobId' });
    }

    const jobData = {
        jobId,
        description,
        timestamp: new Date().toISOString()
    };

    try {
        // Send to RabbitMQ queue 'start_order_queue'
        await publishToQueue('start_order_queue', jobData);

        res.status(202).json({
            message: 'StartOrder job received. Processing sequentially.',
            job: jobData
        });
    } catch (error) {
        console.error('Error creating start order:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = { createStartOrder };
