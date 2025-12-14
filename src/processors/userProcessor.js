const userProcessor = async (data) => {
    // Business logic for Users
    console.log(`[UserProcessor] Creating profile for: ${data.email}`);

    // Simulate sending welcome email
    await new Promise(resolve => setTimeout(resolve, 200));

    console.log(`[UserProcessor] User ${data.userId} registered.`);
};

module.exports = userProcessor;
