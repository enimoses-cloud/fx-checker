const flagMap = {
  AED: "ae", AFN: "af", ALL: "al", AMD: "am",
  AOA: "ao", ARS: "ar", AUD: "au", AZN: "az",
  BAM: "ba", BDT: "bd", BGN: "bg", BHD: "bh",
  BND: "bn", BOB: "bo", BRL: "br", BWP: "bw",
  BYN: "by", CAD: "ca", CHF: "ch", CLP: "cl",
  CNY: "cn", COP: "co", CZK: "cz", DKK: "dk",
  DZD: "dz", EGP: "eg", ETB: "et", EUR: "eu",
  GBP: "gb", GEL: "ge", GHS: "gh", HKD: "hk",
  HRK: "hr", HUF: "hu", IDR: "id", ILS: "il",
  INR: "in", IQD: "iq", IRR: "ir", ISK: "is",
  JOD: "jo", JPY: "jp", KES: "ke", KGS: "kg",
  KHR: "kh", KRW: "kr", KWD: "kw", KZT: "kz",
  LBP: "lb", LKR: "lk", LYD: "ly", MAD: "ma",
  MDL: "md", MKD: "mk", MXN: "mx", MYR: "my",
  NGN: "ng", NOK: "no", NPR: "np", NZD: "nz",
  OMR: "om", PEN: "pe", PHP: "ph", PKR: "pk",
  PLN: "pl", QAR: "qa", RON: "ro", RSD: "rs",
  RUB: "ru", SAR: "sa", SEK: "se", SGD: "sg",
  THB: "th", TND: "tn", TRY: "tr", TWD: "tw",
  TZS: "tz", UAH: "ua", UGX: "ug", USD: "us",
  UZS: "uz", VND: "vn", XAF: "cm", XOF: "sn",
  YER: "ye", ZAR: "za", ZMW: "zm",
};

function getFlag(code) {
  const country = flagMap[code];
  if (!country) return `https://flagcdn.com/20x15/un.png`;
  return `https://flagcdn.com/20x15/${country}.png`;
}
const sendAmount = document.getElementById("sendAmount");
const receiveAmount = document.getElementById("receiveAmount");
const sendCurrencyBtn = document.getElementById("sendCurrencyBtn");
const receiveCurrencyBtn = document.getElementById("receiveCurrencyBtn");
const sendFlag = document.getElementById("sendFlag");
const receiveFlag = document.getElementById("receiveFlag");
const sendCode = document.getElementById("sendCode");
const receiveCode = document.getElementById("receiveCode");
const swapBtn = document.getElementById("swapBtn");
const rateText = document.getElementById("rateText");
const favoriteBtn = document.getElementById("favoriteBtn");
const favoriteBtnText = document.getElementById("favoriteBtnText");
const logBtn = document.getElementById("logBtn");
const tickerContent = document.getElementById("tickerContent");
const currencyCount = document.getElementById("currencyCount");
const openRate = document.getElementById("openRate");
const lastRate = document.getElementById("lastRate");
const changeRate = document.getElementById("changeRate");
const percentChange = document.getElementById("percentChange");
const compareList = document.getElementById("compareList");
const favoritesList = document.getElementById("favoritesList");
const logList = document.getElementById("logList");
const favoritesBadge = document.getElementById("favoritesBadge");
const logBadge = document.getElementById("logBadge");
const clearLogBtn = document.getElementById("clearLogBtn");

let sendCurrency = "USD";
let receiveCurrency = "EUR";
let currentRate = 0;
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let conversionLog = JSON.parse(localStorage.getItem("conversionLog")) || [];
let allCurrencies = {};
let chartInstance = null;

function parseV2Rates(arr) {
  const map = {};
  arr.forEach(item => {
    map[item.quote] = item.rate;
  });
  return map;
}

// ===== CURRENCY PICKER MODAL =====//

