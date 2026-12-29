(function () {
  var COLORS = {
    birth: "#1d4e89",
    baptism: "#2f6f8f",
    marriage: "#8a4b08",
    residence: "#2f6b45",
    death: "#7a3040",
    burial: "#4a4458",
    probate: "#6b5344",
    mixed: "#3d4654",
  };
  var LABELS = {
    birth: "Birth",
    baptism: "Baptism",
    marriage: "Marriage",
    residence: "Residence",
    death: "Death",
    burial: "Burial",
    probate: "Probate address",
  };

  var state = { events: [], places: {}, person: null };
  var map = L.map("map", { scrollWheelZoom: true });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap",
  }).addTo(map);
  map.setView([53.2, -2.2], 6);
  var cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 42 });
  map.addLayer(cluster);

  function esc(value) {
    return String(value || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function selectedTypes() {
    return Array.prototype.map.call(document.querySelectorAll('input[name="type"]:checked'), function (input) {
      return input.value;
    });
  }

  function selectedSide() {
    var checked = document.querySelector('input[name="side"]:checked');
    return checked ? checked.value : "all";
  }

  function yearBounds() {
    var from = Number(document.getElementById("yearFrom").value);
    var to = Number(document.getElementById("yearTo").value);
    if (from > to) {
      var swap = from;
      from = to;
      to = swap;
    }
    return { from: from, to: to };
  }

  function matches(event) {
    if (selectedTypes().indexOf(event.type) === -1) return false;
    var side = selectedSide();
    if (side !== "all" && event.side !== side && event.side !== "joined") return false;
    if (state.person && event.personId !== state.person) return false;
    var years = yearBounds();
    if (event.year && (event.year < years.from || event.year > years.to)) return false;
    return true;
  }

  function pinColor(events) {
    var types = {};
    events.forEach(function (event) { types[event.type] = true; });
    var keys = Object.keys(types);
    return keys.length === 1 ? COLORS[keys[0]] : COLORS.mixed;
  }

  function renderLegend() {
    var html = Object.keys(LABELS).map(function (type) {
      return '<span><i style="background:' + COLORS[type] + '"></i>' + LABELS[type] + "</span>";
    }).join("");
    html += '<span><i style="background:' + COLORS.mixed + '"></i>More than one kind</span>';
    document.getElementById("mapLegend").innerHTML = html;
  }

  function openPlace(town, events) {
    var panel = document.getElementById("placePanel");
    document.getElementById("placeTitle").textContent = town;
    var rows = events.slice().sort(function (a, b) {
      return (a.year || 9999) - (b.year || 9999) || a.name.localeCompare(b.name);
    });
    document.getElementById("placeList").innerHTML = rows.map(function (event) {
      var year = event.year ? String(event.year) : "Year not recorded";
      return "<li><a href=\"/?person=" + encodeURIComponent(event.personId) + "\">" + esc(event.name) + "</a> · " +
        esc(LABELS[event.type] || event.type) + " · " + esc(year) + "</li>";
    }).join("");
    panel.hidden = false;
  }

  function render() {
    var years = yearBounds();
    document.getElementById("yearLabel").textContent = years.from + "–" + years.to + ", and events with no year";
    var visible = state.events.filter(matches);
    var byTown = {};
    visible.forEach(function (event) {
      if (!state.places[event.town]) return;
      if (!byTown[event.town]) byTown[event.town] = [];
      byTown[event.town].push(event);
    });
    cluster.clearLayers();
    var bounds = [];
    Object.keys(byTown).forEach(function (town) {
      var place = state.places[town];
      var events = byTown[town];
      var marker = L.marker([place.lat, place.lon], {
        icon: L.divIcon({
          className: "map-pin",
          html: '<span style="background:' + pinColor(events) + '"></span>',
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        }),
        title: town,
      });
      marker.on("click", function () { openPlace(town, events); });
      cluster.addLayer(marker);
      bounds.push([place.lat, place.lon]);
    });
    if (bounds.length) map.fitBounds(bounds, { padding: [28, 28], maxZoom: state.person ? 8 : 6 });
    var panel = document.getElementById("placePanel");
    if (!panel.hidden) {
      var town = document.getElementById("placeTitle").textContent;
      if (byTown[town]) openPlace(town, byTown[town]);
      else panel.hidden = true;
    }
  }

  function bindFilters() {
    document.getElementById("mapFilters").addEventListener("input", render);
    document.getElementById("mapFilters").addEventListener("change", render);
    document.getElementById("filterToggle").addEventListener("click", function () {
      var form = document.getElementById("mapFilters");
      var open = form.classList.toggle("open");
      this.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.getElementById("placeClose").addEventListener("click", function () {
      document.getElementById("placePanel").hidden = true;
    });
  }

  renderLegend();
  bindFilters();
  var params = new URLSearchParams(location.search);
  state.person = params.get("person");

  fetch("/map/data").then(function (res) { return res.json(); }).then(function (data) {
    state.events = data.events || [];
    state.places = data.places || {};
    var years = state.events.map(function (event) { return event.year; }).filter(Boolean);
    if (years.length) {
      var min = Math.min.apply(null, years);
      var max = Math.max.apply(null, years);
      ["yearFrom", "yearTo"].forEach(function (id) {
        document.getElementById(id).min = min;
        document.getElementById(id).max = max;
      });
      document.getElementById("yearFrom").value = min;
      document.getElementById("yearTo").value = max;
    }
    if (state.person) {
      var hit = state.events.find(function (event) { return event.personId === state.person; });
      var note = document.getElementById("personFilter");
      note.hidden = false;
      note.innerHTML = hit
        ? "Showing places for " + esc(hit.name) + '. <a href="/map">Show everyone</a>.'
        : "No mapped places for this person. <a href=\"/map\">Show everyone</a>.";
    }
    render();
    setTimeout(function () { map.invalidateSize(); }, 50);
  }).catch(function () {
    document.getElementById("mapLegend").textContent = "The map data could not be loaded.";
  });
})();
