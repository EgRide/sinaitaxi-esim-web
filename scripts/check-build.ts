// Builds the site for the fake service, in its own folder (.next-check). The other checks run this build.
import { FAKE_BASE, start } from './fake/esim';
import { build } from './kit';

const main = async () => { const fake = await start(); console.log(`Building for ${FAKE_BASE}`); try { await build({ NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED: '1', NEXT_PUBLIC_HOURLY_URL: 'https://hourly.example.com', NEXT_PUBLIC_ACTIVITIES_URL: 'https://activities.example.com' }); } finally { await fake.close(); } process.exit(0); };
void main();