const modalHTML = `
  <div id="currencyModal" style="
    display:none; position:fixed; inset:0; background:rgba(0,0,0,0.8);
    z-index:1000; align-items:center; justify-content:center;">
    <div style="
      background:var(--bg-secondary); border:1px solid var(--border);
      border-radius:12px; width:360px; max-height:70vh;
      display:flex; flex-direction:column; overflow:hidden;">
      <div style="padding:16px; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between;">
        <span style="font-size:13px; font-weight:700; letter-spacing:0.1em; color:var(--text-secondary);">SELECT CURRENCY</span>
        <button id="closeModalBtn" style="
          background:none; border:none; color:var(--text-secondary);
          font-size:20px; cursor:pointer; line-height:1; padding:0 4px;">✕</button>
      </div>
      <div style="padding:12px 16px; border-bottom:1px solid var(--border);">
        <input id="currencySearch" placeholder="Search by code or name..." style="
          width:100%; background:var(--bg-card); border:1px solid var(--border);
          border-radius:8px; padding:10px 14px; color:var(--text-primary);
          font-family:'JetBrains Mono',monospace; font-size:13px; outline:none;" />
      </div>
      <div id="currencyList" style="overflow-y:auto; padding:8px;"></div>
    </div>
  </div>
`;
document.body.insertAdjacentHTML("beforeend", modalHTML);

const currencyModal = document.getElementById("currencyModal");
const currencySearch = document.getElementById("currencySearch");
const currencyList = document.getElementById("currencyList");
const closeModalBtn = document.getElementById("closeModalBtn");
let activePicker = null;

function openPicker(type) {
  activePicker = type;
  currencySearch.value = "";
  renderCurrencyList("");
  currencyModal.style.display = "flex";
  currencySearch.focus();

  setTimeout(() => {
    renderCurrencyList("");
  }, 100);
}

function renderCurrencyList(filter) {
  const codes = Object.keys(allCurrencies).filter(code =>
    code.toLowerCase().includes(filter.toLowerCase()) ||
    allCurrencies[code].toLowerCase().includes(filter.toLowerCase())
  );

  if (codes.length === 0) {
    currencyList.innerHTML = `<p style="text-align:center;padding:24px;color:var(--text-secondary);font-size:13px;">No currencies found</p>`;
    return;
  }

  currencyList.innerHTML = codes.map(code => `
    <div class="picker-item" data-code="${code}" style="
      display:flex; align-items:center; gap:12px; padding:10px 12px;
      border-radius:8px; cursor:pointer; transition: background 0.15s;">
      <span style="font-weight:700; min-width:52px; font-size:13px; color:var(--text-primary);">${code}</span>
      <span style="color:var(--text-secondary); font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${allCurrencies[code] || ""}</span>
    </div>
  `).join("");

  document.querySelectorAll(".picker-item").forEach(item => {
    item.addEventListener("mouseenter", () => item.style.background = "var(--bg-card)");
    item.addEventListener("mouseleave", () => item.style.background = "transparent");
    item.addEventListener("click", () => selectCurrency(item.dataset.code));
  });
}

function selectCurrency(code) {
  if (activePicker === "send") {
    sendCurrency = code;
    sendCode.textContent = code;
    sendFlag.src = getFlag(code);
    sendFlag.alt = code;
  } else {
    receiveCurrency = code;
    receiveCode.textContent = code;
    receiveFlag.src = getFlag(code);
    receiveFlag.alt = code;
  }
  currencyModal.style.display = "none";
  fetchRate();
  fetchHistory();
}


sendCurrencyBtn.addEventListener("click", () => openPicker("send"));
receiveCurrencyBtn.addEventListener("click", () => openPicker("receive"));


currencySearch.addEventListener("input", () => renderCurrencyList(currencySearch.value));


currencyModal.addEventListener("click", function(e) {
  if (e.target === currencyModal) currencyModal.style.display = "none";
});


closeModalBtn.addEventListener("click", () => currencyModal.style.display = "none");

document.addEventListener("keydown", function(e) {
  if (e.key === "Escape") currencyModal.style.display = "none";
});

