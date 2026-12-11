(() => {
  "use strict";

  const normalize = (value) => value.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();

  function prepare(guests) {
    if (!Array.isArray(guests) || !guests.length || guests.some((guest) =>
      typeof guest?.name !== "string" || !guest.name.trim() || typeof guest.alias !== "string" ||
      !Number.isSafeInteger(guest.table) || guest.table < 1 ||
      !Number.isSafeInteger(guest.companions) || guest.companions < 0)) {
      throw new Error("座位名單格式錯誤");
    }
    return guests.map((guest) => ({
      guest,
      terms: [guest.name, guest.alias, ...guest.alias.split(/[、,，;；/／]+/u)].map(normalize).filter(Boolean)
    }));
  }

  function search(guests, value) {
    const term = normalize(value);
    if (!term) return [];
    const exact = [];
    const partial = [];
    for (const { guest, terms } of guests) {
      if (terms.includes(term)) exact.push(guest);
      else if (terms.some((name) => name.includes(term))) partial.push(guest);
    }
    return exact.concat(partial);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { prepare, search };
    return;
  }

  const query = document.getElementById("guest-query");
  const clear = document.getElementById("clear-search");
  const retry = document.getElementById("retry-seating");
  const status = document.getElementById("seating-status");
  const results = document.getElementById("seating-results");
  let guests;
  let loading = false;

  function resultRow(guest) {
    const row = document.createElement("li");
    const name = document.createElement("h2");
    const table = document.createElement("p");
    const people = document.createElement("p");
    name.textContent = guest.name;
    table.className = "seating-table";
    table.textContent = "第 " + guest.table + " 桌";
    people.textContent = "同行 " + guest.companions + " 人・合計 " + (1 + guest.companions) + " 人";
    row.append(name,table,people);
    return row;
  }

  function showResults() {
    clear.disabled = !query.value;
    const hasQuery = Boolean(query.value.trim());
    const matches = guests && hasQuery ? search(guests,query.value) : [];
    results.replaceChildren(...matches.map(resultRow));
    results.hidden = !matches.length;
    if (guests) {
      status.textContent = !hasQuery ? "" : matches.length ?
        "找到 " + matches.length + " 位賓客。" : "找不到符合的賓客，請確認姓名";
    }
  }

  async function load() {
    if (loading) return;
    loading = true;
    retry.hidden = true;
    guests = undefined;
    showResults();
    status.textContent = "正在載入座位名單…";
    const url = new URL("../data/seating.json",location.href);
    url.searchParams.set("v",String(Date.now()));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(),8000);
    try {
      const response = await fetch(url,{ cache:"no-store",signal:controller.signal });
      if (!response.ok) throw new Error("座位名單載入失敗");
      guests = prepare(await response.json());
      showResults();
    } catch {
      status.textContent = "無法載入座位名單。請確認網路後重新載入。";
      retry.hidden = false;
    } finally {
      clearTimeout(timer);
      loading = false;
    }
  }

  query.addEventListener("input",showResults);
  query.addEventListener("compositionend",showResults);
  clear.addEventListener("click",() => {
    query.value = "";
    showResults();
    query.focus();
  });
  retry.addEventListener("click",load);
  window.addEventListener("pageshow",(event) => { if (event.persisted) load(); });
  load();
})();
