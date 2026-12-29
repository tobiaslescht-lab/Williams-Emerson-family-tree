(function () {
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function formatDate(value) {
    var d = new Date(value);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function aboutLabel(item) {
    if (item.person_name) return "About: " + item.person_name;
    return "Not about one person";
  }

  function render(items) {
    var list = document.getElementById("commentList");
    var empty = document.getElementById("commentEmpty");
    if (!items.length) {
      list.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    list.innerHTML = items.map(function (item) {
      var meta = esc(item.author_name) + " · " + esc(formatDate(item.created_at));
      if (item.relationship) meta += " · " + esc(item.relationship);
      meta += " · " + esc(aboutLabel(item));
      if (item.status === "incorporated") meta += " · Incorporated";
      var file = "";
      if (item.file) {
        file = '<div class="comment-meta"><a href="/api/files/' + encodeURIComponent(item.file.id) + '" target="_blank" rel="noopener">' + esc(item.file.filename) + "</a></div>";
      }
      return "<li><div class=\"comment-meta\">" + meta + "</div><div class=\"comment-text\">" + esc(item.message) + "</div>" + file + "</li>";
    }).join("");
  }

  async function load() {
    var empty = document.getElementById("commentEmpty");
    try {
      var res = await fetch("/api/comments");
      var data = await res.json();
      render(data.comments || []);
    } catch (err) {
      empty.hidden = false;
      empty.textContent = "Comments could not be loaded.";
    }
  }

  var form = document.getElementById("generalForm");
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var status = document.getElementById("formStatus");
    var button = form.querySelector("button");
    button.disabled = true;
    status.hidden = false;
    status.textContent = "Sending…";
    try {
      var res = await fetch("/api/comments", { method: "POST", body: new FormData(form) });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        status.textContent = data.error || "Could not submit.";
        button.disabled = false;
        return;
      }
      form.reset();
      status.textContent = "Submitted.";
      button.disabled = false;
      load();
    } catch (err) {
      status.textContent = "Could not submit.";
      button.disabled = false;
    }
  });

  load();
})();
