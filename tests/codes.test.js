import test from "node:test";
import assert from "node:assert/strict";
import { createCode, isValidCode, normalizeCode } from "../lib/codes.js";

test("generated codes use 128 bits of uppercase hexadecimal", () => {
  const code = createCode();
  assert.equal(code.length, 32);
  assert.ok(isValidCode(code));
  assert.notEqual(code, createCode());
});

test("pasted codes are trimmed and case-insensitive", () => {
  assert.equal(normalizeCode("  abcdef0123456789abcdef0123456789 \n"), "ABCDEF0123456789ABCDEF0123456789");
  assert.ok(isValidCode(normalizeCode("  abcdef0123456789abcdef0123456789 \n")));
});

test("rejects malformed or incomplete codes", () => {
  assert.equal(isValidCode("ABC"), false);
  assert.equal(isValidCode("G".repeat(32)), false);
  assert.equal(isValidCode("A".repeat(33)), false);
});
