require("dns").setServers(["8.8.8.8", "1.1.1.1"]);

const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");
const env = require("./config/env");

async function start() {
  await connectDB();

  const server = http.createServer(app);

  server.listen(env.port, () => {
    console.log(`🚀 Server running on http://localhost:${env.port}`);
    console.log(`🌍 Environment: ${env.nodeEnv}`);
    console.log(`🌐 DNS: 8.8.8.8, 1.1.1.1`);
  });

  const shutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down...`);
    server.close(() => process.exit(0));
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  process.on("unhandledRejection", (err) => {
    console.error("Unhandled rejection:", err);
    server.close(() => process.exit(1));
  });
}

start();