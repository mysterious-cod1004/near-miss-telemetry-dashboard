import Telemetry from '../models/Telemetry.js';

// @desc    Process simple natural language queries about the dataset
// @route   POST /api/ask
export const askAiEndpoint = async (req, res, next) => {
    const { question } = req.body;

    if (!question) {
        res.status(400);
        return next(new Error('Please provide a question'));
    }

    const q = question.toLowerCase();

    try {
        let result = null;
        let answer = "I'm sorry, I couldn't understand that question.";

        // Rule 1: "Which device brand has most records?"
        if (q.includes('brand') && (q.includes('most') || q.includes('top') || q.includes('highest'))) {
            const agg = await Telemetry.aggregate([
                { $group: { _id: '$device.brand', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 1 }
            ]);
            if (agg.length > 0) {
                result = agg[0];
                answer = `The brand with the most records is ${result._id} with ${result.count} documents.`;
            }
        }
        // Rule 2: "Total number of documents?" or "How many records?"
        else if (q.includes('total') || q.includes('how many')) {
            const count = await Telemetry.countDocuments();
            answer = `There are a total of ${count} records in the dataset.`;
            result = { count };
        }
        // Rule 3: "Which app state is most common?"
        else if (q.includes('app state') || q.includes('state')) {
            const agg = await Telemetry.aggregate([
                { $group: { _id: '$appState', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 1 }
            ]);
            if (agg.length > 0) {
                result = agg[0];
                answer = `The most common app state is '${result._id}', occurring ${result.count} times.`;
            }
        }
        // Rule 4: "What is the highest speed?"
        else if (q.includes('speed') && (q.includes('highest') || q.includes('max') || q.includes('fastest'))) {
            const agg = await Telemetry.aggregate([
                { $sort: { 'coords.speed': -1 } },
                { $limit: 1 },
                { $project: { speed: '$coords.speed', brand: '$device.brand', _id: 0 } }
            ]);
            if (agg.length > 0) {
                result = agg[0];
                answer = `The highest recorded speed is ${result.speed.toFixed(2)} (Device: ${result.brand}).`;
            }
        }

        res.status(200).json({
            success: true,
            query: question,
            answer,
            data: result
        });
    } catch (error) {
        next(error);
    }
};
