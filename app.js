const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const indexRoutes = require("./routes/index.routes");
const notFound = require("./middlewares/notFound.middleware");
const errorHandler = require("./middlewares/error.middleware");

const app = express();

app.use(
  cors({
    origin: [env.clientUrl, "http://localhost:3000"],
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => res.json({ success: true, message: "Readify API" }));
app.use("/api", indexRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;