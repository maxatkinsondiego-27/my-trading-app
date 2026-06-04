const { alpacaData, send, handleError } = require("./_lib");

module.exports = async function handler(req, res) {
  try {
    const symbol = String(req.query.symbol || "AAPL").toUpperCase().trim();
    const data = await alpacaData(`/v2/stocks/${encodeURIComponent(symbol)}/quotes/latest?feed=iex`);
    const q = data.quote;
    if (!q) throw new Error(`No quote returned for ${symbol}.`);

    const bid = Number(q.bp || 0);
    const ask = Number(q.ap || 0);
    const price = bid && ask ? (bid + ask) / 2 : ask || bid;

    send(res, 200, {
      ok: true,
      symbol,
      bid,
      ask,
      price: Number(price.toFixed(4)),
      timestamp: q.t
    });
  } catch (error) {
    handleError(res, error);
  }
};
