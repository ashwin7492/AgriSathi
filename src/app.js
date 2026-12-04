const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const apiRoutes = require("./routes/api.routes");
const { notFound, errorHandler } = require("./middleware/error.middleware");

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use("/api", apiRoutes);
app.use(notFound);
app.use(errorHandler);
module.exports = app;