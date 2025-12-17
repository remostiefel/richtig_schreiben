// Quick test with one example to verify the system works
import { analyzeSpelling } from './lib/analysis-engine';


async function quickTest() {
    console.log('Testing: "persone" → "Personen"');
    console.log('Expected: [G, A]\n');

    try {
        const result = await analyzeSpelling('Personen', 'persone');

        console.log('Result:');
        result.errors.forEach((error, idx) => {
            console.log(`${idx + 1}. [${error.category}] ${error.description}`);
            console.log(`   Korrektur: ${error.correction}`);
            console.log(`   Begründung: ${error.reasoning}\n`);
        });

        console.log(`Summary: ${result.summary}`);

        const categories = result.errors.map(e => e.category);
        console.log(`\nCategories found: ${categories.join(', ')}`);

        if (categories.includes('G') && categories.includes('A')) {
            console.log('✅ SUCCESS - Both G and A errors detected!');
        } else {
            console.log('❌ MISSING - Expected both G and A');
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

quickTest();
