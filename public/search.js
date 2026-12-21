/* Site-wide search in the top bar: brands and models, read from data.json on first use. */
(function () {
  var box = document.getElementById("siteq"), list = document.getElementById("siteqList");
  if (!box || !list) return;
  var base = window.CA_BASE || box.getAttribute("data-base") || "";
  var data = null, loading = null, items = [], active = -1;
  function load() {
    if (data || loading) return loading;
    loading = fetch(base + "/data.json").then(function (r) { return r.json(); }).then(function (j) {
      var brands = {};
      (j.brands || []).forEach(function (b) { brands[b.slug] = b; });
      var rows = [];
      (j.brands || []).forEach(function (b) {
        if (!b.count) return;
        rows.push({ kind: "Brand", name: b.name, sub: [b.country, b.count + (b.count === 1 ? " model" : " models")].filter(Boolean).join(", "), href: base + "/b/" + encodeURIComponent(b.slug) + "/", hay: [b.name, b.full_name, b.country].join(" ").toLowerCase() });
      });
      (j.models || []).forEach(function (m) {
        var b = brands[m.brand] || {};
        var who = b.name || m.builder_key || m.builder || "";
        rows.push({ kind: "Model", name: m.name, sub: [who, m.first_year].filter(Boolean).join(", "), href: base + "/m/" + encodeURIComponent(m.slug) + "/", hay: [m.name, who, m.designer].join(" ").toLowerCase() });
      });
      data = rows;
    }).catch(function () { loading = null; });
    return loading;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function score(r, q) {
    var n = r.name.toLowerCase();
    if (n === q) return 0;
    if (n.indexOf(q) === 0) return 1;
    if ((" " + n).indexOf(" " + q) >= 0) return 2;
    if (n.indexOf(q) >= 0) return 3;
    var words = q.split(/\s+/).filter(Boolean);
    return words.every(function (w) { return r.hay.indexOf(w) >= 0; }) ? 4 : -1;
  }
  function render() {
    var q = box.value.trim().toLowerCase();
    if (!q || !data) { close(); return; }
    items = data.map(function (r) { return [score(r, q), r]; })
      .filter(function (x) { return x[0] >= 0; })
      .sort(function (a, b) { return a[0] - b[0] || (a[1].kind === b[1].kind ? 0 : a[1].kind === "Brand" ? -1 : 1) || a[1].name.localeCompare(b[1].name); })
      .slice(0, 8).map(function (x) { return x[1]; });
    active = -1;
    list.innerHTML = items.length
      ? items.map(function (r, i) { return '<li role="option" id="siteq-' + i + '" aria-selected="false"><a href="' + esc(r.href) + '"><span class="sqk">' + r.kind + '</span><span class="sqn">' + esc(r.name) + '</span><span class="sqs">' + esc(r.sub) + "</span></a></li>"; }).join("")
      : '<li class="sqnone">No brand or model matches “' + esc(box.value.trim()) + '”.</li>';
    list.hidden = false;
    box.setAttribute("aria-expanded", "true");
  }
  function close() { list.hidden = true; list.innerHTML = ""; items = []; active = -1; box.setAttribute("aria-expanded", "false"); box.removeAttribute("aria-activedescendant"); }
  function move(d) {
    if (!items.length) return;
    active = (active + d + items.length) % items.length;
    Array.prototype.forEach.call(list.children, function (li, i) { li.setAttribute("aria-selected", i === active ? "true" : "false"); });
    box.setAttribute("aria-activedescendant", "siteq-" + active);
  }
  box.addEventListener("focus", function () { load(); });
  box.addEventListener("input", function () { var p = load(); if (data) render(); else if (p) p.then(render); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Escape") { box.value = ""; close(); }
    else if (e.key === "Enter") { var r = items[active >= 0 ? active : 0]; if (r) { e.preventDefault(); location.href = r.href; } }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest(".sitesearch")) close(); });
})();
