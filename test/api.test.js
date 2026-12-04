const test = require("node:test");
const assert = require("node:assert/strict");
const { splitIntoChunks, tokenize } = require("../src/utils/text.utils");

test("tokenize handles Roman and Devanagari words", () => {
  const tokens = tokenize("गेहूं wheat crop");
  assert.ok(tokens.includes("गेहूं"));
  assert.ok(tokens.includes("wheat"));
});

test("splitIntoChunks splits long paragraphs", () => {
  const chunks = splitIntoChunks("abcdefghij", 4);
  assert.deepEqual(chunks, ["abcd", "efgh", "ij"]);
});