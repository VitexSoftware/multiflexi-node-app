// multiflexi CLI app
const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');
const fetch = require('node-fetch');

const APP_SCHEMA_URL = 'https://raw.githubusercontent.com/VitexSoftware/php-vitexsoftware-multiflexi-core/refs/heads/main/multiflexi.app.schema.json';
const REPORT_SCHEMA_URL = 'https://raw.githubusercontent.com/VitexSoftware/php-vitexsoftware-multiflexi-core/refs/heads/main/multiflexi.report.schema.json';
const APP_JSON_DIR = path.join(__dirname, '../multiflexi');

async function fetchSchema(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch schema: ${url}`);
    return await res.json();
}

function getAppJsonFiles(dir) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter(f => f.endsWith('.app.json'))
        .map(f => path.join(dir, f));
}

async function validateFiles(files, schema) {
    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    let allValid = true;
    for (const file of files) {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'));
        const valid = validate(data);
        if (!valid) {
            allValid = false;
            console.error(`Validation failed for ${file}:`, validate.errors);
        } else {
            console.log(`Valid: ${file}`);
        }
    }
    return allValid;
}

async function main() {
    // Read config from env
    const reportPath = process.env.REPORT_PATH || path.join(__dirname, '../report.json');
    // Validate app.json files
    const appSchema = await fetchSchema(APP_SCHEMA_URL);
    const appFiles = getAppJsonFiles(APP_JSON_DIR);
    console.log('Validating multiflexi/*.app.json files...');
    const appsValid = await validateFiles(appFiles, appSchema);
    // Produce report
    const report = {
        generatedAt: new Date().toISOString(),
        status: appsValid ? 'success' : 'failure',
        filesChecked: appFiles.length,
        filesValid: appsValid
    };
    // Validate report
    const reportSchema = await fetchSchema(REPORT_SCHEMA_URL);
    const ajv = new Ajv();
    const validateReport = ajv.compile(reportSchema);
    if (!validateReport(report)) {
        console.error('Report does not conform to schema:', validateReport.errors);
        process.exit(2);
    }
    // Write report
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log('Report written to', reportPath);
}

main().catch(e => {
    console.error('Error:', e);
    process.exit(1);
});

const express = require('express');
const { setRoutes } = require('./routes/index');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Set up routes
setRoutes(app);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});