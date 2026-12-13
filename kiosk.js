// Uhr + Datum, Selbstheilung per Reload. Wird von allen Seiten eingebunden.
(function () {
  var timeEl = document.getElementById('clock-time');
  var dateEl = document.getElementById('clock-date');
  var dateFmt = { weekday: 'long', day: 'numeric', month: 'long' };

  function tick() {
    var now = new Date();
    if (timeEl) timeEl.textContent = now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    if (dateEl) dateEl.textContent = now.toLocaleDateString('de-DE', dateFmt);
  }
  tick();
  // Auf die volle Minute synchronisieren, danach minütlich
  setTimeout(function () { tick(); setInterval(tick, 60000); }, 60000 - Date.now() % 60000);

  // Seite periodisch neu laden (Daten frisch halten, Speicherlecks der Widgets vermeiden).
  // Intervall in Minuten per <body data-reload="30">, 0 = aus.
  var minutes = parseInt(document.body.dataset.reload || '0', 10);
  if (minutes > 0) {
    setTimeout(function () {
      if (navigator.onLine !== false) location.reload();
    }, minutes * 60000);
  }

  // Nach Netzwerkausfall neu laden, damit leere iframes wieder Inhalt bekommen
  window.addEventListener('online', function () {
    setTimeout(function () { location.reload(); }, 5000);
  });

  // Zurück-Buttons
  Array.prototype.forEach.call(document.querySelectorAll('.back'), function (b) {
    b.addEventListener('click', function () { location.href = 'index.html'; });
  });
})();
