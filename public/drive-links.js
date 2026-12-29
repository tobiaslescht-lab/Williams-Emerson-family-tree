(function () {
  var node = document.getElementById("drive-articles");
  if (!node) return;
  var byPath = {};
  try {
    byPath = JSON.parse(node.textContent || "{}");
  } catch (err) {
    return;
  }

  function clippingPath(href) {
    if (!href) return "";
    var clean = href.split("#")[0].split("?")[0];
    var marker = "newspapers/clippings/";
    var at = clean.indexOf(marker);
    if (at < 0) return "";
    return clean.slice(at);
  }

  function addLinks(root) {
    if (!root) return;
    var links = root.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (link.classList.contains("drive-link")) continue;
      var path = clippingPath(link.getAttribute("href"));
      var url = byPath[path];
      if (!url) continue;
      var next = link.nextElementSibling;
      if (next && next.classList.contains("drive-link")) continue;
      var drive = document.createElement("a");
      drive.className = "drive-link";
      drive.href = url;
      drive.target = "_blank";
      drive.rel = "noopener";
      drive.textContent = "Read on Google Drive";
      link.after(document.createTextNode(" · "), drive);
    }
  }

  var body = document.getElementById("pBody");
  addLinks(document);
  if (body) {
    new MutationObserver(function () {
      addLinks(body);
    }).observe(body, { childList: true, subtree: true });
  }
})();
