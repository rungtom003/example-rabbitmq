const orderProcessor = async (data) => {
    // Business logic for Orders
    console.log(`[OrderProcessor] Validating order: ${data.orderId}`);

    if (data.quantity <= 0) {
        throw new Error('Invalid quantity');
    }

    // SIMULATE DB FAILURE
    // If orderId is 'fail_me', we pretend the DB is down.
    if (data.orderId === 'fail_me') {
        const random = Math.random();
        if (random < 0.7) {
            throw new Error('Simulation: Database Connection Failed');
        }
        console.log('[OrderProcessor] DB connection recovered!');
    }

    // Simulate DB save
    await new Promise(resolve => setTimeout(resolve, 500));

    console.log(`[OrderProcessor] Order ${data.orderId} processed successfully.`);
};

module.exports = orderProcessor;
