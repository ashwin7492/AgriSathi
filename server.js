require("dotenv").config();
const app = require("./src/app");
const { PORT } = require("./src/config");

app.listen(PORT, () => {
  console.log(`AgriSathi API running at http://localhost:${PORT}`);
  console.log(`Web app: http://localhost:${PORT}`);
});