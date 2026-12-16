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

## 1. Aus der Idee ein Bild entwickeln

Übernimm Motiv, Stimmung, Stil, Interaktion, vorhandenen Code und technische Grenzen. Ergänze offene Details eigenständig. Nutze bei knappen Aufträgen die [Beispiele](references/beispiele.md) als Anleitung, wie sich aus einem Motiv spezifische Entscheidungen ergeben. Übertrage keine Requisiten oder Wetterlagen aus anderen Szenen.

Suche erst bei der Umsetzung gezielt nach Bildreferenzen für Proportionen, Oberflächen aus der Nähe und die gewünschte Lichtsituation. Öffne und betrachte die Bilder mit den verfügbaren visuellen Werkzeugen. Beginne mit Nutzervorlagen. Beachte Offline-Vorgaben. Halte pro Referenz eine konkrete Beobachtung und ihre Auswirkung auf die Szene fest. Trenne Beobachtungen von Annahmen, falls Bilder fehlen.

Schreibe einen ausführbaren Auftrag in der Sprache des Nutzers. Beginne mit einem Imperativ, der Motiv, Zielplattform, Echtzeitdarstellung, Fotorealismus, HDR und indirektes Licht zusammenführt. Für das Web verwende Three.js. Mache die Umsetzung vollständig im Code zum Standard. Fülle die vier Abschnitte mit konkreten Entscheidungen. Verknüpfe Ursache und sichtbare Wirkung, etwa die Lage eines Dachüberstands mit einer trockenen Stelle auf dem Boden.

- **Kulisse und Motive.** Was zieht zuerst den Blick an? Welche Kanten rahmen das Motiv ein? Woran erkennt man Größe, Ort und Nutzung? Welche Details entdeckt man erst beim Näherkommen?
- **Licht und Atmosphäre.** Woher kommt das stärkste Licht? Welche Flächen werfen es zurück? Welcher Materialkontrast prägt das Bild? Welche Rolle spielen Luft, Tageszeit und Umgebung?
- **Kamera und Erlebnis.** Wo startet der Betrachter, was kann er tun, was verändert sich dabei? Lege eine zweite Ansicht fest, die etwas Neues zeigt.
- **Entwicklungsablauf und Qualitätskriterien.** Beauftrage die ausführende KI ausdrücklich mit Bildrecherche und visueller Auswertung, Start im Browser oder Zieleditor, echter Bedienung, Screenshots aus mehreren Perspektiven und iterativer Korrektur. Benenne mindestens einen motivspezifischen Fehler und eine Bewegung, die ihn aufdeckt. Fordere einen Vorher-Nachher-Vergleich und eine Prüfung der Echtzeitfähigkeit.

Plane bei umfangreichen Szenen und erlaubter Delegation parallele Arbeit. Verteile unabhängige Arbeiten an Licht und Renderer, Raum und Geometrie, Requisiten und Materialien. Vereinbare vorher Maße, Achsen, Anschlusspunkte, Startwert für Zufallszahlen und Leistungsbudget. Eine Stelle integriert die Teile und beurteilt das Gesamtbild.

**Bei Effort 1 oder „nur Prompt“ hier enden.** Gib ausschließlich den ausformulierten Prompt aus, ohne Vorrede, Leerstellen oder Bericht. Beschreibe die Arbeit als Anweisung für die ausführende KI. Integriere passende Licht-, Material- und Kameratechniken aus den folgenden Abschnitten und bei großen Szenen die konkrete Arbeitsteilung. Behaupte keine bereits recherchierten Bilder, Messungen oder Tests.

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

Liefere Startbefehl, Steuerung, aussagekräftige Aufnahmen und einen kurzen Prüfbericht mit konkreten Verbesserungen und verbleibenden Grenzen. Nenne verwendete Referenzen. Falls Browser, WebGL oder Bildbetrachtung fehlen, führe mögliche Teilprüfungen durch und kennzeichne genau, was ungeprüft blieb.