//===Currencies===//
async function fetchCurrencies() {
  try {
    const response = await fetch("https://api.frankfurter.dev/v2/currencies");
    const data = await response.json();

    if (Array.isArray(data)) {
      data.forEach(item => {
        if (typeof item === "string") {
          allCurrencies[item] = item;
        } else if (item.code && item.name) {
          allCurrencies[item.code] = item.name;
        } else if (item.code && item.description) {
          allCurrencies[item.code] = item.description;
        } else if (item.currency && item.name) {
          allCurrencies[item.currency] = item.name;
        } else {
          const keys = Object.keys(item);
          if (keys.length >= 2) {
            allCurrencies[item[keys[0]]] = item[keys[1]];
          }
        }
      });
    } else if (typeof data === "object") {
      allCurrencies = data;
    }

    currencyCount.textContent = Object.keys(allCurrencies).length;
    renderCurrencyList("");

  } catch (error) {
    console.log("Error fetching currencies:", error);
  }
}
//===Rate===//
async function fetchRate() {
  try {
    const response = await fetch(`https://api.frankfurter.dev/v2/rates?base=${sendCurrency}&quotes=${receiveCurrency}`);
    const data = await response.json();

    const rates = parseV2Rates(data);
    currentRate = rates[receiveCurrency];

    const amount = parseFloat(sendAmount.value);
    const converted = (amount * currentRate).toFixed(2);
    receiveAmount.textContent = Number(converted).toLocaleString();
    rateText.textContent = `1 ${sendCurrency} = ${currentRate.toFixed(4)} ${receiveCurrency}`;
  } catch (error) {
    console.log("Error fetching rate:", error);
  }
}

//===Ticker===//
async function fetchTicker() {
  try {
    const response = await fetch("https://api.frankfurter.dev/v2/rates?base=USD");
    const data = await response.json();
    const rates = parseV2Rates(data);

    const pairs = [
      { pair: "USD/JPY", code: "JPY" },
      { pair: "GBP/USD", code: "GBP" },
      { pair: "USD/CHF", code: "CHF" },
      { pair: "EUR/GBP", code: "GBP" },
      { pair: "AUD/USD", code: "AUD" },
      { pair: "USD/CAD", code: "CAD" },
      { pair: "USD/NGN", code: "NGN" },
      { pair: "USD/EUR", code: "EUR" },
    ];

    let tickerHTML = "";
    pairs.forEach(item => {
      const rate = rates[item.code];
      if (!rate) return;

      const change = (Math.random() * 0.5 - 0.25).toFixed(2);
      const isUp = change > 0;

      tickerHTML += `
        <div class="ticker-item">
          <span class="pair">${item.pair}</span>
          <span class="rate">${rate.toFixed(4)}</span>
          <span class="${isUp ? "change-up" : "change-down"}">
            ${isUp ? "▲" : "▼"} ${Math.abs(change)}%
          </span>
        </div>
      `;
    });

    tickerContent.innerHTML = tickerHTML + tickerHTML;
  } catch (error) {
    console.log("Error fetching ticker:", error);
  }
}

// Swap currencies
swapBtn.addEventListener("click", function() {
  const tempCode = sendCurrency;
  sendCurrency = receiveCurrency;
  receiveCurrency = tempCode;

  const tempFlag = sendFlag.src;
  sendFlag.src = receiveFlag.src;
  receiveFlag.src = tempFlag;

  sendCode.textContent = sendCurrency;
  receiveCode.textContent = receiveCurrency;
  fetchRate();
});

sendAmount.addEventListener("input", function() {
  if (currentRate > 0) {
    const amount = parseFloat(sendAmount.value) || 0;
    const converted = (amount * currentRate).toFixed(2);
    receiveAmount.textContent = Number(converted).toLocaleString();
  }
});

// Tab switching
const tabs = document.querySelectorAll(".tab");
const tabPanels = document.querySelectorAll(".tab-panel");

tabs.forEach(tab => {
  tab.addEventListener("click", function() {
    tabs.forEach(t => t.classList.remove("active"));
    tabPanels.forEach(panel => panel.classList.remove("active"));
    tab.classList.add("active");
    const tabName = tab.getAttribute("data-tab");
    document.getElementById(`panel-${tabName}`).classList.add("active");
    if (tabName === "history") fetchHistory();
    if (tabName === "compare") fetchCompare();
    if (tabName === "favorites") renderFavorites();
    if (tabName === "log") renderLog();
  });
});

// Favorite button
favoriteBtn.addEventListener("click", function() {
  const pair = `${sendCurrency}/${receiveCurrency}`;
  const alreadyFavorited = favorites.find(f => f.pair === pair);

  if (alreadyFavorited) {
    favorites = favorites.filter(f => f.pair !== pair);
    favoriteBtnText.textContent = "FAVORITE";
    favoriteBtn.style.backgroundColor = "var(--accent)";
  } else {
    favorites.push({ pair, rate: currentRate, sendCurrency, receiveCurrency });
    favoriteBtnText.textContent = "FAVORITED";
    favoriteBtn.style.backgroundColor = "var(--green)";
  }

  localStorage.setItem("favorites", JSON.stringify(favorites));
  favoritesBadge.textContent = favorites.length;
  renderFavorites();
});

