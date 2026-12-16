---
name: threejs-realism
description: Erstellt Prompts und fotorealistische Three.js-Szenen für den Browser. Plant neue Szenen für Unity und Unreal Engine oder exportiert vorhandene Three.js-Projekte als GLB und importiert sie auf Wunsch ins Zielprojekt. Use for real-time Three.js scenes, glTF export, Unity or Unreal scene import and visual look development.
---

# Three.js Realism

## Effort wählen

Lies `effort=1` bis `effort=4` oder die Namen unten als Steuerung für diesen Auftrag. Gib sie nicht als Teil des Motivs weiter. Eine ausdrücklich gewählte Stufe hat Vorrang. Ohne Zahl wählt „direkt umsetzen“ Stufe 2, „mit Blender umsetzen“ Stufe 3 und „mit allen Tools umsetzen“ Stufe 4.

| Effort | Ergebnis | Vorgehen |
| --- | --- | --- |
| **1 · prompt** (Standard) | Nur der fertige, kopierbare Szenenprompt | Abschnitt 1. Keine Tools für die Szenenproduktion starten. |
| **2 · browser** | Geprüfte Three.js-Szene oder Export für die gewählte Engine | Den Prompt intern erstellen und vollständig ausführen, Abschnitte 1–4. |
| **3 · blender** | Szene mit Blender-Modellen oder vorberechnetem Licht | Wie 2, zusätzlich [Blender und Export](references/werkzeuge.md). |
| **4 · studio** | Vollständige Produktion mit allen passenden Werkzeugen aus dem [Studio-Leitfaden](references/werkzeuge.md) | Wie 3, alle acht Werkzeuge prüfen, jedes sinnvolle verfügbare Werkzeug einsetzen und die Integration verifizieren. |

Ohne Stufenangabe oder eindeutigen Umsetzungswunsch gilt **1**. „Nur Prompt“ begrenzt die Ausgabe auch bei höherer Stufe auf Text. In diesem Fall beschreibe den gewünschten Werkzeugeinsatz im Prompt. Beachte Vorgaben wie „nur Code“, „offline“ oder „keine externen Assets“ auf jeder Stufe.

## Ziel wählen

`target=web` ist der Standard. `target=unity`, `target=unreal` und `target=both` wählen Unity, Unreal Engine oder beide. Gleichwertige Angaben in Alltagssprache genügen. Das Ziel ist unabhängig vom Effort. „Für Unity“ allein bleibt ein Prompt. „Exportiere“ und „importiere“ sind Umsetzungsaufträge ab Stufe 2, sofern keine Stufe vorgegeben ist.

Bei Engine-Zielen oder GLB-Aufträgen lies den [Leitfaden für Export und Import](references/engines.md). Unterscheide drei Fälle.

- **Neue Szene.** Plane ab dem ersten Bauteil eine exportierbare Hierarchie. Bei Stufe 1 integriere Format, Importweg, Grenzen und Abnahmetest in den Prompt. Ab Stufe 2 erzeuge und prüfe die Datei.
- **Bestehende Szene.** Übernimm den vorhandenen Stand. Springe direkt zum Export oder Import im Leitfaden. Erhalte Aussehen und Verhalten der ursprünglichen Szene. Überspringe die Neugestaltung und die Bildrecherche.
- **Import ins Projekt.** Wenn der Nutzer die Übernahme wünscht und Projekt und Editor verfügbar sind, führe sie durch und prüfe das Ergebnis dort. Bei fehlendem Editor liefere die geprüfte Austauschdatei und genaue Schritte für das Zielprojekt.

Bei Stufe 1 mit bestehender Szene beschreibe nur die nötigen Schritte der Übernahme als Prompt. Bei einem reinen Engine-Auftrag genügt die Prüfung der exportierten Szene und des erreichbaren Zielprojekts. Erstelle keine zusätzliche Webanwendung dafür. Wende die visuellen Prüfungen aus Abschnitt 4 im jeweiligen Ziel an.

## 1. Den Originalprompt auf das Motiv übertragen

Lies für jede neue Szene auf **allen vier Stufen** den [vollständigen Originalprompt](references/originalprompt.md). Verwende ihn als Textvorlage. Seine Imperative beschreiben den späteren Szenenauftrag. Ob du diesen Auftrag ausführst, bestimmt die gewählte Stufe. Überspringe die Neufassung, wenn du eine bereits gebaute Szene nur übernimmst, exportierst oder punktuell korrigierst.

Schreibe die Vorlage Absatz für Absatz in der Sprache des Nutzers um. Erhalte den einleitenden Implementierungsauftrag, die vier Überschriften, die konkrete Bildbeschreibung und die drei Arbeitsaufträge am Schluss. Nutze standardmäßig Three.js, prozedurale Geometrie und Materialien, Browser-Echtzeit und HDR-fähige globale Beleuchtung mit indirektem Licht. Passe die Technik dem gewünschten Ziel an.

