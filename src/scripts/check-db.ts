import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { AreaIntelligence } from '../models/AreaIntelligence';
import { Neighborhood } from '../models/Neighborhood';
import { Property } from '../models/Property';

dotenv.config({ override: true });

async function verifyDb() {
    try {
        await mongoose.connect(process.env.MONGODB_URI as string);
        console.log('Connected to DB for Audit.\\n');

        const areas = await AreaIntelligence.find().lean();
        console.log(`[1] Total Areas in AreaIntelligence: ${areas.length} (Expected: 22)`);

        const invalidRunningCosts = areas.filter(a => !a.computed?.avgMonthlyRunningCost || a.computed.avgMonthlyRunningCost <= 0);
        console.log(`[2] Areas with invalid avgMonthlyRunningCost: ${invalidRunningCosts.length}`);
        if (invalidRunningCosts.length > 0) {
            console.log('Invalid Areas:', invalidRunningCosts.map(a => a.name).join(', '));
        }

        const areaNames = new Set(areas.map(a => a.name));

        const properties = await Property.find().lean();
        const unmappedPropertyAreas = new Set();

        properties.forEach(p => {
            if (!areaNames.has(p.area)) {
                unmappedPropertyAreas.add(p.area);
            }
        });

        console.log(`[3] Total Properties: ${properties.length}`);
        console.log(`[4] Properties with unmapped areas: ${unmappedPropertyAreas.size}`);

        if (unmappedPropertyAreas.size > 0) {
            console.log('Unmapped Areas found in properties:', Array.from(unmappedPropertyAreas).join(', '));
        }

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

verifyDb();
