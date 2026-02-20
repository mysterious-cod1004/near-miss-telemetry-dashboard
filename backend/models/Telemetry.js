import mongoose from 'mongoose';

const telemetrySchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: String,
        required: true
    },
    organizationId: {
        type: String,
        required: true
    },
    appVersion: {
        type: String,
        required: true
    },
    appState: {
        type: String,
        required: true
    },
    coords: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
        accuracy: { type: Number },
        altitude: { type: Number },
        speed: { type: Number },
        heading: { type: Number }
    },
    device: {
        deviceId: { type: String, required: true },
        model: { type: String, required: true },
        brand: { type: String, required: true },
        systemName: { type: String, required: true },
        systemVersion: { type: String, required: true },
        buildId: { type: String },
        appBuildNumber: { type: String },
        isTablet: { type: Boolean, default: false }
    },
    createdAt: {
        type: Number,
        required: true
    },
    lastUpdated: {
        type: Number,
        required: true
    }
}, {
    timestamps: false // Using custom createdAt/lastUpdated numbers instead
});

// Create indexes to optimize dashboard analytics aggregations
telemetrySchema.index({ 'device.brand': 1 });
telemetrySchema.index({ 'device.model': 1 });
telemetrySchema.index({ appState: 1 });
telemetrySchema.index({ createdAt: -1 });
telemetrySchema.index({ 'coords.speed': 1 });

const Telemetry = mongoose.model('Telemetry', telemetrySchema);

export default Telemetry;
