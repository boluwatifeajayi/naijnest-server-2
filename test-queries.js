// Use native fetch in Node 18+
async function testQuery(queryDesc, query) {
    console.log(`\n========================================`);
    console.log(`TESTING: ${queryDesc}`);
    console.log(`Query: "${query}"`);
    console.log(`========================================`);

    try {
        const res = await fetch('http://localhost:5000/api/ai/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, city: query.toLowerCase().includes('abuja') || query.toLowerCase().includes('maitama') ? 'Abuja' : 'Lagos' })
        });
        const data = await res.json();

        console.log(`Fallback triggered: ${data.data.fallback}`);
        if (data.data.fallback) {
            console.log(`Fallback type: ${data.data.fallbackType}`);
            console.log(`Fallback message: ${data.data.fallbackMessage}`);
        }
        console.log(`Results found: ${data.data.total}`);
        if (data.data.results.length > 0) {
            console.log(`Top result: ${data.data.results[0].title} - ₦${data.data.results[0].price}`);
        }
    } catch (err) {
        console.error("FAIL", err);
    }
}

async function runTests() {
    await testQuery('1. Normal Query', '2 bedroom flat in Ikeja under 1.5m');
    await testQuery('2. Impossible Budget (Relax Price Fallback expected)', '3 bed duplex in banana island under 500k');
    await testQuery('3. Missing Area/Normal', 'selfcon in yaba');
    await testQuery('4. Different City strict parameters', '4 bedroom house for sale in Maitama');
}

runTests();