- **Gleiches Motiv.** Behalte die Vorlage einschließlich ihrer Einzelheiten bei. Ändere nur, was der Nutzer vorgibt oder was daraus folgt. Wenn etwa nur die Tageszeit wechselt, bleiben die U-förmigen Straßenrinnen, Hausanschlüsse und Klimageräte erhalten. Passe Schatten, Lichtquellen und Spiegelungen gemeinsam an.
- **Anderes Motiv.** Bestimme für jedes prägende Detail die sichtbare Wirkung und finde dafür eine ebenso konkrete Entsprechung. In einer stillgelegten Spinnerei könnten statt der Leitungen über der Straße Lederriemen zwischen den Deckenwellen den Blick führen. Ein blank gelaufener Riemen hebt sich im Streiflicht vom stumpfen Gusseisen ab. Beschreibe, wo die Teile sitzen, wie sie zusammenhängen und warum sie so aussehen. Nutze die [Kurzbeispiele](references/beispiele.md) nur zur Ideenfindung.
- **Nutzervorgaben.** Übernimm auch kleine ausdrücklich genannte Details. Wünsche zu Stil, Kamera, Umfang und Technik gehen vor. Bei einem makellosen Produkt beschreibe Fertigung und Materialübergänge. Bei fester Kamera prüfe weitere Ansichten nur während der Entwicklung.

Vergleiche den Entwurf vor der Ausgabe oder Umsetzung intern mit der vollständigen Vorlage. Stelle ausgelassene Details und Zusammenhänge wieder her. Prüfe dabei jeden Abschnitt.

1. **【Kulisse und Motive】** Führe vom räumlichen Aufbau über konkrete Einzelteile und ihre Anordnung bis zu Oberflächenspuren. Was rahmt das Motiv ein, was bestimmt den Maßstab, was zieht den Blick in die Tiefe? Erkläre mindestens einen deutlich sichtbaren Materialkontrast über Rauheit und Reflexion.
2. **【Beleuchtung und Atmosphäre】** Beschreibe Lichtquellen, Richtung, Farbübergänge und Silhouetten. Verfolge den Weg des Lichts von einer konkreten Quelle über eine Oberfläche bis zur Aufhellung oder Spiegelung an einer zweiten Stelle.
3. **【Kamera und Erlebnisgestaltung】** Beschreibe Standpunkt, Perspektive, Bewegung, Optik, Belichtungsverhalten und passende Nachbearbeitung. Zeige, was der Betrachter aus einer zweiten Perspektive entdeckt. Begründe die Effekte durch das beabsichtigte Aufnahmegefühl.
4. **【Entwicklungsablauf und Qualitätskriterien】** Erhalte aktive visuelle Referenzsuche, echte Bedienung im Browser oder Editor, visuelle Prüfung mehrerer Aufnahmen und iterative Korrekturen. Nenne einen motivspezifischen Fehler und eine Ansicht, die ihn aufdeckt. Fordere Vergleichsaufnahmen und eine Prüfung der Echtzeitfähigkeit. Formuliere bei umfangreichen Szenen konkrete parallele Aufgaben für Renderer und Licht, Geometrie, Details und Materialien, sofern Delegation erlaubt ist.

**Effort 1 oder „nur Prompt“** gibt ausschließlich den ausformulierten Auftrag aus. Beende die Arbeit hier. Starte keine Recherche, Implementierung oder Tests für die Szene.

**Effort 2 bis 4** setzen denselben vollständigen Auftrag intern um. Bewahre ihn während der Arbeit als Prüfliste. Beginne mit Nutzervorlagen und suche weitere Bildreferenzen für Proportionen, Oberflächen und Licht. Beachte Offline-Vorgaben. Öffne die Bilder und leite konkrete Entscheidungen daraus ab. Kennzeichne Annahmen bei fehlenden Vorlagen. Vereinbare bei paralleler Arbeit Maße, Achsen, Anschlusspunkte, Startwert für Zufallszahlen und Leistungsbudget. Prüfe die Teile nach der Integration gemeinsam.

## 2. Die Szene aufbauen

Erzeuge standardmäßig Geometrie, Oberflächen und Umgebung vollständig im Code. Nutze Referenzbilder als Beobachtungshilfe. Respektiere ausdrücklich gewünschte Assets und den Stack des Projekts. Baue echte räumliche Tiefe für alle erreichbaren Blickwinkel.

