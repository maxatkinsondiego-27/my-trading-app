const { alpaca, send, handleError } = require("./_lib");

module.exports = async function handler(req, res) {
  try {
    const orders = await alpaca("/v2/orders?status=all&limit=25");
    send(res, 200, { ok: true, orders });
  } catch (error) {
    handleError(res, error);
  }
};
