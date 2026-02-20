import Telemetry from '../models/Telemetry.js';

// @desc    Get device brand distribution
// @route   GET /api/dashboard/device-brand
export const getDeviceBrandDistribution = async (req, res, next) => {
    try {
        const data = await Telemetry.aggregate([
            { $group: { _id: '$device.brand', count: { $sum: 1 } } },
            { $project: { name: '$_id', value: '$count', _id: 0 } },
            { $sort: { value: -1 } }
        ]);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

// @desc    Get device model distribution
// @route   GET /api/dashboard/device-model
export const getDeviceModelDistribution = async (req, res, next) => {
    try {
        const data = await Telemetry.aggregate([
            { $group: { _id: '$device.model', count: { $sum: 1 } } },
            { $project: { name: '$_id', value: '$count', _id: 0 } },
            { $sort: { value: -1 } },
            { $limit: 10 } // Top 10 models for clean UI
        ]);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

// @desc    Get app state distribution (active, background, etc)
// @route   GET /api/dashboard/app-state
export const getAppStateDistribution = async (req, res, next) => {
    try {
        const data = await Telemetry.aggregate([
            { $group: { _id: '$appState', count: { $sum: 1 } } },
            { $project: { name: '$_id', value: '$count', _id: 0 } }
        ]);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

// @desc    Get location trends (heatmap or clustered points)
// @route   GET /api/dashboard/location-trend
export const getLocationTrends = async (req, res, next) => {
    try {
        // Only return required coordinates, limiting dataset to prevent massive payload
        // Ideally we'd use $geoNear or bounding box, but we'll limit latest points here.
        const data = await Telemetry.aggregate([
            { $sort: { createdAt: -1 } },
            { $limit: 1000 },
            {
                $project: {
                    _id: 0,
                    lat: '$coords.latitude',
                    lng: '$coords.longitude',
                    speed: '$coords.speed'
                }
            }
        ]);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

// @desc    Get time distribution (events over time)
// @route   GET /api/dashboard/time-distribution
export const getTimeDistribution = async (req, res, next) => {
    try {
        // Grouping by day (converting ms timestamp to date string)
        // Note: Assuming createdAt is milliseconds
        const data = await Telemetry.aggregate([
            {
                $project: {
                    dateString: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: { $toDate: '$createdAt' }
                        }
                    }
                }
            },
            {
                $group: {
                    _id: '$dateString',
                    count: { $sum: 1 }
                }
            },
            { $project: { date: '$_id', count: 1, _id: 0 } },
            { $sort: { date: 1 } }
        ]);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

// @desc    Get speed distribution histogram
// @route   GET /api/dashboard/speed-distribution
export const getSpeedDistribution = async (req, res, next) => {
    try {
        // Bucket speeds (e.g. 0-20, 20-40, 40-60, etc.)
        const data = await Telemetry.aggregate([
            {
                $bucket: {
                    groupBy: '$coords.speed',
                    boundaries: [0, 20, 40, 60, 80, 100, 120, 150],
                    default: '150+',
                    output: { count: { $sum: 1 } }
                }
            },
            {
                $project: { range: '$_id', count: 1, _id: 0 }
            }
        ]);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};