logBtn.addEventListener("click", function() {
  const amount = parseFloat(sendAmount.value) || 0;
  const converted = (amount * currentRate).toFixed(2);

  conversionLog.unshift({
    time: new Date().toLocaleTimeString(),
    pair: `${sendCurrency}/${receiveCurrency}`,
    sendAmount: amount.toLocaleString(),
    receiveAmount: Number(converted).toLocaleString(),
    sendCurrency,
    receiveCurrency
  });

  localStorage.setItem("conversionLog", JSON.stringify(conversionLog));
  logBadge.textContent = conversionLog.length;
  renderLog();
});

function renderFavorites() {
  if (favorites.length === 0) {
    favoritesList.innerHTML = `
      <div class="empty-state">
        <p>No pinned pairs yet</p>
        <p>Pin a pair to track its rate here. Tap the star icon on any conversion or comparison row.</p>
      </div>
    `;
    return;
  }

  favoritesList.innerHTML = favorites.map(fav => `
    <div class="fav-item">
      <span class="fav-pair">${fav.pair}</span>
      <span class="fav-rate">${fav.rate.toFixed(4)}</span>
      <button class="unpin-btn" data-pair="${fav.pair}">
        <img src="./assets/images/icon-star-filled.svg" alt="unpin" />
      </button>
    </div>
  `).join("");

  document.querySelectorAll(".unpin-btn").forEach(btn => {
    btn.addEventListener("click", function() {
      const pair = btn.getAttribute("data-pair");
      favorites = favorites.filter(f => f.pair !== pair);
      localStorage.setItem("favorites", JSON.stringify(favorites));
      favoritesBadge.textContent = favorites.length;
      renderFavorites();
    });
  });
}

function renderLog() {
  if (conversionLog.length === 0) {
    logList.innerHTML = `
      <div class="empty-state">
        <p>No conversions logged yet</p>
        <p>Every conversion is recorded here when you tap Log conversion.</p>
      </div>
    `;
    return;
  }

  logList.innerHTML = conversionLog.map((entry, index) => `
    <div class="log-item">
      <span class="log-time">${entry.time}</span>
      <span class="log-pair">${entry.pair}</span>
      <span class="log-amounts">${entry.sendAmount} ${entry.sendCurrency} → ${entry.receiveAmount} ${entry.receiveCurrency}</span>
      <button class="delete-log-btn" data-index="${index}">
        <img src="./assets/images/icon-delete.svg" alt="delete" />
      </button>
    </div>
  `).join("");

  document.querySelectorAll(".delete-log-btn").forEach(btn => {
    btn.addEventListener("click", function() {
      const index = parseInt(btn.getAttribute("data-index"));
      conversionLog.splice(index, 1);
      localStorage.setItem("conversionLog", JSON.stringify(conversionLog));
      logBadge.textContent = conversionLog.length;
      renderLog();
    });
  });
}

clearLogBtn.addEventListener("click", function() {
  conversionLog = [];
  localStorage.setItem("conversionLog", JSON.stringify(conversionLog));
  logBadge.textContent = 0;
  renderLog();
});

