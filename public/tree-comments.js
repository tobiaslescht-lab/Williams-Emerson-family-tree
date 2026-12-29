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

  function commentHtml(item) {
    var meta = esc(item.author_name) + " · " + esc(formatDate(item.created_at));
    if (item.relationship) meta += " · " + esc(item.relationship);
    if (item.status === "incorporated") meta += " · Incorporated";
    var file = "";
    if (item.file) {
      file = '<div class="comment-meta"><a href="/api/files/' + encodeURIComponent(item.file.id) + '" target="_blank" rel="noopener">' + esc(item.file.filename) + "</a></div>";
    }
    return "<li><div class=\"comment-meta\">" + meta + "</div><div class=\"comment-text\">" + esc(item.message) + "</div>" + file + "</li>";
  }

  function formHtml(personId) {
    return (
      '<form class="comment-form" data-person-id="' + esc(personId) + '">' +
      '<input type="hidden" name="person_id" value="' + esc(personId) + '">' +
      '<div class="hp"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<label>Your name<input type="text" name="author_name" required maxlength="80"></label>' +
      '<label>Relationship to the family (optional)<input type="text" name="relationship" maxlength="80"></label>' +
      '<label>Message<textarea name="message" required maxlength="4000"></textarea></label>' +
      '<label>Photo or PDF (optional, up to 10 MB)<input type="file" name="file" accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"></label>' +
      '<button type="submit">Submit</button>' +
      '<div class="comment-status" hidden></div>' +
      "</form>"
    );
  }

  async function loadComments(personId, box) {
    var list = box.querySelector(".comment-list");
    var empty = box.querySelector(".comment-empty");
    try {
      var res = await fetch("/api/comments?person_id=" + encodeURIComponent(personId));
      var data = await res.json();
      var items = data.comments || [];
      if (!items.length) {
        list.innerHTML = "";
        empty.hidden = false;
        return;
      }
      empty.hidden = true;
      list.innerHTML = items.map(commentHtml).join("");
    } catch (err) {
      empty.hidden = false;
      empty.textContent = "Comments could not be loaded.";
    }
  }

  function attach(personId) {
    var body = document.getElementById("pBody");
    if (!body) return;
    var existing = body.querySelector(".comment-box");
    if (existing) existing.remove();
    var box = document.createElement("div");
    box.className = "comment-box";
    box.innerHTML =
      "<h3>Comments &amp; corrections</h3>" +
      '<p class="comment-empty">No comments yet.</p>' +
      '<ul class="comment-list"></ul>' +
      "<h3>Suggest a correction or add info</h3>" +
      formHtml(personId);
    body.appendChild(box);
    loadComments(personId, box);
    box.querySelector("form").addEventListener("submit", async function (event) {
      event.preventDefault();
      var form = event.currentTarget;
      var status = form.querySelector(".comment-status");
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
        loadComments(personId, box);
      } catch (err) {
        status.textContent = "Could not submit.";
        button.disabled = false;
      }
    });
  }

  var original = window.openBio;
  if (typeof original !== "function") return;
  window.openBio = function (id) {
    original(id);
    attach(id);
  };
})();
