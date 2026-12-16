# Werkzeuge für Effort 3 und 4

Für Unity und Unreal gilt zusätzlich der [Importleitfaden](engines.md). Blender und die Add-ons dienen der Vorbereitung. Trenne Quelldateien, exportierte Browserdaten und optionale Videoausgaben. Ein Film ersetzt keinen Test der laufenden Szene.

## Effort 3 · Blender und Export

1. **[Codex](https://github.com/openai/codex) oder der ausführende Agent** plant Aufteilung und Tests. Entscheide, welcher sichtbare Teil in Blender gewinnt, etwa eine geschwungene Treppe in Nahaufnahme oder indirektes Licht in einem Innenraum. Definiere Maße, Ursprung, Materialnamen und das Budget für den Download.
2. **[Blender](https://github.com/blender/blender)** erzeugt diesen Teil möglichst reproduzierbar per Python. Verwende für ein Skript in einer neuen Szene beispielsweise `blender --background --factory-startup --python-exit-code 1 --python build_scene.py`. Speichere die Quelle separat. Nutze für statisches indirektes Licht bei Bedarf [Cycles Baking](https://docs.blender.org/manual/en/latest/render/cycles/baking.html) mit überlappungsfreien UV-Inseln und Randabstand. Vermeide doppelt eingerechnetes Licht.
3. **[MCP for Blender](https://github.com/ahujasid/mcp-for-blender)** hilft bei interaktiver Szeneninspektion und Korrektur, wenn eine Verbindung bereitsteht. Prüfe zuerst die aktive Szene und arbeite in einer Kopie. Ohne Verbindung nutze das lokale Skript. Verwende eine bestehende Sitzung nur im Rahmen des Auftrags.

Exportiere zuerst ein repräsentatives Teil als [GLB](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html). Überführe komplexe Shader in kompatible PBR-Karten. Lade es für die Webansicht im Browser mit [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html). Prüfe Abmessungen, Achsen, Normalen, Materialwirkung und gegebenenfalls Animationsclips. Binde gesonderte Lightmaps samt richtigem UV-Kanal explizit ein. Vergleiche die Ansicht mit Blender, bevor du den ganzen Satz exportierst.

## Effort 4 · Studio

Prüfe zusätzlich die fünf Spezialwerkzeuge unten. Ermittle für jedes den konkreten Beitrag zum Motiv, die Verfügbarkeit und die Kompatibilität mit der vorhandenen Blender-Version. Setze alle ein, die zum Auftrag passen und funktionieren. Dokumentiere für alle acht kurz die tatsächliche Nutzung oder den Grund für das Auslassen. Kein Werkzeug rechtfertigt zusätzliche Bildinhalte, die dem Auftrag widersprechen.

| Werkzeug | Sinnvoller Einsatz | Übergabe und Prüfung |
| --- | --- | --- |
| [Building Tools](https://github.com/ranjian0/building_tools) | Gebäude mit wiederkehrenden Fenstern, Stockwerken oder Türen | Exportiere Module. Prüfe Fensterlaibungen, Maßstab und Öffnungen entlang des Weges. |
| [FLIP Fluids](https://github.com/rlguy/Blender-FLIP-Fluids) | Bewegte Flüssigkeiten mit komplexen Spritzern | Teste einen kurzen Ausschnitt. Überführe geeignete Details in animierte Texturen oder vereinfachte Geometrie. Für ruhige Pfützen genügen Shader. |
| [BlenderKit](https://github.com/BlenderKit/Blendkit) | Erlaubte externe Materialien oder Requisiten | Prüfe Nutzungsrechte einschließlich Weitergabe im Browser, Herkunft, Maßstab und Texturgröße. Greife bei unklaren Rechten auf eigene Geometrie zurück. |
| [Camera Shakify](https://github.com/EatTheFuture/camera_shakify) | Natürliche kleine Kamerabewegungen für festgelegte Aufnahmen | Übertrage gebackene Kurven und prüfe sie bei Zielbildrate. Halte die freie Steuerung unabhängig davon. |
| [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) | Gewünschte hochskalierte Standbilder oder Videos nach dem Rendern | Vergleiche feine Strukturen und zeitliches Flimmern mit dem Original. Bewahre unveränderte Browseraufnahmen für die Qualitätsprüfung auf. |

Nutze bei fehlenden Werkzeugen die bestmögliche verfügbare Methode und nenne die Abweichung. Ersetze eine fehlende Funktion etwa durch prozedurale Bauteile, animierte Shader oder Kurvensteuerung. Respektiere Vorgaben zu Downloads, Lizenzen und Kosten. Ist ein bestimmtes Dateiformat oder Werkzeug ausdrücklich gefordert, kennzeichne ausstehende Teile klar.
