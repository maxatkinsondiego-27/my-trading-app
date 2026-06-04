const ALPACA_BASE_URL = process.env.ALPACA_BASE_URL || "https://paper-api.alpaca.markets";
const ALPACA_DATA_BASE_URL = process.env.ALPACA_DATA_BASE_URL || "https://data.alpaca.markets";

function headers() {
  const key = process.env.ALPACA_API_KEY_ID;
  const secret = process.env.ALPACA_API_SECRET_KEY;

  if (!key || !secret || key.includes("your-") || secret.includes("your-")) {
    throw new Error("Alpaca paper API keys are not configured in Vercel Environment Variables.");
  }

  return {
    "APCA-API-KEY-ID": key,
    "APCA-API-SECRET-KEY": secret,
    "Content-Type": "application/json"
  };
}

async function alpaca(path, options = {}) {
  const response = await fetch(`${ALPACA_BASE_URL}${path}`, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) }
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || data?.error || `Alpaca error ${response.status}`);
  }
  return data;
}

async function alpacaData(path) {
  const response = await fetch(`${ALPACA_DATA_BASE_URL}${path}`, { headers: headers() });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || data?.error || `Alpaca data error ${response.status}`);
  }
  return data;
}

function send(res, status, body) {
  res.status(status).json(body);
}

function handleError(res, error) {
  send(res, 400, { ok: false, error: error.message || "Unknown error" });
}

module.exports = { alpaca, alpacaData, send, handleError };
