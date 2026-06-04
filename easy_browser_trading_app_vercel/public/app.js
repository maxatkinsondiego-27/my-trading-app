let side = "buy";
const $ = (id) => document.getElementById(id);

function show(id, value) {
  $(id).textContent = typeof value === "string" ? value : JSON.stringify(value, null, 2);
}
function money(value) {
  return Number(value || 0).toLocaleString("en-US", { style: "currency", currency: "USD" });
}
async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json();
  if (!response.ok || data.ok === false) throw new Error(data.error || "Request failed");
  return data;
}
function orderPayload() {
  const payload = {
    side,
    symbol: $("symbol").value.trim().toUpperCase(),
    orderType: $("orderType").value,
    notional: Number($("notional").value || 0),
    confirmText: $("confirmText").value.trim()
  };
  const lp = Number($("limitPrice").value || 0);
  if (payload.orderType === "limit" && lp > 0) payload.limitPrice = lp;
  return payload;
}
async function loadAccount() {
  try {
    $("status").textContent = "Loading account...";
    const { account } = await api("/api/account");
    $("equity").textContent = money(account.equity || account.portfolio_value);
    $("buyingPower").textContent = money(account.buying_power);
    $("status").textContent = `Account status: ${account.status}`;

    const { positions } = await api("/api/positions");
    $("positions").innerHTML = positions.length ? positions.map(p => `
      <tr>
        <td>${p.symbol}</td>
        <td>${p.qty}</td>
        <td>${money(p.market_value)}</td>
        <td class="${Number(p.unrealized_pl) >= 0 ? "green" : "red"}">${money(p.unrealized_pl)}</td>
      </tr>
    `).join("") : `<tr><td colspan="4" class="muted">No positions yet.</td></tr>`;

    const { orders } = await api("/api/orders");
    show("orders", orders);
  } catch (e) {
    $("status").textContent = e.message;
  }
}
async function getQuote() {
  try {
    const symbol = $("quoteSymbol").value.trim().toUpperCase();
    const quote = await api(`/api/quote?symbol=${encodeURIComponent(symbol)}`);
    show("quoteBox", quote);
  } catch (e) {
    show("quoteBox", e.message);
  }
}
async function previewOrder() {
  try {
    const preview = await api("/api/preview-order", {
      method: "POST",
      body: JSON.stringify(orderPayload())
    });
    show("previewBox", preview);
  } catch (e) {
    show("previewBox", e.message);
  }
}
async function placeOrder() {
  try {
    const result = await api("/api/place-order", {
      method: "POST",
      body: JSON.stringify(orderPayload())
    });
    show("previewBox", result);
    loadAccount();
  } catch (e) {
    show("previewBox", e.message);
  }
}

$("buy").onclick = () => { side = "buy"; $("buy").classList.add("on"); $("sell").classList.remove("on"); };
$("sell").onclick = () => { side = "sell"; $("sell").classList.add("on"); $("buy").classList.remove("on"); };
$("refresh").onclick = loadAccount;
$("quoteBtn").onclick = getQuote;
$("preview").onclick = previewOrder;
$("place").onclick = placeOrder;

loadAccount();
getQuote();
