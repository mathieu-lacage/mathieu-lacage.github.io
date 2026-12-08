// Mount the asciinema player on anything carrying a cast URL:
//   <div class="cast" data-cast="media/tour.cast"></div>
// Same options as the utrain docs (scripts/tour.py wrote the chapter markers
// into the cast; the font stack keeps the braille curves monospaced).
(function () {
  function mount() {
    document.querySelectorAll("[data-cast]").forEach(function (el) {
      if (el.dataset.mounted) return;
      el.dataset.mounted = "1";
      AsciinemaPlayer.create(el.dataset.cast, el, {
        fit: "height",                // fill the slide bottom, width follows the 100×30 cast
        markers: true,                // chapters: one per tour step
        poster: el.dataset.poster || "npt:0:45",  // a frame with a run in it, not the empty list
        terminalFontFamily:
          "Menlo, 'DejaVu Sans Mono', 'Cascadia Mono', ui-monospace, monospace",
      });
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
