# Familienkalender einrichten

Google Kalender erlaubt keinen direkten Abruf aus dem Browser (CORS). Dieses
kleine Google-Apps-Script liest die Termine in deinem Google-Konto und gibt sie
als JSON ans Dashboard. Keine Zugangsdaten im Repo.

1. https://script.google.com öffnen > **Neues Projekt**.
2. Inhalt von `Kalender.gs` einfügen. In `KALENDER` die gewünschten
   Kalender-IDs eintragen (Google Kalender > Einstellungen > Kalender >
   *Kalender integrieren* > **Kalender-ID**).
3. Projekteinstellungen (Zahnrad): Zeitzone **Europe/Berlin**.
4. **Bereitstellen > Neue Bereitstellung** > Typ **Web-App**:
   - Ausführen als: **Ich**
   - Zugriff: **Jeder**
   - Kalenderzugriff bestätigen.
5. Die Web-App-URL (`https://script.google.com/macros/s/.../exec`) kopieren.
6. Auf dem Tablet **einmal** öffnen:
   `.../kalender.html?quelle=<Web-App-URL>`
   Die Adresse wird im Browser des Tablets gespeichert (localStorage) und
   danach automatisch genutzt, auch auf der Startseite.

Die Web-App-URL ist wie ein Passwort: wer sie kennt, sieht die Termine.
Nicht ins Repo committen. Neue URL erzeugen = neue Bereitstellung anlegen und
die alte archivieren.

Nach Änderungen am Skript: *Bereitstellungen verwalten* > Bearbeiten >
Version **Neue Version** (URL bleibt gleich).
