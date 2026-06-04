const { alpaca, send, handleError } = require("./_lib");

module.exports = async function handler(req, res) {
  try {
    const account = await alpaca("/v2/account");
    send(res, 200, { ok: true, account });
  } catch (error) {
    handleError(res, error);
  }
};
