fetch('http://localhost:5000/api/ai/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        query: "2 bedroom in ikeja under 1.5m",
        city: "Lagos"
    })
}).then(res => res.json()).then(data => {
    console.log("SUCCESS");
    console.log(JSON.stringify(data, null, 2));
}).catch(err => {
    console.log("ERROR");
    console.log(err);
});
