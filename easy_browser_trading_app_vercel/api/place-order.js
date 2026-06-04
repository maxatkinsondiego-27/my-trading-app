const { alpaca, send, handleError } = require("./_lib");

module.exports = async function handler(req, res) {
  try {
    if (req.method !== "POST") throw new Error("Use POST.");

    if (process.env.ENABLE_ORDER_PLACEMENT !== "true") {
      throw new Error("Order placement is disabled. Set ENABLE_ORDER_PLACEMENT=true in Vercel only after testing paper trading.");
    }

    const { side, symbol, notional, orderType, limitPrice, confirmText } = req.body || {};
    const cleanSymbol = String(symbol || "").toUpperCase().trim();
    const dollars = Number(notional || 0);
    const max = Number(process.env.MAX_ORDER_DOLLARS || 100);

    if (confirmText !== "CONFIRM") throw new Error("Type CONFIRM before placing an order.");
    if (!["buy", "sell"].includes(side)) throw new Error("Side must be buy or sell.");
    if (!cleanSymbol) throw new Error("Symbol is required.");
    if (!dollars || dollars <= 0) throw new Error("Dollar amount is required.");
    if (dollars > max) throw new Error(`Order is above MAX_ORDER_DOLLARS=${max}.`);

    const body = {
      symbol: cleanSymbol,
      side,
      type: orderType || "market",
      time_in_force: "day",
      notional: String(dollars)
    };

    if (body.type === "limit") {
      if (!Number(limitPrice)) throw new Error("Limit order needs limit price.");
      body.limit_price = String(Number(limitPrice));
    }

    const placed = await alpaca("/v2/orders", {
      method: "POST",
      body: JSON.stringify(body)
    });

    send(res, 200, { ok: true, placed });
  } catch (error) {
    handleError(res, error);
  }
};
