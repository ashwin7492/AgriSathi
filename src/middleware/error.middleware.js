function notFound(req, res) {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.originalUrl}` });
}
function errorHandler(err, _req, res, _next) {
  if (err.name === "ZodError") {
    return res.status(400).json({ success: false, error: "Invalid request", details: err.errors });
  }
  const status = err.status || (err.code === "ECONNREFUSED" ? 503 : 500);
  res.status(status).json({ success: false, error: err.message || "Internal server error" });
}
module.exports = { notFound, errorHandler };