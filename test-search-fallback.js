const axios = require('axios');
axios.post('http://localhost:5000/api/ai/search', {
    query: "2 bedroom in ikeja exactly 1m",
    city: "Lagos"
}).then(res => {
    console.log("SUCCESS");
    console.log(JSON.stringify(res.data, null, 2));
}).catch(err => {
    console.error("FAIL", err.response ? err.response.data : err.message);
});
