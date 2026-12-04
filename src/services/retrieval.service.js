const fs = require("fs");
const path = require("path");

const { tokenize, splitIntoChunks } = require("../utils/text.utils");

const KB_DIR = path.join(__dirname, "..", "..", "data", "knowledge_base");

let chunks = [];

// Crop identification
function detectCrop(query) {
  const q = query.toLowerCase();

  const crops = {
    wheat: ["wheat", "gehu", "gehun", "गेहूं", "गेंहूँ"],
    rice: ["rice", "paddy", "dhan", "धान", "चावल"],
    maize: ["maize", "corn", "makka", "मक्का"],
    potato: ["potato", "aloo", "आलू"],
    mustard: ["mustard", "sarson", "सरसों"],
    sugarcane: ["sugarcane", "ganna", "गन्ना"],
  };

  for (const [crop, words] of Object.entries(crops)) {
    if (words.some((word) => q.includes(word))) {
      return crop;
    }
  }

  return null;
}

// Knowledge base loading
function reloadKnowledgeBase() {
  chunks = [];

  fs.mkdirSync(KB_DIR, { recursive: true });

  const files = fs
    .readdirSync(KB_DIR)
    .filter((f) => f.toLowerCase().endsWith(".txt"));

  for (const file of files) {
    const content = fs.readFileSync(path.join(KB_DIR, file), "utf8");

    for (const text of splitIntoChunks(content)) {
      chunks.push({
        text,
        source: file,
        tokens: tokenize(text),
      });
    }
  }

  return {
    sources: files.length,
    chunks: chunks.length,
  };
}

// Check whether source belongs to crop
function matchesCrop(source, crop) {
  const name = source.toLowerCase();

  const aliases = {
    wheat: ["wheat", "gehun", "gehu"],
    rice: ["rice", "paddy", "dhan"],
    maize: ["maize", "corn", "makka"],
    potato: ["potato", "aloo"],
    mustard: ["mustard", "sarson"],
    sugarcane: ["sugarcane", "ganna"],
  };

  return aliases[crop].some((word) => name.includes(word));
}

// Retrieve relevant chunks
function retrieveRelevantChunks(query, topK = 4) {
  const qTokens = [...new Set(tokenize(query))];

  if (!qTokens.length) return [];

  const crop = detectCrop(query);

  let candidates = chunks;

  // Strict crop filtering
  if (crop) {
    candidates = chunks.filter((chunk) => matchesCrop(chunk.source, crop));
  }

  return candidates
    .map((chunk) => {
      const terms = new Set(chunk.tokens);

      const overlap = qTokens.filter((token) => terms.has(token)).length;

      const score =
        overlap / Math.sqrt(qTokens.length * Math.max(terms.size, 1));

      return {
        text: chunk.text,
        source: chunk.source,
        score,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

// List available sources
function listSources() {
  fs.mkdirSync(KB_DIR, { recursive: true });

  return fs
    .readdirSync(KB_DIR)
    .filter((f) => f.toLowerCase().endsWith(".txt"))
    .map((name) => ({
      name,
      bytes: fs.statSync(path.join(KB_DIR, name)).size,
    }));
}

reloadKnowledgeBase();

module.exports = {
  retrieveRelevantChunks,
  listSources,
  reloadKnowledgeBase,
};
