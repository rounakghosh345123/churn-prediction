const $ = (id) => document.getElementById(id);
const serviceIds = ["multiple", "security", "backup", "device", "support", "tv", "movies"];
const defaults = {
  gender: "Male", senior: "No", partner: "No", dependents: "No", tenure: 12,
  phone: "Yes", paperless: "Yes", monthly: 70, contract: "Month-to-month",
  internet: "DSL", payment: "Electronic check", multiple: "No", security: "No",
  backup: "No", device: "No", support: "No", tv: "No", movies: "No"
};
const signalNames = {
  tenure: "Short customer tenure",
  contract: "Month-to-month contract",
  internet: "Fiber optic internet",
  payment: "Electronic check payment",
  services: "Limited add-on services",
  charges: "Higher monthly charges",
  billing: "Paperless billing"
};

function getProfile() {
  return {
    gender: $("gender").value, senior: $("senior").value,
    partner: $("partner").value, dependents: $("dependents").value,
    tenure: Number($("tenure").value), phone: $("phone").value,
    paperless: $("paperless").value, monthly: Number($("monthly").value),
    contract: $("contract").value, internet: $("internet").value,
    payment: $("payment").value,
    services: serviceIds.map((id) => $(id).value)
  };
}

function estimateChurnProbability(customer) {
  let logOdds = -0.55;
  logOdds += customer.tenure <= 12 ? 1.15 * (1 - customer.tenure / 24) : customer.tenure <= 48 ? 0.18 * (1 - customer.tenure / 48) : -0.48;
  logOdds += customer.contract === "Month-to-month" ? 0.9 : customer.contract === "One year" ? -0.45 : -0.85;
  logOdds += customer.internet === "Fiber optic" ? 0.48 : customer.internet === "No" ? -0.28 : 0;
  logOdds += customer.payment === "Electronic check" ? 0.48 : -0.12;
  logOdds += customer.paperless === "Yes" ? 0.12 : 0;
  logOdds += customer.senior === "Yes" ? 0.15 : 0;
  logOdds += customer.partner === "Yes" ? -0.22 : 0.12;
  logOdds += customer.dependents === "Yes" ? -0.3 : 0.1;
  logOdds += customer.monthly > 90 ? 0.3 : customer.monthly > 70 ? 0.16 : customer.monthly < 40 ? -0.2 : 0;
  const activeServices = customer.services.filter((value) => value === "Yes").length;
  logOdds -= activeServices * 0.12;
  if (customer.internet === "No") logOdds -= 0.15;
  return 1 / (1 + Math.exp(-logOdds));
}

function tenureBucket(months) {
  if (months <= 12) return "0–12 months";
  if (months <= 24) return "12–24 months";
  if (months <= 48) return "24–48 months";
  return "48+ months";
}

function buildSignals(customer) {
  const activeServices = customer.services.filter((value) => value === "Yes").length;
  const signals = [];
  if (customer.tenure <= 12) signals.push(["tenure", "risk"]);
  if (customer.contract === "Month-to-month") signals.push(["contract", "risk"]);
  if (customer.internet === "Fiber optic") signals.push(["internet", "risk"]);
  if (customer.payment === "Electronic check") signals.push(["payment", "risk"]);
  if (activeServices <= 1) signals.push(["services", "risk"]);
  if (customer.monthly >= 80) signals.push(["charges", "risk"]);
  if (customer.contract !== "Month-to-month") signals.push(["contract", "positive"]);
  if (customer.tenure > 48) signals.push(["tenure", "positive"]);
  if (customer.partner === "Yes" || customer.dependents === "Yes") signals.push(["services", "positive"]);
  return signals.slice(0, 4);
}

function render() {
  const customer = getProfile();
  const probability = estimateChurnProbability(customer);
  const score = Math.round(probability * 100);
  const level = score >= 60 ? "High" : score >= 30 ? "Medium" : "Low";
  const accent = level === "High" ? "var(--orange)" : level === "Medium" ? "#bcaa41" : "var(--green)";

  $("riskScore").textContent = score;
  $("riskLevel").textContent = level;
  $("riskLevel").style.color = accent;
  $("riskGauge").style.setProperty("--score", `${score}%`);
  $("riskGauge").style.background = `conic-gradient(${accent} 0%, ${accent} ${score}%, #edf0e9 ${score}%, #edf0e9 100%)`;
  $("riskSummary").textContent = level === "High"
    ? "This account may benefit from a proactive retention touchpoint."
    : level === "Medium"
      ? "Keep an eye on this account and address any service friction early."
      : "This account shows several signs of a stable customer relationship.";
  $("revenueAtRisk").textContent = `$${customer.monthly.toFixed(2)}`;
  $("totalCharges").textContent = `$${(customer.monthly * customer.tenure || customer.monthly).toFixed(2)}`;
  $("tenureGroup").textContent = tenureBucket(customer.tenure);
  $("tenureValue").textContent = `${customer.tenure} mo`;
  $("tenure").style.setProperty("--fill", `${(customer.tenure / 72) * 100}%`);

  const activeServices = customer.services.filter((value) => value === "Yes").length;
  $("serviceCount").textContent = activeServices;
  $("serviceDots").innerHTML = serviceIds.map((id, index) =>
    `<i class="${customer.services[index] === "Yes" ? "active" : ""}" title="${$(id).parentElement.querySelector("span").textContent}">${index + 1}</i>`
  ).join("");

  const signals = buildSignals(customer);
  $("signalList").innerHTML = signals.length
    ? signals.map(([signal, kind]) => `<div class="signal-row"><span>${signalNames[signal]}</span><b class="signal-tag ${kind}">${kind === "risk" ? "REVIEW" : "PROTECTIVE"}</b></div>`).join("")
    : '<div class="signal-row"><span>No major risk signals in this profile</span><b class="signal-tag positive">HEALTHY</b></div>';

  const recommendation = level === "High"
    ? ["Consider a personal check-in", "A service review or contract conversation could help address uncertainty."]
    : level === "Medium"
      ? ["Offer a service review", "Check whether the current plan and support options still fit their needs."]
      : ["Reinforce what is working", "Recognize customer loyalty and make support options easy to find."];
  $("recommendation").querySelector("b").textContent = recommendation[0];
  $("recommendation").querySelector("small").textContent = recommendation[1];
  $("today").textContent = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date()).toUpperCase();
}

Object.keys(defaults).forEach((id) => {
  $(id).addEventListener("input", render);
  $(id).addEventListener("change", render);
});
$("analyzeButton").addEventListener("click", () => {
  render();
  $("analyzeButton").innerHTML = 'REVIEW UPDATED <span>✓</span>';
  window.setTimeout(() => { $("analyzeButton").innerHTML = 'REFRESH RISK REVIEW <span>↗</span>'; }, 1400);
});
$("resetButton").addEventListener("click", () => {
  Object.entries(defaults).forEach(([id, value]) => { $(id).value = value; });
  render();
});
render();
