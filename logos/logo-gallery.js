(function () {
  "use strict";

  var BASE_URL = "https://rraportaru.github.io/logos/";
  var PAGE_SIZE = 72;

  var grid = document.getElementById("grid");
  var statsEl = document.getElementById("stats");
  var resultCountEl = document.getElementById("resultCount");
  var searchInput = document.getElementById("search");
  var emptyState = document.getElementById("emptyState");
  var sentinel = document.getElementById("sentinel");
  var toast = document.getElementById("toast");

  var allItems = [];
  var filteredItems = [];
  var renderedCount = 0;
  var observer = null;

  function buildItems(filenames) {
    return filenames.map(function (filename) {
      var domain = filename.replace(/\.jpe?g$/i, "");
      return {
        filename: filename,
        domain: domain,
        domainLower: domain.toLowerCase(),
        url: BASE_URL + filename
      };
    });
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(function () {
      toast.classList.remove("visible");
    }, 1600);
  }

  function copyToClipboard(text, btn) {
    function done() {
      var original = btn.textContent;
      btn.textContent = "Copied!";
      btn.classList.add("copied");
      showToast("URL copied to clipboard");
      window.setTimeout(function () {
        btn.textContent = original;
        btn.classList.remove("copied");
      }, 1200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        fallbackCopy(text);
        done();
      });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* no-op */ }
    document.body.removeChild(ta);
  }

  function makeCard(item) {
    var card = document.createElement("div");
    card.className = "card";

    var frame = document.createElement("div");
    frame.className = "logo-frame";

    var img = document.createElement("img");
    img.loading = "lazy";
    img.alt = item.domain + " logo";
    img.src = item.url;
    img.addEventListener("error", function () {
      if (frame.contains(img)) frame.removeChild(img);
      frame.classList.add("broken");
      var icon = document.createElement("span");
      icon.className = "broken-icon";
      icon.textContent = "\u26A0\uFE0F";
      var label = document.createElement("span");
      label.className = "broken-label";
      label.textContent = "Logo unavailable";
      frame.appendChild(icon);
      frame.appendChild(label);
    });
    frame.appendChild(img);

    var domainEl = document.createElement("div");
    domainEl.className = "card-domain";
    domainEl.textContent = item.domain;

    var urlEl = document.createElement("div");
    urlEl.className = "card-url";
    urlEl.textContent = item.url;

    var actions = document.createElement("div");
    actions.className = "card-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Copy URL";
    copyBtn.addEventListener("click", function () {
      copyToClipboard(item.url, copyBtn);
    });

    actions.appendChild(copyBtn);

    card.appendChild(frame);
    card.appendChild(domainEl);
    card.appendChild(urlEl);
    card.appendChild(actions);

    return card;
  }

  function renderNextPage() {
    var next = filteredItems.slice(renderedCount, renderedCount + PAGE_SIZE);
    if (next.length === 0) return;
    var frag = document.createDocumentFragment();
    next.forEach(function (item) {
      frag.appendChild(makeCard(item));
    });
    grid.appendChild(frag);
    renderedCount += next.length;
  }

  function resetGrid() {
    grid.innerHTML = "";
    renderedCount = 0;
    resultCountEl.textContent = filteredItems.length.toLocaleString() + " shown";
    emptyState.hidden = filteredItems.length !== 0;
    renderNextPage();
  }

  function applySearch(query) {
    var q = query.trim().toLowerCase();
    filteredItems = q === ""
      ? allItems
      : allItems.filter(function (item) {
          return item.domainLower.indexOf(q) !== -1;
        });
    resetGrid();
  }

  function setupObserver() {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          renderNextPage();
        }
      });
    }, { rootMargin: "400px 0px" });
    observer.observe(sentinel);
  }

  function init(filenames) {
    allItems = buildItems(filenames);
    filteredItems = allItems;
    statsEl.textContent = "Total Logos: " + allItems.length.toLocaleString();
    resetGrid();
    setupObserver();

    var debounceTimer = null;
    searchInput.addEventListener("input", function () {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(function () {
        applySearch(searchInput.value);
      }, 80);
    });
  }

  fetch("./logos.json")
    .then(function (res) {
      if (!res.ok) throw new Error("Failed to load logos.json (" + res.status + ")");
      return res.json();
    })
    .then(init)
    .catch(function (err) {
      statsEl.textContent = "Total Logos: error";
      emptyState.hidden = false;
      emptyState.textContent = "Could not load logo manifest (logos.json): " + err.message;
    });
})();
