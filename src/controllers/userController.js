const { publishToQueue } = require('../services/producer');

const createUser = async (req, res) => {
    const { userId, name, email } = req.body;

    if (!userId || !name || !email) {
        return res.status(400).json({ error: 'Missing userId, name, or email' });
    }

    const userData = {
        userId,
        name,
        email,
        timestamp: new Date().toISOString()
    };

    try {
        // Send to RabbitMQ queue
        await publishToQueue('users_queue', userData);

        res.status(202).json({
            message: 'User creation request received and being processed',
            user: userData
        });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

const getUsers = (req, res) => {
    res.json({ message: 'List of users would go here' });
};

module.exports = { createUser, getUsers };
