(function () {
  var KEY = "keyword";
  var input = document.getElementById("searchInput");
  var box = document.getElementById("searchResults");
  if (!input || !box) return;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render(query) {
    box.innerHTML = '<p class="search-empty">正在搜索…</p>';
    fetch("/qianjindin/assets/search-index.json")
      .then(function (r) { return r.json(); })
      .then(function (list) {
        var q = query.trim().toLowerCase();
        var results = list.filter(function (item) {
          return (item.title + " " + item.desc + " " + item.url).toLowerCase().indexOf(q) !== -1;
        }).slice(0, 60);
        if (!results.length) {
          box.innerHTML = '<p class="search-empty">没有找到与“' + escapeHtml(query) + '”相关的内容，试试“液压千斤顶”。</p>';
          return;
        }
        box.innerHTML = '<p style="color:#777;margin-bottom:12px;">找到 ' + results.length + ' 条结果</p>' + results.map(function (item) {
          return '<a href="' + escapeHtml(item.url) + '"><strong>' + escapeHtml(item.title) + '</strong><span>' + escapeHtml(item.desc || item.url) + '</span></a>';
        }).join("");
      })
      .catch(function () {
        box.innerHTML = '<p class="search-empty">搜索索引加载失败，请稍后重试。</p>';
      });
  }

  window.doSearch = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    var q = input.value.trim();
    if (!q) { input.focus(); return false; }
    history.replaceState(null, "", location.pathname + "?" + KEY + "=" + encodeURIComponent(q));
    render(q);
    return false;
  };

  var initial = new URLSearchParams(location.search).get(KEY) || "";
  if (initial) {
    input.value = initial;
    render(initial);
  }
})();
