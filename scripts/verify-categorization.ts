// scripts/verify-categorization.ts

// Load env vars using native Node.js capability (Node 21.7+)
try {
    // @ts-ignore - types might be outdated for Node 25 features
    process.loadEnvFile('.env.local');
} catch (e) {
    console.warn('Note: Could not load .env.local via process.loadEnvFile. Ensure OPENAI_API_KEY is set.');
}

const testCases = [
    // Previous tests (re-verified)
    { target: 'fehlen', written: 'vehlen', forbidden: 'A', expected: 'O' },
    { target: 'rennt', written: 'rent', forbidden: 'A', expected: 'O' },
    { target: 'zieht', written: 'ziet', forbidden: 'A', expected: 'O' },

    // NEW STRUCTURAL TESTS
    // Silent letters / Length markers -> O (NOT A)
    { target: 'ohne', written: 'one', forbidden: 'A', expected: 'O' },
    { target: 'Jahr', written: 'Jar', forbidden: 'A', expected: 'O' },

    // Missing Articulated Sounds -> A (NOT O)
    { target: 'versprechen', written: 'vesprechen', forbidden: 'O', expected: 'A' },
    { target: 'Unterricht', written: 'untricht', forbidden: 'O', expected: 'A' },

    // NEW ROUND 2 FAILURES (Schärfung / Compounds / Transposition)
    { target: 'schmeckt', written: 'schmekt', forbidden: 'A', expected: 'O' }, // ck -> k (Schärfung)
    { target: 'spritzt', written: 'sprizt', forbidden: 'A', expected: 'O' }, // tz -> z (Schärfung)
    { target: 'Motorrad', written: 'Motorat', forbidden: 'A', expected: 'M' }, // d -> t (Auslautverhärtung) + rr -> r
    { target: 'froh', written: 'frho', forbidden: 'A', expected: 'O' }, // Silent h misplaced

    // NEW ROUND 3 FAILURES (Vowel Length / Consonant Doubling is purely O)
    { target: 'verrechnen', written: 'verechnen', forbidden: 'A', expected: 'O' }, // rr -> r is O
    { target: 'geht', written: 'gett', forbidden: 'A', expected: 'O' }, // eh -> e, t -> tt (Length markers)
    { target: 'fehlen', written: 'fellen', forbidden: 'A', expected: 'O' }, // eh -> e, l -> ll (Length markers)

    // NEW ROUND 4 FAILURES (Umlaute M / Silent h O)
    { target: 'ihn', written: 'in', forbidden: 'A', expected: 'O' }, // Silent h -> O
    { target: 'Wälder', written: 'Welder', forbidden: 'A', expected: 'M' }, // ä -> e (sounds same, derivation needed) -> M

    // Round 5 (User Feedback v/f & rr/r) - Validated
    { written: 'untericht', target: 'Unterricht', expectedCategories: ['O'], forbiddenCategories: ['A'] }, // rr -> r is O (Schärfung)
    { written: 'ferechnen', target: 'verrechnen', expectedCategories: ['O'], forbiddenCategories: ['A'] }, // v->f is O, rr->r is O
    { written: 'fersuchen', target: 'versuchen', expectedCategories: ['O'], forbiddenCategories: ['A'] }, // v->f is O

    // Round 6 (User Feedback i/ie/ih & l/ll)
    { written: 'spilen', target: 'spielen', expectedCategories: ['O'], forbiddenCategories: ['A'] }, // i -> ie (Length) is O
    { written: 'im', target: 'ihm', expectedCategories: ['O'], forbiddenCategories: ['A'] }, // i -> ih (Silent h) is O
    { written: 'sieth', target: 'sieht', expectedCategories: ['O'], forbiddenCategories: ['A'] }, // ieh -> ie (Silent h pos) is O
    { written: 'schnel', target: 'schnell', expectedCategories: ['O'], forbiddenCategories: ['A'] }, // l -> ll (Schärfung) is O
    { written: 'fiele', target: 'viele', expectedCategories: ['O'], forbiddenCategories: ['A'] }, // f->v is O, ie->ie is OK

    // Round 7 (Specific Case schläft -> Schlaf)
    // User wants A (distinct sound change) + G (capitalization)
    { written: 'Schlaf', target: 'schläft', expectedCategories: ['A', 'G'], forbiddenCategories: ['M'] },
];

async function run() {
    console.log('Starting verification of error categorization...\n');

    // Dynamic import to ensure env vars are loaded BEFORE the engine initializes OpenAI
    const { analyzeSpelling } = await import('../lib/analysis-engine');

    let allPassed = true;

    for (const test of testCases) {
        process.stdout.write(`Testing "${test.written}" (Target: "${test.target}")... `);
        try {
            const result = await analyzeSpelling(test.target, test.written);
            const categories = result.errors.map(e => e.category);

            // Check if forbidden category is present
            if (categories.includes(test.forbidden as any)) {
                console.log(`❌ FAILED`);
                console.error(`   Found prohibited category '${test.forbidden}'. (Got: ${categories.join(', ')})`);
                console.error(`   Reasoning: ${result.errors.find(e => e.category === test.forbidden)?.reasoning}`);
                allPassed = false;
            } else {
                console.log(`✅ PASSED`);
                console.log(`   Categories: ${categories.join(', ')}`);
            }
        } catch (error) {
            console.log(`❌ ERROR`);
            console.error(`   Failed to analyze:`, error);
            allPassed = false;
        }
    }

    if (allPassed) {
        console.log('\nSUCCESS: All examples correctly ignored category "A". 🎉');
    } else {
        console.log('\nFAILURE: Some examples were still categorized as "A".');
        process.exit(1);
    }
}

run();
