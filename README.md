# Three.js Realism

Ein Codex-Skill für fotorealistische 3D-Szenen. Beschreibe ein Motiv, lass es im Browser bauen oder übernimm eine bestehende Three.js-Szene in Unity oder Unreal Engine.

[![Abendlicht und beleuchtete Fenster spiegeln sich in den Pfützen einer japanischen Wohngasse.](docs/previews/evening.webp)](docs/gallery/evening.png)

*Japanische Wohngasse nach dem Regen · [Three.js-Quellcode](examples/alley.mjs) · [Originalbild](docs/gallery/evening.png)*

## Ausprobieren

Kopiere diese Zeile in Codex.

```text
Installiere mit $skill-installer den Skill aus https://github.com/Pikaswelt/threejs-realism/tree/main/skills/threejs-realism
```

Starte eine neue Sitzung. Mit einer kurzen Idee erhältst du zunächst einen ausgearbeiteten Prompt.

```text
$threejs-realism Eine japanische Wohngasse nach dem Regen.
Hinter der Kurve leuchtet ein einziges Küchenfenster.
```

## Galerie

Alle fünf Bilder stammen direkt aus dem Three.js-Canvas in Chromium. Geometrie, Materialien und Licht entstehen im Code. Ein Klick öffnet das jeweilige PNG mit 1600 × 900 Pixeln.

| Gasse bei Sonnenaufgang | Radioteleskope in der Atacama |
| --- | --- |
| [![Morgenlicht fällt zwischen den Häusern auf die nasse Straße.](docs/previews/morning.webp)](docs/gallery/morning.png) | [![Weiße Parabolantennen vor einem Vulkangipfel in der Wüste.](docs/previews/atacama.webp)](docs/gallery/atacama.png) |
| **Gewächshaus in der Mittagshitze** | **Titanarmbanduhr im Studiolicht** |
| [![Die Dachstreben werfen Schatten zwischen zwei Reihen bepflanzter Tontöpfe.](docs/previews/greenhouse.webp)](docs/gallery/greenhouse.png) | [![Nahaufnahme einer Titanuhr mit blauem Zifferblatt und rotem Sekundenzeiger.](docs/previews/watch.webp)](docs/gallery/watch.png) |

Die Gasse zeigt, was bei einer Änderung der Tageszeit passiert. Kameraposition, Häuser und Leitungen bleiben gleich. Morgens liegen die oberen Fenster im kühlen Himmelslicht. Abends spiegeln sich die warmen Fenster im Asphalt.

Alle vier Stufen verwenden den [Originalprompt zur japanischen Gasse](skills/threejs-realism/references/originalprompt.md). Stufe 1 gibt die Neufassung aus. Ab Stufe 2 setzt der Agent sie um und vergleicht die Aufnahmen mit der Beschreibung.

<details>
<summary>Die fünf Bilder selbst rendern</summary>

Die [Beispielszenen](examples) sind auf feste Kamerapositionen ausgelegt. Zum Rendern brauchst du Node.js, npm und Chromium. Führe diese Befehle im geklonten Repository aus und passe den Browserpfad bei Bedarf an.

```sh
npm install --no-save --package-lock=false three@0.187.0 playwright-core@1.66.0
mkdir -p renders
CHROMIUM=/usr/bin/chromium node examples/render.mjs all 1600 renders
```

Ersetze `all` durch `evening`, `morning`, `atacama`, `greenhouse` oder `watch`, um nur eine Ansicht zu rendern. Die Zahl gibt die Bildbreite in Pixeln an. Der [Renderer](examples/render.mjs) verwendet SwiftShader. Alle Bilder sind statische Ansichten. Die Beispiele enthalten keine interaktive Steuerung.

</details>

## Eine Szene bauen oder übernehmen

**Für beide Engines vorbereiten**

```text
$threejs-realism effort=2 target=both
Baue die Gasse begehbar. Exportiere sie als GLB.
Die Haustüren sollen sich später einzeln öffnen lassen.
```

**Eine vorhandene Szene importieren**

```text
$threejs-realism Importiere die Szene aus ./web in mein Unity-Projekt
unter ./Museum. Prüfe, ob die Türen im Play Mode richtig schwenken.
```

Für Unreal kannst du direkt die `.uproject` angeben. Der Agent prüft zuerst, welcher Importer im Projekt verfügbar ist. Fehlt der Editor, erhältst du die Exportdatei mit den passenden Importschritten.

[**Testlaterne herunterladen**](https://raw.githubusercontent.com/Pikaswelt/threejs-realism/main/docs/lantern.glb) · GLB · 18,4 KiB

Die Laterne ist vom Sockel bis zur Kappe genau einen Meter hoch. Sie besteht aus zwölf Teilen. Der kleine Schalter markiert die Vorderseite. Damit kannst du Maßstab, Ausrichtung und Hierarchie vor dem Import einer großen Szene prüfen.

| Ziel | So öffnest du die Testdatei |
| --- | --- |
| `target=unity` | Mit [glTFast](https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@6.0/manual/ImportEditor.html) die GLB in `Assets` ablegen und das erzeugte Prefab in die Szene ziehen. |
| `target=unreal` | Mit [Interchange](https://dev.epicgames.com/documentation/en-us/unreal-engine/importing-assets-using-interchange-in-unreal-engine) im Editor **File > Import Into Level** wählen und die GLB öffnen. |
| `target=both` | Dieselbe Datei in beiden Editoren öffnen und die Abmessungen vergleichen. |

GLB überträgt Geometrie, PBR-Materialien und geeignete Animationsclips. Für JavaScript-Steuerung, eigene Shader und Kollisionen plant der Skill die Umsetzung in der jeweiligen Engine. [Export und Import im Detail](skills/threejs-realism/references/engines.md)

## Aufwand wählen

Ohne Zielangabe gilt `target=web`. Der Aufwand lässt sich unabhängig davon wählen.

| Effort | Ergebnis |
| --- | --- |
| `1` · `prompt` | Fertiger Szenenprompt. Standard bei einer Motivbeschreibung. |
| `2` · `browser` | Umsetzung in Three.js mit visuellen Tests oder direkter Export einer vorhandenen Szene. |
| `3` · `blender` | Zusätzlich Modelle oder vorberechnetes Licht aus Blender. |
| `4` · `studio` | Der Agent prüft alle acht [Werkzeuge](skills/threejs-realism/references/werkzeuge.md) und setzt die passenden verfügbaren ein. |

„Baue“, „exportiere“ und „importiere“ starten die Umsetzung auch ohne Zahl. Mit „nur Prompt“ bleibt die Ausgabe auf Text beschränkt. Der Skill installiert keine Editoren oder Add-ons.

[Skill lesen](skills/threejs-realism/SKILL.md) · [Drei Szenenbeispiele](skills/threejs-realism/references/beispiele.md) · [GLB-Exporter](skills/threejs-realism/scripts/export-glb.mjs)

<details>
<summary>Exporttest lokal ausführen</summary>

Der Test benötigt Node.js und Chromium. Führe die Befehle im geklonten Repository aus und passe den Browserpfad bei Bedarf an.

```sh
npm install --no-save --package-lock=false three@0.187.0 playwright-core@1.66.0 gltf-validator@2.0.0-dev.3.10
CHROMIUM=/usr/bin/chromium node tests/export.mjs
```

Der Test erzeugt die Laterne in Chromium, prüft den Download mit dem Khronos-Validator und lädt die Datei erneut in Three.js. Eine separate Variante testet die Animation des Schalters. Mit `--write-sample` aktualisierst du die Testdatei. Den Import in Unity und Unreal prüfst du im jeweiligen Editor.

</details>
