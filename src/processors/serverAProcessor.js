const serverAProcessor = async (data) => {
    // Simulate Server A processing
    console.log(`[Server A] Processing order for Branch A: ${data.orderId}`);
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log(`[Server A] Order ${data.orderId} saved to Server A Database.`);
};

module.exports = serverAProcessor;
