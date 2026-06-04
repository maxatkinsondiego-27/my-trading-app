const { alpaca, send, handleError } = require("./_lib");

module.exports = async function handler(req, res) {
  try {
    const positions = await alpaca("/v2/positions");
    send(res, 200, { ok: true, positions });
  } catch (error) {
    handleError(res, error);
  }
};
