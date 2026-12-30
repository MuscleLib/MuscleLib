require('dotenv').config();
const express = require("express");

const DEFAULT_PORT = 3000;

function createApp({ apiUrl } = {}) {
  const app = express();

  // API_URL replaces public/js/config.js. Without it, the page uses the production API.
  if (apiUrl) {
    const address = new URL(apiUrl).href.replace(/\/+$/, "");
    app.get("/js/config.js", (req, res) => {
      res.type("application/javascript").set("Cache-Control", "no-store");
      res.send(`const apiBaseUrl = ${JSON.stringify(address)};\n`);
    });
  }

  app.use(express.static("public"));
  return app;
}

// Iniciando o servidor
if (require.main === module) {
  const port = process.env.PORT || DEFAULT_PORT;
  createApp({ apiUrl: process.env.API_URL }).listen(port, () => {
    console.log(`Site em http://localhost:${port}`);
  });
}

module.exports = { createApp };
