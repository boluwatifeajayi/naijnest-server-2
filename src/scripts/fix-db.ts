import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Property } from '../models/Property';

dotenv.config({ override: true });

async function fixDb() {
    try {
        await mongoose.connect(process.env.MONGODB_URI as string);

        let res = await Property.updateMany({ area: 'Ikoyi (including Banana Island)' }, { $set: { area: 'Ikoyi' } });
        console.log('Fixed Ikoyi (including Banana Island) -> Ikoyi:', res.modifiedCount);

        res = await Property.updateMany({ area: 'Ajah/Sangotedo axis' }, { $set: { area: 'Ajah / Sangotedo' } });
        console.log('Fixed Ajah/Sangotedo axis -> Ajah / Sangotedo:', res.modifiedCount);

        res = await Property.updateMany({ area: 'Ikeja (GRA)' }, { $set: { area: 'Ikeja GRA' } });
        console.log('Fixed Ikeja (GRA) -> Ikeja GRA:', res.modifiedCount);

    } catch (e) { console.error(e); }
    finally { mongoose.disconnect(); process.exit(0); }
}
fixDb();
