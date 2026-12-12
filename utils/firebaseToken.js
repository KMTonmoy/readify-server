const jwt = require("jsonwebtoken");
const env = require("../config/env");
const ApiError = require("./ApiError");

const CERT_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

let cache = { certs: null, expires: 0 };

async function loadCerts() {
  if (cache.certs && Date.now() < cache.expires) return cache.certs;

  let response;
  try {
    response = await fetch(CERT_URL);
  } catch {
    throw new ApiError(503, "Could not verify your login right now");
  }
  if (!response.ok) {
    throw new ApiError(503, "Could not verify your login right now");
  }

  const match = /max-age=(\d+)/.exec(response.headers.get("cache-control") || "");
  const ttl = match ? Number(match[1]) * 1000 : 60 * 60 * 1000;

  cache = { certs: await response.json(), expires: Date.now() + ttl };
  return cache.certs;
}

function isFirebaseToken(token) {
  const decoded = jwt.decode(token, { complete: true });
  return decoded?.header?.alg === "RS256";
}

async function verifyFirebaseIdToken(token) {
  const decoded = jwt.decode(token, { complete: true });
  const kid = decoded?.header?.kid;
  if (!kid) throw new ApiError(401, "Invalid or expired token");

  let certs = await loadCerts();
  if (!certs[kid]) {
    cache.expires = 0;
    certs = await loadCerts();
  }
  if (!certs[kid]) throw new ApiError(401, "Invalid or expired token");

  let payload;
  try {
    payload = jwt.verify(token, certs[kid], {
      algorithms: ["RS256"],
      audience: env.firebaseProjectId,
      issuer: `https://securetoken.google.com/${env.firebaseProjectId}`,
    });
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }

  if (!payload.sub || !payload.email) {
    throw new ApiError(401, "Invalid or expired token");
  }

  return {
    uid: payload.sub,
    email: String(payload.email).toLowerCase(),
    emailVerified: Boolean(payload.email_verified),
    name: payload.name,
    picture: payload.picture,
  };
}

module.exports = { verifyFirebaseIdToken, isFirebaseToken };