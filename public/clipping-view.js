(function () {
  var dataNode = document.getElementById("clip-data");
  var stage = document.getElementById("clip-stage");
  var frame = document.getElementById("clip-frame");
  var image = document.getElementById("clip-image");
  var toggle = document.getElementById("clip-toggle");
  var picks = document.getElementById("clip-picks");
  if (!dataNode || !stage || !frame || !image || !toggle) return;

  var data;
  try {
    data = JSON.parse(dataNode.textContent || "{}");
  } catch (err) {
    return;
  }

  var boxes = Array.isArray(data.boxes) ? data.boxes : [];
  var groups = groupBoxes(boxes);
  var active = 0;
  var fullPage = false;

  function groupBoxes(list) {
    var items = list
      .map(function (box) {
        return box.slice();
      })
      .sort(function (a, b) {
        return a[1] - b[1] || a[0] - b[0];
      });
    var merged = [];
    for (var i = 0; i < items.length; i++) {
      var box = items[i];
      var last = merged[merged.length - 1];
      if (last && box[1] <= last[3] + 48) {
        last[0] = Math.min(last[0], box[0]);
        last[1] = Math.min(last[1], box[1]);
        last[2] = Math.max(last[2], box[2]);
        last[3] = Math.max(last[3], box[3]);
      } else {
        merged.push(box);
      }
    }
    return merged;
  }

  function padBox(box) {
    var width = image.naturalWidth || data.width;
    var height = image.naturalHeight || data.height;
    var boxW = Math.max(1, box[2] - box[0]);
    var boxH = Math.max(1, box[3] - box[1]);
    var padX = Math.max(40, Math.round(boxW * 0.08));
    var padY = Math.max(40, Math.round(boxH * 0.12));
    return [
      Math.max(0, box[0] - padX),
      Math.max(0, box[1] - padY),
      Math.min(width, box[2] + padX),
      Math.min(height, box[3] + padY),
    ];
  }

  function currentBox() {
    if (!groups.length) return null;
    return groups[Math.min(active, groups.length - 1)];
  }

  function renderPicks() {
    if (!picks) return;
    picks.innerHTML = "";
    if (groups.length < 2) {
      picks.hidden = true;
      return;
    }
    picks.hidden = false;
    groups.forEach(function (_box, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = "Article " + (index + 1);
      button.setAttribute("aria-pressed", index === active ? "true" : "false");
      button.addEventListener("click", function () {
        active = index;
        fullPage = false;
        render();
      });
      picks.appendChild(button);
    });
  }

  function showCrop() {
    var box = currentBox();
    var naturalW = image.naturalWidth;
    var naturalH = image.naturalHeight;
    if (!box || !naturalW || !naturalH) {
      showFull(false);
      return;
    }
    var crop = padBox(box);
    var cropW = Math.max(1, crop[2] - crop[0]);
    var cropH = Math.max(1, crop[3] - crop[1]);
    var stageW = Math.max(1, stage.clientWidth);
    var scale = stageW / cropW;
    var drawW = naturalW * scale;
    var drawH = naturalH * scale;
    frame.style.width = stageW + "px";
    frame.style.height = Math.round(cropH * scale) + "px";
    frame.style.marginTop = "0";
    image.style.width = drawW + "px";
    image.style.height = drawH + "px";
    image.style.marginLeft = -Math.round(crop[0] * scale) + "px";
    image.style.marginTop = -Math.round(crop[1] * scale) + "px";
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  }

  function showFull(scrollToArticle) {
    var naturalW = image.naturalWidth;
    var naturalH = image.naturalHeight;
    var stageW = Math.max(1, stage.clientWidth);
    frame.style.width = stageW + "px";
    frame.style.height = "auto";
    frame.style.marginTop = "0";
    image.style.width = "100%";
    image.style.height = "auto";
    image.style.marginLeft = "0";
    image.style.marginTop = "0";
    if (!scrollToArticle) return;
    var box = currentBox();
    if (!box || !naturalW || !naturalH) {
      stage.scrollTop = 0;
      return;
    }
    var scale = stageW / naturalW;
    var top = Math.max(0, box[1] * scale - 12);
    stage.scrollTop = top;
  }

  function render() {
    document.body.classList.toggle("full", fullPage);
    toggle.textContent = fullPage ? "Show article" : "Show full page";
    toggle.setAttribute("aria-pressed", fullPage ? "true" : "false");
    renderPicks();
    if (fullPage) showFull(true);
    else showCrop();
    document.body.classList.add("ready");
  }

  toggle.addEventListener("click", function () {
    fullPage = !fullPage;
    render();
  });

  function ready() {
    render();
  }

  if (image.complete && image.naturalWidth) ready();
  else image.addEventListener("load", ready);
  window.addEventListener("resize", function () {
    if (image.naturalWidth) render();
  });
})();
