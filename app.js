const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const indexRoutes = require("./routes/index.routes");
const notFound = require("./middlewares/notFound.middleware");
const errorHandler = require("./middlewares/error.middleware");

const app = express();

// CORS configuration
const allowedOrigins = [
  env.clientUrl,
  "http://localhost:3000",
  "https://readifys-book.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.indexOf(origin) === -1) {
        const msg = `The CORS policy for this site does not allow access from the specified Origin.`;
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => res.json({ success: true, message: "Readify API" }));
app.use("/api", indexRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
