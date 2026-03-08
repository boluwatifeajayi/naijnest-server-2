fetch('http://localhost:5000/api/ai/price-check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        area: "Ikeja",
        city: "Lagos",
        propertyType: "selfcon",
        bedrooms: 1,
        price: 2000005,
        listingType: "rent"
    })
}).then(res => res.json()).then(data => {
    console.log("SUCCESS");
    console.log(JSON.stringify(data, null, 2));
}).catch(err => {
    console.log("ERROR");
    console.log(err);
});