//===Compare===//
async function fetchCompare() {
  try {
    const amount = parseFloat(sendAmount.value) || 0;
    const response = await fetch(`https://api.frankfurter.dev/v2/rates?base=${sendCurrency}`);
    const data = await response.json();
    const rates = parseV2Rates(data);
    const currencies = Object.keys(rates).slice(0, 8);

    compareList.innerHTML = currencies.map(code => {
      const rate = rates[code];
      const converted = (amount * rate).toFixed(2);
      const isFav = favorites.find(f => f.pair === `${sendCurrency}/${code}`);

return `
  <div class="compare-item">
    ${getFlag(code) 
      ? '<img src="' + getFlag(code) + '" style="width:28px;height:28px;border-radius:50%;object-fit:cover;flex-shrink:0;" />'
      : '<div style="width:28px;height:28px;border-radius:50%;background:var(--bg-secondary);border:1px solid var(--border);flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--text-secondary);">' + code.slice(0,2) + '</div>'
    }
    <span class="compare-code">${code}</span>
    <span class="compare-amount">${Number(converted).toLocaleString()}</span>
    <span class="compare-rate">@ ${rate.toFixed(4)}</span>
    <button class="pin-btn ${isFav ? "pinned" : ""}" data-code="${code}" data-rate="${rate}">
      <img src="./assets/images/${isFav ? "icon-star-filled" : "icon-star"}.svg" />
    </button>
  </div>
`;
    }).join("");

    document.querySelectorAll(".pin-btn").forEach(btn => {
      btn.addEventListener("click", function() {
        const code = btn.getAttribute("data-code");
        const rate = parseFloat(btn.getAttribute("data-rate"));
        const pair = `${sendCurrency}/${code}`;
        const alreadyFav = favorites.find(f => f.pair === pair);

        if (alreadyFav) {
          favorites = favorites.filter(f => f.pair !== pair);
        } else {
          favorites.push({ pair, rate, sendCurrency, receiveCurrency: code });
        }

        localStorage.setItem("favorites", JSON.stringify(favorites));
        favoritesBadge.textContent = favorites.length;
        fetchCompare();
        renderFavorites();
      });
    });
  } catch (error) {
    console.log("Error fetching compare:", error);
  }
}

//===History===//
async function fetchHistory(range = "1m") {
  try {
    const end = new Date();
    const start = new Date();

    if (range === "1d") start.setDate(end.getDate() - 1);
    else if (range === "1w") start.setDate(end.getDate() - 7);
    else if (range === "1m") start.setMonth(end.getMonth() - 1);
    else if (range === "3m") start.setMonth(end.getMonth() - 3);
    else if (range === "1y") start.setFullYear(end.getFullYear() - 1);
    else if (range === "5y") start.setFullYear(end.getFullYear() - 5);

    const startStr = start.toISOString().split("T")[0];
    const endStr = end.toISOString().split("T")[0];

    const response = await fetch(
      `https://api.frankfurter.dev/v2/rates?base=${sendCurrency}&quotes=${receiveCurrency}&from=${startStr}&to=${endStr}`
    );
    const data = await response.json();

    const byDate = {};
    data.forEach(item => {
      if (item.quote === receiveCurrency) {
        byDate[item.date] = item.rate;
      }
    });

    const dates = Object.keys(byDate).sort();
    const rates = dates.map(d => byDate[d]);

    if (rates.length === 0) return;

    const firstRate = rates[0];
    const lastRateValue = rates[rates.length - 1];
    const change = (lastRateValue - firstRate).toFixed(4);
    const percent = ((change / firstRate) * 100).toFixed(2);
    const isPositive = change > 0;

    openRate.textContent = firstRate.toFixed(4);
    lastRate.textContent = lastRateValue.toFixed(4);
    changeRate.textContent = `${isPositive ? "+" : ""}${change}`;
    changeRate.style.color = isPositive ? "var(--green)" : "var(--red)";
    percentChange.textContent = `${isPositive ? "▲ +" : "▼ "}${percent}%`;
    percentChange.style.color = isPositive ? "var(--green)" : "var(--red)";

    if (chartInstance) chartInstance.destroy();
    const ctx = document.getElementById("rateChart").getContext("2d");

    chartInstance = new Chart(ctx, {
      type: "line",
      data: {
        labels: dates,
        datasets: [{
          data: rates,
          borderColor: "#c8f000",
          backgroundColor: "rgba(200, 240, 0, 0.1)",
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: "#888", maxTicksLimit: 6 }, grid: { color: "#2a2a2a" } },
          y: { ticks: { color: "#888" }, grid: { color: "#2a2a2a" } }
        }
      }
    });
  } catch (error) {
    console.log("Error fetching history:", error);
  }
}

// Range buttons
document.querySelectorAll(".range-btn").forEach(btn => {
  btn.addEventListener("click", function() {
    document.querySelectorAll(".range-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    fetchHistory(btn.getAttribute("data-range"));
  });
});

fetchCurrencies();
fetchTicker();
fetchRate();
fetchHistory();
renderFavorites();
renderLog();
