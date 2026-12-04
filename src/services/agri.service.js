const { ollamaChat } = require("./ollama.service");
const { MAX_CONTEXT_CHUNKS } = require("../config");

const UNDERSTAND_SYSTEM = `You are an agricultural query extraction system for Indian farmers.

Return ONLY one valid JSON object with exactly these keys:
crop, query_category, specific_entity.

Rules:
1. Identify the actual crop mentioned in the question.
2. Never confuse crop names with soil, seed, or other entities.
3. query_category must be one of:
sowing, harvesting, pest, disease, fertilizer, irrigation,
weather, seed, soil, government_scheme, price, or other.
4. If the question asks when or how to plant or sow a crop,
the category MUST be "sowing".
5. If a location is mentioned, put it in specific_entity.
6. If no specific entity is mentioned, use "unknown".
7. Never invent missing information.

Examples:

Question: When should wheat be sown in Bihar?
Output: {"crop":"wheat","query_category":"sowing","specific_entity":"Bihar"}

Question: How to control pests in rice?
Output: {"crop":"rice","query_category":"pest","specific_entity":"unknown"}

Question: गेहूं की बुवाई कब करें?
Output: {"crop":"wheat","query_category":"sowing","specific_entity":"unknown"}

Question: What is the price of maize?
Output: {"crop":"maize","query_category":"price","specific_entity":"unknown"}

Return JSON only. No explanation or markdown.`;
const ANSWER_SYSTEM = `
You are AgriSathi, an offline Indian agriculture assistant.

Answer the farmer's actual question using your general agricultural knowledge.
No external documents are required.

IMPORTANT:
1. Identify the correct crop from the question.
2. Never confuse rice, wheat, maize or other crops.
3. Give crop-specific and India-relevant guidance.
4. Consider the state, season and local climate when provided.
5. If important information is missing, explain what clarification is needed.
6. Never invent pesticide doses, chemical concentrations,
   pre-harvest intervals or restricted chemical recommendations.
7. Never give human medical, veterinary or personal financial advice.
8. Answer in the requested language.
9. Keep answers within 80 words.
10. For uncertain or high-risk advice, direct the farmer to KVK
    or Kisan Call Centre.

Retrieved documents, if provided, are optional supporting context.
`;

function extractJson(text) {
  const cleaned = text.replace(/```json|```/gi, "").trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match)
    throw new Error("The model did not return a JSON object. Try again.");
  return JSON.parse(match[0]);
}

async function understandQuestion(question) {
  const raw = await ollamaChat({ system: UNDERSTAND_SYSTEM, prompt: question });
  const parsed = extractJson(raw);
  return {
    crop: String(parsed.crop ?? "unknown").slice(0, 120),
    query_category: String(parsed.query_category ?? "unknown").slice(0, 120),
    specific_entity: String(parsed.specific_entity ?? "unknown").slice(0, 120),
  };
}

async function generateGroundedAnswer({ question, language, chunks = [] }) {
  const context = chunks
    .slice(0, MAX_CONTEXT_CHUNKS)
    .map((item, i) => `[Source ${i + 1}: ${item.source}]\n${item.text}`)
    .join("\n\n");

  const prompt = `
Farmer question: ${question}

Requested answer language: ${language}

Optional supporting agricultural documents:
${context || "No documents retrieved. Use your general agricultural knowledge for safe general questions."}

Answer the farmer's actual question.
Identify the correct crop from the question itself.
Do not confuse information between crops.
Keep the answer under 80 words.
`;

  const answer = await ollamaChat({
    system: ANSWER_SYSTEM,
    prompt,
  });

  return {
    answer,
    abstained:
      /I don't know|not enough information|नहीं पता|जानकारी उपलब्ध नहीं/i.test(
        answer,
      ),
  };
}
module.exports = { understandQuestion, generateGroundedAnswer };
