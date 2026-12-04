const router = require("express").Router();
const { z } = require("zod");

const {
  understandQuestion,
  generateGroundedAnswer,
} = require("../services/agri.service");

const { checkOllama } = require("../services/ollama.service");

const questionSchema = z.object({
  question: z.string().trim().min(2).max(2000),
});

const answerSchema = questionSchema.extend({
  language: z.string().trim().max(40).default("same language as the question"),
});

// Health check
router.get("/health", async (_req, res) => {
  const ai = await checkOllama();

  res.json({
    status: ai.connected ? "ok" : "degraded",
    app: "AgriSathi",
    ai,
    knowledgeBase: {
      sources: 0,
      chunks: 0,
    },
  });
});

// Understand farmer question
router.post("/understand", async (req, res, next) => {
  try {
    const { question } = questionSchema.parse(req.body);

    const result = await understandQuestion(question);

    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
});

// Direct local Ollama answer
router.post("/answer", async (req, res, next) => {
  try {
    const { question, language } = answerSchema.parse(req.body);

    // No retrieval. Directly call local Ollama.
    const result = await generateGroundedAnswer({
      question,
      language,
      chunks: [],
    });

    res.json({
      success: true,
      data: {
        ...result,
        sources: [],
      },
    });
  } catch (err) {
    next(err);
  }
});

// Keep existing frontend endpoints compatible
router.get("/sources", (_req, res) => {
  res.json({
    success: true,
    data: [],
  });
});

router.post("/sources/reload", (_req, res) => {
  res.json({
    success: true,
    data: {
      sources: 0,
      chunks: 0,
    },
  });
});

module.exports = router;
