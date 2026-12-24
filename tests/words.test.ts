import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeNext } from '../src/site/safeNext';
import { countryName } from '../src/site/words';
import { eight, story } from '../src/site/guides';
import { said, isPaused } from '../src/buy/errors';

test('after signing in, only a page of this site can follow', () => {
  assert.equal(safeNext('/destinations/eg'), '/destinations/eg'); assert.equal(safeNext('/orders/a?t=b'), '/orders/a?t=b');
  for (const x of ['//evil.example', '/\\evil.example', 'https://evil.example', 'javascript:alert(1)', '', undefined, '/a\\b', '/a b']) assert.equal(safeNext(x), '/account', String(x));
});
test('a code that is not a country does not break a page', () => { assert.equal(countryName('EG'), 'Egypt'); assert.equal(countryName('nowhere'), 'nowhere'); });
test('without an answer from the service, no number is made up', () => { assert.doesNotMatch(JSON.stringify([eight(0), story(0)]), /\d+ destinations/); assert.match(JSON.stringify(eight(181)), /181 destinations/); });
test('an error never shows an address or a code to a customer', () => {
  assert.match(said(new Error('POST /v1/checkout → 502')), /could not reach/); assert.match(said(new TypeError('Failed to fetch')), /could not reach/); assert.equal(said(new Error('Your card was declined.')), 'Your card was declined.');
  assert.equal(isPaused('eSIM sales are unavailable right now.'), true); assert.equal(isPaused('Your card was declined.'), false);
});
