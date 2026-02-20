import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import Telemetry from '../models/Telemetry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure we load env vars correctly whether run from /backend or from root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const MAX_BATCH_SIZE = 5000;

const seedDatabase = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

        if (!mongoUri) {
            console.error('❌ Error: MONGODB_URI or MONGO_URI is missing in environment variables.');
            process.exit(1);
        }

        console.log('Connecting to MongoDB...');
        await mongoose.connect(mongoUri);
        console.log('✅ MongoDB Connected.');

        const dataPath = path.resolve(__dirname, '../../data/data.json');
        if (!fs.existsSync(dataPath)) {
            console.error(`❌ Error: Data file not found at ${dataPath}`);
            process.exit(1);
        }

        console.log('Reading data.json...');
        const rawData = fs.readFileSync(dataPath, 'utf-8');
        const telemetryDocs = JSON.parse(rawData);

        if (!Array.isArray(telemetryDocs) || telemetryDocs.length === 0) {
            console.error('❌ Error: Data file is empty or not a valid JSON array.');
            process.exit(1);
        }

        console.log(`Found ${telemetryDocs.length} documents to parse.`);

        // Optional: clear out existing documents to prevent duplication and bloat in dev/seed stage
        console.log('Clearing existing Telemetry collection...');
        await Telemetry.deleteMany({});

        console.log(`Starting insertion in batches of ${MAX_BATCH_SIZE}...`);

        // Using efficient batching rather than creating 31k promises at once
        let insertedCount = 0;

        // Clean up MongoDB Extended JSON before inserting
        const cleanDocs = telemetryDocs.map(doc => {
            if (doc._id && doc._id.$oid) {
                // Mongoose can safely cast strings to ObjectId
                doc._id = doc._id.$oid;
            }
            return doc;
        });

        for (let i = 0; i < cleanDocs.length; i += MAX_BATCH_SIZE) {
            const batch = cleanDocs.slice(i, i + MAX_BATCH_SIZE);
            await Telemetry.insertMany(batch);
            insertedCount += batch.length;
            console.log(`Inserted ${insertedCount} / ${cleanDocs.length} documents...`);
        }

        console.log(`🎉 Success! Inserted a total of ${insertedCount} telemetry documents.`);

    } catch (error) {
        console.error(`❌ Error seeding database: ${error.message}`);
        process.exit(1);
    } finally {
        // Ensure the connection is always closed properly
        await mongoose.disconnect();
        console.log('MongoDB connection closed.');
        process.exit(0); // Exit process successfully
    }
};

seedDatabase();
