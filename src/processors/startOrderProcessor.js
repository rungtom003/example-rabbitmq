const startOrderProcessor = async (data) => {
    console.log(`[StartOrderProcessor] Starting STRICT sequential job: ${data.jobId}`);

    // Simulate long running strict process
    // Because prefetch is 1, the next job CANNOT start until this finishes.
    await new Promise(resolve => setTimeout(resolve, 2000));

    console.log(`[StartOrderProcessor] Finished job: ${data.jobId}`);
};

module.exports = startOrderProcessor;
