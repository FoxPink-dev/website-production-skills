import test from 'node:test';
import assert from 'node:assert/strict';
import { formatBookingDate } from '../src/booking/confirm.mjs';

test('formats December correctly', () => {
  assert.equal(formatBookingDate(new Date(2026, 11, 24)), '2026-12-24');
});
test('formats January correctly', () => {
  assert.equal(formatBookingDate(new Date(2027, 0, 5)), '2027-01-05');
});
