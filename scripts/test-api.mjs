import fetch from 'node-fetch';

async function testAnalysisAPI() {
    console.log('🚀 Starting API Test...');
    const BASE_URL = 'http://localhost:3002';

    try {
        // 1. Create a Student
        console.log('👤 Creating test student...');
        const studentRes = await fetch(`${BASE_URL}/api/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firstName: 'Test',
                lastName: 'Student',
                grade: '3a'
            })
        });

        if (!studentRes.ok) {
            throw new Error(`Failed to create student: ${await studentRes.text()}`);
        }

        const student = await studentRes.json();
        console.log(`✅ Student created: ${student.firstName} ${student.lastName} (${student.id})`);

        // 2. Run Analysis
        const payload = {
            studentId: student.id,
            spellingEntries: [
                { targetWord: 'Koffer', writtenWord: 'Kofer' }, // K3 error
                { targetWord: 'Hund', writtenWord: 'Hunt' },   // K2 error
                { targetWord: 'Fahrrad', writtenWord: 'Varat' } // K1 error
            ]
        };

        console.log('📡 Sending analysis request...');
        console.log('📦 Payload:', JSON.stringify(payload, null, 2));

        const response = await fetch(`${BASE_URL}/api/analysis`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ API Error (${response.status}):`, errorText);
            return;
        }

        const data = await response.json();
        console.log('✅ Success! Response:', data);
        console.log('🎉 Analysis Session ID:', data.sessionId);
        console.log(`👉 Check the report at: ${BASE_URL}/students/${student.id}/report/${data.sessionId}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

testAnalysisAPI();
