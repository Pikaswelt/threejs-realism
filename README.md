# Three.js Realism

Ein deutschsprachiger Agent Skill für fotorealistische Three.js-Szenen. Eine kurze Idee genügt. Standardmäßig erhältst du einen fertigen Prompt, den du direkt weiterverwenden kannst.

> $threejs-realism Eine stillgelegte Sternwarte über einem Wolkenmeer. Das erste Sonnenlicht fällt durch den Spalt der Kuppel.

Der Skill beschreibt, welche Details die Sternwarte glaubwürdig machen, wie das Licht auf die Materialien fällt und wohin sich die Kamera bewegt. Er formuliert auch konkrete Tests. Bei einer Drehung der Kuppel soll etwa der Lichtstreifen mit der Öffnung wandern.

## Effort wählen

| Aufruf | Ergebnis |
| --- | --- |
| `$threejs-realism Eine Sternwarte bei Sonnenaufgang` | **1 · prompt** liefert nur den ausgearbeiteten Prompt. |
| `$threejs-realism effort=2 Bau die Sternwarte begehbar.` | **2 · browser** setzt die Szene in Three.js um, testet sie im Browser und verbessert sie anhand von Screenshots. |
| `$threejs-realism effort=3 Modelliere das Teleskop in Blender.` | **3 · blender** ergänzt die Browser-Szene um Blender-Modelle oder vorberechnetes Licht. |
| `$threejs-realism effort=4 Baue eine gläserne Therme mit einem Wasserfall und exportiere zusätzlich eine Kamerafahrt.` | **4 · studio** prüft alle acht Werkzeuge und nutzt die verfügbaren, die zur Szene passen. |

Die Namen `prompt`, `browser`, `blender` und `studio` funktionieren auch als Werte für `effort`. Ein ausdrücklicher Umsetzungsauftrag wählt die passende Stufe. Mit „nur Prompt“ kannst du dir auch für eine höhere Stufe ausschließlich die Anweisung schreiben lassen.

## In Codex installieren

Gib Codex diesen Auftrag, falls der Skill noch fehlt.

```text
Installiere mit $skill-installer den Skill aus https://github.com/Pikaswelt/threejs-realism/tree/main/skills/threejs-realism
```

Alternativ kannst du ihn unter Linux oder macOS aus einem frischen Klon kopieren.

```sh
git clone https://github.com/Pikaswelt/threejs-realism.git
ziel="${CODEX_HOME:-$HOME/.codex}/skills"
mkdir -p "$ziel"
cp -R threejs-realism/skills/threejs-realism "$ziel/"
```

Starte danach eine neue Codex-Sitzung. Der Skill enthält Anweisungen. Er installiert keine 3D-Programme, Add-ons oder Modelle.

## Voraussetzungen

Für die Umsetzung braucht der Agent Zugriff auf das Projekt und für die visuelle Prüfung einen Browser mit 3D-Unterstützung und Bildbetrachtung. Ab Stufe 3 kommt Blender hinzu. Stufe 4 berücksichtigt Codex, Blender, MCP for Blender, Building Tools, FLIP Fluids, BlenderKit, Camera Shakify und Real-ESRGAN. Fehlt ein Werkzeug, nennt der Agent die Einschränkung und nutzt eine geeignete Alternative, soweit der Auftrag das zulässt.

[Skill lesen](skills/threejs-realism/SKILL.md) · [Drei Szenenbeispiele](skills/threejs-realism/references/beispiele.md) · [Werkzeuge und Export](skills/threejs-realism/references/werkzeuge.md)
