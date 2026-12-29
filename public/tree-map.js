(function () {
  function esc(value) {
    return String(value || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var placesByPerson = null;

  function loadPlaces() {
    if (placesByPerson) return Promise.resolve(placesByPerson);
    return fetch("/map/data").then(function (res) { return res.json(); }).then(function (data) {
      placesByPerson = {};
      (data.events || []).forEach(function (event) {
        if (!placesByPerson[event.personId]) placesByPerson[event.personId] = [];
        var list = placesByPerson[event.personId];
        if (list.indexOf(event.town) === -1) list.push(event.town);
      });
      return placesByPerson;
    });
  }

  function attach(personId) {
    var body = document.getElementById("pBody");
    if (!body) return;
    var existing = body.querySelector(".places-box");
    if (existing) existing.remove();
    var box = document.createElement("div");
    box.className = "panel-sec places-box";
    box.innerHTML = "<h3>Places</h3><p class=\"places-note\">Loading places…</p>";
    var comments = body.querySelector(".comment-box");
    if (comments) body.insertBefore(box, comments);
    else body.appendChild(box);
    loadPlaces().then(function (index) {
      var towns = index[personId] || [];
      if (!towns.length) {
        box.innerHTML = "<h3>Places</h3><p class=\"places-note\">No town or parish is recorded for this person.</p>";
        return;
      }
      box.innerHTML = "<h3>Places</h3><p>" + towns.map(esc).join(", ") +
        '</p><p><a href="/map?person=' + encodeURIComponent(personId) + '">Show these places on the map</a></p>';
    }).catch(function () {
      box.innerHTML = '<h3>Places</h3><p><a href="/map?person=' + encodeURIComponent(personId) + '">Show places on the map</a></p>';
    });
  }

  var original = window.openBio;
  if (typeof original === "function") {
    window.openBio = function (id) {
      original(id);
      attach(id);
    };
  }

  var params = new URLSearchParams(location.search);
  var person = params.get("person");
  if (person && typeof window.openBio === "function") {
    setTimeout(function () { window.openBio(person); }, 200);
  }
})();
