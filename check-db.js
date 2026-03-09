const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        const AreaIntelligence = mongoose.model('AreaIntelligence', new mongoose.Schema({ name: String }, { strict: false }));
        const all = await AreaIntelligence.find({}, 'name').exec();
        console.log("ALL NAMES: ", all.map(a => a.name));
        process.exit(0);
    })
    .catch(console.error);
