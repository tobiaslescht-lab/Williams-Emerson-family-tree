(function () {
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function formatDate(value) {
    var d = new Date(value);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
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
      meta += ' · <span class="status-' + esc(item.status) + '">' + esc(item.status) + "</span>";
      var file = "";
      if (item.file) {
        file = '<div class="comment-meta"><a href="/api/files/' + encodeURIComponent(item.file.id) + '" target="_blank" rel="noopener">' + esc(item.file.filename) + "</a></div>";
      }
      var hideBtn = item.status === "hidden"
        ? '<button type="button" class="secondary" data-action="visible" data-id="' + esc(item.id) + '">Show</button>'
        : '<button type="button" class="secondary" data-action="hidden" data-id="' + esc(item.id) + '">Hide</button>';
      var incorpBtn = item.status === "incorporated"
        ? ""
        : '<button type="button" class="secondary" data-action="incorporated" data-id="' + esc(item.id) + '">Mark incorporated</button>';
      return "<li><div class=\"comment-meta\">" + meta + "</div><div class=\"comment-text\">" + esc(item.message) + "</div>" + file +
        '<div class="owner-actions">' + hideBtn + incorpBtn +
        '<button type="button" class="secondary" data-action="delete" data-id="' + esc(item.id) + '">Delete</button></div></li>';
    }).join("");
  }

  async function load() {
    var empty = document.getElementById("commentEmpty");
    var res = await fetch("/api/owner/comments");
    if (res.status === 401 || res.status === 403) {
      empty.hidden = false;
      empty.textContent = "Sign in with Grok Bot to review comments.";
      return;
    }
    var data = await res.json();
    render(data.comments || []);
  }

  document.getElementById("commentList").addEventListener("click", async function (event) {
    var button = event.target.closest("button[data-action]");
    if (!button) return;
    var id = button.getAttribute("data-id");
    var action = button.getAttribute("data-action");
    button.disabled = true;
    try {
      if (action === "delete") {
        await fetch("/api/owner/comments/" + encodeURIComponent(id), { method: "DELETE" });
      } else {
        await fetch("/api/owner/comments/" + encodeURIComponent(id), {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ status: action }),
        });
      }
      await load();
    } catch (err) {
      button.disabled = false;
    }
  });

  load();
})();
