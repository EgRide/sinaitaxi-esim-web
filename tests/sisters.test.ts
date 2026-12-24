import assert from 'node:assert/strict';
import { test } from 'node:test';

test('a sister site is linked only when its address is given, and only a safe one', async () => {
  process.env.NEXT_PUBLIC_HOURLY_URL = 'https://hourly.example.com/'; process.env.NEXT_PUBLIC_ACTIVITIES_URL = 'javascript:alert(1)'; delete process.env.NEXT_PUBLIC_TRANSFERS_URL;
  const { SISTERS } = await import('../src/site/info');
  assert.deepEqual(SISTERS, { transfers: null, hourly: 'https://hourly.example.com', activities: null });
});
