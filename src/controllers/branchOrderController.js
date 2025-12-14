const { publishToExchange } = require('../services/producer');

const createBranchOrder = async (req, res) => {
    const { branch, orderId, product } = req.body;

    if (!branch || !orderId) {
        return res.status(400).json({ error: 'Missing branch or orderId' });
    }

    const validBranches = ['A', 'B'];
    if (!validBranches.includes(branch.toUpperCase())) {
        return res.status(400).json({ error: 'Invalid branch. Use A or B.' });
    }

    const orderData = {
        branch: branch.toUpperCase(),
        orderId,
        product,
        timestamp: new Date().toISOString()
    };

    try {
        // ROUTING LOGIC:
        // Exchange: 'branch_exchange'
        // Routing Key: 'branch_A' or 'branch_B'
        const routingKey = `branch_${branch.toUpperCase()}`;

        await publishToExchange('branch_exchange', routingKey, orderData);

        res.status(202).json({
            message: `Order dispatched to Branch ${branch} Server`,
            data: orderData
        });
    } catch (error) {
        console.error('Error creating branch order:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = { createBranchOrder };
