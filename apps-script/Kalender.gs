/**
 * Kalender-Proxy für das Flur-Dashboard (Google Apps Script).
 *
 * Liest die Termine direkt aus Google Kalender (Serientermine werden von
 * Google aufgelöst) und liefert sie als JSON mit CORS-Freigabe aus.
 * So landet keine geheime iCal-Adresse im öffentlichen Repo oder bei
 * einem fremden CORS-Proxy.
 *
 * Einrichtung: siehe README im Ordner apps-script.
 */

// Kalender, die angezeigt werden. ID findest du in Google Kalender unter
// Einstellungen > [Kalender] > "Kalender integrieren" > Kalender-ID.
// 'primary' = dein Hauptkalender.
var KALENDER = [
  { id: 'primary' },
  // { id: 'xxxxxxxx@group.calendar.google.com', name: 'Familie' },
];

var MAX_TAGE = 31;

function doGet(e) {
  var tage = Math.min(parseInt((e && e.parameter.tage) || '14', 10) || 14, MAX_TAGE);
  var start = new Date();
  start.setHours(0, 0, 0, 0);
  var ende = new Date(start.getTime() + tage * 86400000);

  var termine = [];
  KALENDER.forEach(function (k) {
    var cal = k.id === 'primary' ? CalendarApp.getDefaultCalendar() : CalendarApp.getCalendarById(k.id);
    if (!cal) return;
    var farbe = cal.getColor();
    cal.getEvents(start, ende).forEach(function (ev) {
      termine.push({
        titel: ev.getTitle(),
        start: ev.isAllDayEvent() ? datum(ev.getAllDayStartDate()) : ev.getStartTime().toISOString(),
        ende: ev.isAllDayEvent() ? datum(ev.getAllDayEndDate()) : ev.getEndTime().toISOString(),
        ganztag: ev.isAllDayEvent(),
        ort: ev.getLocation() || '',
        kalender: k.name || cal.getName(),
        farbe: farbe
      });
    });
  });

  termine.sort(function (a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : 0; });

  return ContentService
    .createTextOutput(JSON.stringify({ stand: new Date().toISOString(), termine: termine }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Ganztägige Termine als lokales Datum (YYYY-MM-DD), ohne Zeitzonen-Verschiebung
function datum(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}
