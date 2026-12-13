// Familienkalender: lädt Termine vom Apps-Script (siehe apps-script/README.md)
// und zeigt sie in <div id="termine" data-tage="14" data-max="0"></div> an.
(function () {
  var box = document.getElementById('termine');
  if (!box) return;

  var KEY_URL = 'kalenderQuelle';
  var KEY_CACHE = 'kalenderCache';
  var tage = parseInt(box.dataset.tage || '14', 10);
  var max = parseInt(box.dataset.max || '0', 10); // 0 = alle

  // Quelle einmalig per ?quelle=<Web-App-URL> setzen, danach aus localStorage
  var param = new URLSearchParams(location.search).get('quelle');
  if (param) {
    localStorage.setItem(KEY_URL, param);
    history.replaceState(null, '', location.pathname);
  }
  var quelle = localStorage.getItem(KEY_URL);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function tagKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function lokal(s) { // "YYYY-MM-DD" als lokales Datum
    var p = s.split('-');
    return new Date(+p[0], p[1] - 1, +p[2]);
  }
  function zeit(d) { return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); }

  function tagLabel(d, heute) {
    var diff = Math.round((d - heute) / 86400000);
    if (diff === 0) return 'Heute';
    if (diff === 1) return 'Morgen';
    return d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function zeigeHinweis(text) {
    box.textContent = '';
    box.appendChild(el('div', 'kal-hinweis', text));
  }

  function zeige(daten) {
    var heute = new Date(); heute.setHours(0, 0, 0, 0);
    var bis = new Date(heute.getTime() + tage * 86400000);
    var jetzt = new Date();
    var tageMap = {};

    function add(d, eintrag) {
      if (d < heute || d >= bis) return;
      var k = tagKey(d);
      (tageMap[k] = tageMap[k] || { datum: new Date(d), liste: [] }).liste.push(eintrag);
    }

    daten.termine.forEach(function (t) {
      if (t.ganztag) {
        // Mehrtägige Termine an jedem Tag zeigen
        for (var d = lokal(t.start), e = lokal(t.ende); d < e; d.setDate(d.getDate() + 1)) {
          add(new Date(d), { t: t, sort: '' });
        }
      } else {
        var s = new Date(t.start), en = new Date(t.ende);
        if (en <= jetzt) return; // vorbei
        var tag = new Date(s); tag.setHours(0, 0, 0, 0);
        if (tag < heute) tag = new Date(heute);
        add(tag, { t: t, zeit: s < heute ? 'bis' : zeit(s), bis: s < heute ? zeit(en) : '–' + zeit(en), sort: s.toISOString() });
      }
    });

    var keys = Object.keys(tageMap).sort();
    box.textContent = '';
    if (!keys.length) { zeigeHinweis('Keine Termine in den nächsten ' + tage + ' Tagen 🎉'); return; }

    var anzahl = 0;
    keys.some(function (k) {
      var tag = tageMap[k];
      var istHeute = k === tagKey(heute);
      tag.liste.sort(function (a, b) { return a.sort < b.sort ? -1 : a.sort > b.sort ? 1 : 0; });

      var gruppe = el('section', 'kal-tag' + (istHeute ? ' heute' : ''));
      var kopf = el('div', 'kal-kopf');
      kopf.appendChild(el('span', 'kal-tagnr', String(tag.datum.getDate())));
      var name = el('span', 'kal-tagname');
      var label = tagLabel(tag.datum, heute);
      name.appendChild(el('b', null, label.length < 8 ? label : tag.datum.toLocaleDateString('de-DE', { weekday: 'long' })));
      var monat = tag.datum.toLocaleDateString('de-DE', { month: 'long' });
      name.appendChild(el('small', null, label.length < 8
        ? tag.datum.toLocaleDateString('de-DE', { weekday: 'long' }) + ' · ' + monat
        : monat));
      kopf.appendChild(name);
      gruppe.appendChild(kopf);

      tag.liste.forEach(function (x) {
        if (max && anzahl >= max) return;
        anzahl++;
        var row = el('div', 'kal-termin' + (x.t.ganztag ? ' ganztag' : ''));
        row.style.setProperty('--farbe', x.t.farbe || '#1abc9c');
        if (!x.t.ganztag) {
          var z = el('span', 'kal-zeit');
          z.appendChild(el('b', null, x.zeit));
          if (x.bis) z.appendChild(el('small', null, x.bis));
          row.appendChild(z);
        }
        var info = el('span', 'kal-info');
        info.appendChild(el('span', 'kal-titel', x.t.titel || '(ohne Titel)'));
        if (x.t.ort) info.appendChild(el('span', 'kal-ort', '📍 ' + x.t.ort));
        row.appendChild(info);
        gruppe.appendChild(row);
      });
      box.appendChild(gruppe);
      return max && anzahl >= max;
    });
  }

  function laden() {
    if (!quelle) {
      zeigeHinweis('Kalender noch nicht eingerichtet – siehe apps-script/README.md');
      return;
    }
    fetch(quelle + (quelle.indexOf('?') < 0 ? '?' : '&') + 'tage=' + tage)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (daten) {
        localStorage.setItem(KEY_CACHE, JSON.stringify(daten));
        zeige(daten);
      })
      .catch(function () {
        // Offline: letzte bekannte Termine anzeigen
        var cache = localStorage.getItem(KEY_CACHE);
        if (cache) zeige(JSON.parse(cache));
        else zeigeHinweis('Kalender nicht erreichbar');
      });
  }

  var cache = localStorage.getItem(KEY_CACHE);
  if (quelle && cache) zeige(JSON.parse(cache)); // sofort etwas zeigen
  laden();
  setInterval(laden, 10 * 60000);
})();
