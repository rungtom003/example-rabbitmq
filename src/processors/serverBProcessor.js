const serverBProcessor = async (data) => {
    // Simulate Server B processing
    console.log(`[Server B] Processing order for Branch B: ${data.orderId}`);
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log(`[Server B] Order ${data.orderId} saved to Server B Database.`);
};

module.exports = serverBProcessor;