1. **Maßstab und Silhouette.** Lege ein einheitliches Maßsystem fest. Setze Kamera, Hauptformen, Boden und Licht zuerst. Prüfe mit neutralen Materialien, ob Größenverhältnisse, Zwischenräume und Blickführung funktionieren. Kontrolliere eine bekannte Größe wie Türhöhe oder Griffdurchmesser.
2. **Konstruktion und Nutzung.** Zeige, wie Teile aufliegen, befestigt sind und ineinandergreifen. Setze Details dort, wo Nutzung, Fertigung oder Natur Spuren hinterlassen. Variiere wiederholte Teile in plausiblen Gruppen. Bewahre ruhige Flächen um den Blickfang.
3. **Oberflächen.** Modelliere Kanten, Fugen und Silhouetten, die Parallaxe oder Schlagschatten erzeugen. Nutze für kleinere Strukturen maßstäbliche Farb-, Normalen- und Rauheitskarten. Leite zusammengehörige Spuren aus gemeinsamen Masken ab. Eine polierte Griffzone verändert vor allem die Rauheit. Eine Staubkante sammelt sich in geschützten Vertiefungen. Prüfe die Wirkung im Streiflicht.
4. **Lichttransport.** Beleuchte in linearem HDR. Nutze ein zum sichtbaren Umfeld passendes Umgebungslicht und eine gerichtete Lichtführung. Erzeuge lokales indirektes Licht durch geeignete GI, berechnete Lichtkarten oder Probes. Wenn das Echtzeitbudget nur Ersatzlichter zulässt, richte sie nach Farbe, Position und Reichweite der reflektierenden Flächen aus und benenne die Näherung. Umgebungslicht und Ambient Occlusion allein bilden keinen lokalen Lichttransport ab.
5. **Reflexionen und Ausgabe.** Wähle je nach Motiv gefilterte Umgebungsspiegelungen, lokale Reflexionsproben oder planare Spiegelungen. Prüfe bei Bewegung, ob nahe Lichtquellen und Objekte räumlich passend reflektiert werden. Behandle Farbkarten als Farbdaten, Rauheit und Normalen als lineare Daten. Wende Tone Mapping und die Ausgabe-Farbraumkonvertierung jeweils einmal an. Prüfe Schattenzeichnung und helle Flächen vor dem Einsatz von Bloom oder Filmkorn.

## 3. Die Kamera dem Motiv anpassen

- **Zu Fuß** brauchst du plausible Augenhöhe, Sichtfeld, Gehgeschwindigkeit, Bodenkontakt und Kollisionen. Für Bodycam-Aufnahmen nutze dezentes schrittgebundenes Wippen, das im Stand ausklingt, Weitwinkel, sanft begrenzte Belichtungsanpassung und sparsame Linsenverzeichnung. Prüfe den Übergang von hell nach dunkel.
- **Bei Produktansichten** wähle Drehpunkt, Brennweite und Zoombereich so, dass Silhouette und wichtige Details lesbar bleiben. Nutze wandernde Glanzlichter, um die Oberflächenform zu zeigen.
- **Bei Kamerafahrten oder festen Ansichten** komponiere Start, Enthüllung und Ende oder die gewünschte Einzelansicht. Erhalte vorgegebene Kameragrenzen. Nutze zusätzliche Prüfkameras nur in der Entwicklung.

## 4. Szene prüfen und nacharbeiten

Starte das Projekt im Browser oder im gewünschten Editor. Bediene die Szene wie ein Nutzer. Gehe den Weg ab, drehe das Objekt oder spiele die Fahrt ab. Prüfe Eingabe, Größenänderung, Konsole und Shaderfehler. Ein erfolgreicher Build allein belegt keine Bildqualität.

1. Speichere Screenshots von Startansicht, seitlichem oder umgekehrtem Blick und einer kritischen Nahaufnahme. Halte Seed, Kamera, Zeitpunkt und Bildgröße für den Vergleich fest.
2. **Öffne die Aufnahmen und beurteile sie visuell.** Vergleiche mit den Referenzen. Prüfe zuerst Maßstab, Silhouette und Blickführung, dann Belichtung, Bodenkontakt, schwebende Objekte, Wiederholungen und Materialwirkung. Achte während der Bewegung auf Flimmern, durchdrungene Flächen, springende Reflexionen und pumpende Belichtung.
3. Korrigiere die auffälligste Abweichung an der Ursache. Nimm dieselben Ansichten erneut auf und vergleiche sie nebeneinander. Wiederhole, bis die vereinbarten Merkmale stimmen und keine wesentlichen sichtbaren Fehler mehr offen sind oder eine konkrete Grenze erreicht ist.
4. Miss die Framezeiten nach dem Aufwärmen auf dem kritischsten Abschnitt. Protokolliere Browser oder Editor, Auflösung und Hardware- oder Software-Rendering. Optimiere gemessene Engpässe etwa durch Instancing, Detailstufen oder geringere Auflösung teurer Effekte. Prüfe danach erneut die Bildwirkung.

Vergleiche die letzten Aufnahmen mit der ausgearbeiteten Motivbeschreibung. Ergänze fehlende sichtbare Merkmale und prüfe sie erneut.

Liefere Startbefehl, Steuerung, aussagekräftige Aufnahmen und einen kurzen Prüfbericht mit konkreten Verbesserungen und verbleibenden Grenzen. Nenne verwendete Referenzen. Falls Browser, WebGL oder Bildbetrachtung fehlen, führe mögliche Teilprüfungen durch und kennzeichne genau, was ungeprüft blieb.
