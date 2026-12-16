# Three.js nach Unity und Unreal Engine

Wähle die Übergabe nach dem vorhandenen Projekt. Bei „importierbar“ liefere eine geprüfte Datei. Bei „importiere in mein Projekt“ führe den Import mit dem verfügbaren Editor oder dessen Automatisierung aus. Halte bei `target=both` den Prüfstand je Engine getrennt.

## Quelle und Umfang

- **Neubau.** Trenne die exportierbare Objektgruppe von Steuerung, Hilfsobjekten, Bildschirmfiltern und Debug-Kameras. Baue in Metern mit Y nach oben. Gib beweglichen Teilen eigene Drehpunkte und stabile, eindeutige Namen. Behalte lokale Transformationen und die Elternstruktur bei. Prüfe früh ein asymmetrisches Objekt mit bekanntem Maß.
- **Vorhandenes Three.js-Projekt.** Suche den Einstiegspunkt, die aktive Szene und den Zeitpunkt, an dem Modelle, Texturen und prozedurale Geometrie fertig sind. Halte Uhrzeit, Seed, Kameraposition und Animationszustand fest. Exportiere aus einem separaten Entwicklungseinstieg oder einer isolierten Kopie. Bewahre die Originalmaterialien und den aktuellen Arbeitsstand. Teile keine zu verändernden Geometrien oder Materialien mit der Live-Szene.
- **Vorhandene GLB oder Blender-Quelle.** Prüfe zuerst, ob du die Datei direkt übernehmen kannst. Vermeide erneute Konvertierung. Wenn das Projekt FBX verlangt, verwende einen passenden Exporter, etwa Blender, und prüfe Materialzuordnung und Clips erneut. Liefere Texturen mit.

## Portabler Export

Verwende standardmäßig eine eigenständige GLB mit eingebetteten Texturen. Prüfe vor dem Export diese Punkte.

1. Verwende PBR-Materialien mit Basisfarbe, Metallic, Rauheit, Normalen und Emission. Backe prozedurale Shader und Änderungen durch `onBeforeCompile` in Texturen oder Geometrie. Lege für dynamisches Wasser, Wettereinflüsse oder andere laufzeitabhängige Effekte eine passende Umsetzung im Zielprojekt fest.
2. Entferne Hilfsobjekte aus der Exportkopie. Wähle eine passende Detailstufe. Löse Instanzen für kleine Szenen unter Erhalt der Transformationen auf. Bei großen Szenen erhalte wiederverwendbare Module und platziere Instanzen im Ziel, wenn der Importer sie nicht direkt übernimmt.
3. Übertrage Bewegungen als explizite Animationsclips. Prüfe Namen, Dauer, Schleifen und Bindungen. Bake skriptgesteuerte Bewegungen bei Bedarf in Keyframes. Websteuerung, Kollisionen, Postprocessing, Umgebung und indirektes Licht brauchen eine eigene Prüfung oder Umsetzung in der Engine.
4. Überprüfe `userData` vor der Weitergabe. Entferne interne Pfade, Debugdaten und private Metadaten aus der Exportkopie.

### Im Browser aus Three.js exportieren

Kopiere [export-glb.mjs](../scripts/export-glb.mjs) neben das lokale Exportmodul. Das Hilfsmodul verwendet den [GLTFExporter](https://threejs.org/docs/pages/GLTFExporter.html) aus dem installierten Three.js-Paket. Übergib eine geladene `THREE.Scene` mit unverändertem Szenenursprung. Lege bei Bedarf eine transformierte Gruppe darunter. `clips` enthält die zugehörigen `AnimationClip`-Objekte, bei statischen Szenen ein leeres Array.

```js
import { exportGLB, downloadGLB } from './export-glb.mjs';

export async function saveScene(exportScene, clips = []) {
  const blob = await exportGLB(exportScene, clips);
  downloadGLB(blob, 'scene.glb');
}
```

Rufe die Funktion nach dem Laden aus einem lokalen Test oder einer Exportaktion auf. Speichere den echten Download im Ausgabeordner. Der Helfer prüft sichtbare Meshes, einige typische Exporthindernisse, Dateikopf und Clip-Anzahl. Verifiziere die Datei separat. Öffne sie mit einem frischen Loader ohne Zugriff auf die Quelldateien. Vergleiche Hierarchie, Maße, Texturen und Animationen. Prüfe sie bei verfügbarem [Khronos-Validator](https://github.com/KhronosGroup/glTF-Validator) lokal.

## Unity

1. Ermittle die Unity-Version aus `ProjectSettings/ProjectVersion.txt`, die Renderpipeline und die installierten Importer aus `Packages/manifest.json` und dem Projekt. Nutze den vorhandenen GLB-Importer. Fehlt er, verwende eine kompatible Version von [Unity glTFast](https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@6.0/manual/ImportEditor.html) (`com.unity.cloud.gltfast`), soweit die Projektvorgaben es zulassen. Vermeide konkurrierende Standardimporteure.
2. Lege die GLB bei gewünschtem Projektimport unter einem freien Pfad in `Assets/ThreeJSRealism/<Szene>/` ab. Lass den Editor importieren. Prüfe Konsole und erzeugtes Prefab. Instanziiere es in einer separaten Testszene, prüfe die Materialien in der aktiven Renderpipeline und speichere die vereinbarte Szene. Bewahre bestehende Prefab-Anpassungen und GUIDs beim Reimport.
3. Prüfe im Play Mode Maßstab, Ausrichtung, Normalen, Glanz, Clips und die benötigten Collider. Wenn du PBR-Karten manuell zuweist, beachte die Kanalbelegung des Zielshaders und die Umrechnung von Rauheit zu Glätte.

## Unreal Engine

1. Ermittle Projekt und Engine-Version über die `.uproject` und den installierten Editor. Prüfe die verfügbare [Interchange-Pipeline](https://dev.epicgames.com/documentation/en-us/unreal-engine/importing-assets-using-interchange-in-unreal-engine).
2. Für eine komplette Szene öffne ein separates Testlevel und verwende **File > Import Into Level** mit der GLB. Für einzelne Assets verwende den Import im Content Browser. Wähle einen freien Zielordner unter `/Game/ThreeJSRealism/`. Prüfe Importprotokoll, Actor-Hierarchie, Materialslots und Platzierungen und speichere die erzeugten Assets und das Testlevel.
3. Prüfe eine bekannte Länge, etwa einen Meter als 100 cm bei Standardmaßstab. Kontrolliere Z als Hochachse und die Blickrichtung. Vermeide eine zweite Achsen- oder Einheitenkorrektur nach automatischer Umrechnung. Prüfe Kollisionen, Materialien, Licht und Bewegung in Play In Editor.

## Abnahme

Öffne gespeicherte Szenen erneut. Vergleiche dieselbe Ansicht vor und nach dem Import. Nenne Zielpfad, tatsächlich getestete Engine-Version, sichtbare Unterschiede und offene Arbeiten. Unterscheide klar zwischen exportierter Datei, erfolgreichem Rückimport in Three.js und geprüftem Editorimport. Eine in einen Projektordner kopierte Datei belegt noch keinen erfolgreichen Import.
