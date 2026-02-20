import express from 'express';
import {
    getDeviceBrandDistribution,
    getDeviceModelDistribution,
    getAppStateDistribution,
    getLocationTrends,
    getTimeDistribution,
    getSpeedDistribution
} from '../controllers/analyticsController.js';
import { askAiEndpoint } from '../controllers/askController.js';

const router = express.Router();

// Dashboard Analytics Routes
// Aggregation pipelines keep data transfer minimal
router.get('/dashboard/device-brand', getDeviceBrandDistribution);
router.get('/dashboard/device-model', getDeviceModelDistribution);
router.get('/dashboard/app-state', getAppStateDistribution);
router.get('/dashboard/location-trend', getLocationTrends);
router.get('/dashboard/time-distribution', getTimeDistribution);
router.get('/dashboard/speed-distribution', getSpeedDistribution);

// NLP Ask Endpoint
router.post('/ask', askAiEndpoint);

export default router;
