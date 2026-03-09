const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        const AreaIntelligence = mongoose.model('AreaIntelligence', new mongoose.Schema({ name: String, city: String }, { strict: false }));

        // Simulate req.params
        const name = "Ikeja (non-GRA)";
        const city = "Lagos";
        const decodedName = decodeURIComponent(name);

        const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        console.log("Escaped name:", escapeRegex(decodedName));

        // Original Query
        const q1 = {
            name: { $regex: new RegExp(`^${escapeRegex(decodedName)}$`, 'i') },
            city: { $regex: new RegExp(`^${escapeRegex(city)}$`, 'i') }
        };
        const res1 = await AreaIntelligence.findOne(q1);
        console.log("Result 1 (new RegExp with $regex):", res1 ? res1.name : 'Not Found');

        // Alternative Query
        const q2 = {
            name: { $regex: `^${escapeRegex(decodedName)}$`, $options: 'i' },
            city: { $regex: `^${escapeRegex(city)}$`, $options: 'i' }
        };
        const res2 = await AreaIntelligence.findOne(q2);
        console.log("Result 2 (string with $regex and $options):", res2 ? res2.name : 'Not Found');

        process.exit(0);
    })
    .catch(console.error);
