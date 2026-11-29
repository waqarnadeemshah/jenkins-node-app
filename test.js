
const fs = require('fs');

function greet(name) {
    return `Hello ${name}, welcome to Jenkins CI/CD!`;
}

const testCases = [
    {
        name: 'Greeting test',
        run: () => {
            const result = greet('Waqar');
            if (result !== 'Hello Waqar, welcome to Jenkins CI/CD!') {
                throw new Error('Greeting output is incorrect');
            }
        }
    }
];

let passed = 0;
let failed = 0;

let testResults = '';

for (const test of testCases) {
    try {
        test.run();
        passed++;

        testResults += `    <testcase name="${test.name}" classname="NodeApp" />\n`;
        console.log(`PASS: ${test.name}`);
    } catch (error) {
        failed++;

        testResults += `    <testcase name="${test.name}" classname="NodeApp">\n`;
        testResults += `      <failure message="${error.message}" />\n`;
        testResults += `    </testcase>\n`;

        console.log(`FAIL: ${test.name}`);
    }
}

const xmlReport = `<?xml version="1.0" encoding="UTF-8"?>
<testsuite name="Node.js Tests" tests="${passed + failed}" failures="${failed}" errors="0" skipped="0">
${testResults}</testsuite>`;

if (!fs.existsSync('reports')) {
    fs.mkdirSync('reports');
}

fs.writeFileSync('reports/junit.xml', xmlReport);

console.log(`Tests: ${passed + failed}, Passed: ${passed}, Failed: ${failed}`);

if (failed > 0) {
    process.exit(1);
}
