const { alpacaData, send, handleError } = require("./_lib");

module.exports = async function handler(req, res) {
  try {
    if (req.method !== "POST") throw new Error("Use POST.");

    const { side, symbol, notional, orderType, limitPrice } = req.body || {};
    const cleanSymbol = String(symbol || "").toUpperCase().trim();
    const dollars = Number(notional || 0);
    const max = Number(process.env.MAX_ORDER_DOLLARS || 100);

    if (!["buy", "sell"].includes(side)) throw new Error("Side must be buy or sell.");
    if (!cleanSymbol) throw new Error("Symbol is required.");
    if (!dollars || dollars <= 0) throw new Error("Dollar amount is required.");
    if (dollars > max) throw new Error(`Order is above MAX_ORDER_DOLLARS=${max}.`);
    if (orderType === "limit" && !Number(limitPrice)) throw new Error("Limit order needs limit price.");

    const data = await alpacaData(`/v2/stocks/${encodeURIComponent(cleanSymbol)}/quotes/latest?feed=iex`);
    const q = data.quote;
    if (!q) throw new Error(`No quote returned for ${cleanSymbol}.`);

    const bid = Number(q.bp || 0);
    const ask = Number(q.ap || 0);
    const price = Number((bid && ask ? (bid + ask) / 2 : ask || bid).toFixed(4));
    const estimatedShares = Number((dollars / price).toFixed(6));

    send(res, 200, {
      ok: true,
      previewOnly: true,
      order: {
        side,
        symbol: cleanSymbol,
        orderType,
        notional: dollars,
        limitPrice: orderType === "limit" ? Number(limitPrice) : null,
        estimatedPrice: price,
        estimatedShares
      },
      safety: {
        orderPlacementEnabled: process.env.ENABLE_ORDER_PLACEMENT === "true",
        maxOrderDollars: max,
        confirmTextRequired: "CONFIRM"
      }
    });
  } catch (error) {
    handleError(res, error);
  }
};
