const { execSync } = require('child_process');
const fs = require('fs');

const envLocal = fs.readFileSync('.env.local', 'utf8');
const lines = envLocal.split('\n');

for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || !trimmed.includes('=')) continue;

    const idx = trimmed.indexOf('=');
    const key = trimmed.slice(0, idx);
    const value = trimmed.slice(idx + 1);

    console.log(`Adding ${key} to Vercel...`);
    try {
        execSync(`npx vercel env rm ${key} production preview development --yes`, { stdio: 'ignore' });
    } catch (e) { } // ignore if doesn't exist

    execSync(`npx vercel env add ${key} production preview development`, { input: value, stdio: 'inherit' });
}
console.log('All environment variables uploaded successfully.');
