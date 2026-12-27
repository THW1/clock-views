# Clock Views

Famous astronomical clocks as running clocks for web pages and the KDE Plasma desktop: Prague first, then Rostock (St. Marien).

**State: look test.** The Prague dial runs with real light and shadows; of Rostock there is one carved sign, the crayfish.

## Look at it

    python3 -m http.server          # then open http://localhost:8000

The preview page has sliders for time and date, and a switch "Dim with the day": on, the light goes from morning to lantern;
off, it stays bright day and night.

## How the clock follows your time

- The hand shows the time of your computer, in your time zone.
- The sky behind it is drawn as if the clock hung there: blue means day. The latitude stays Prague's, because the plate is painted for it.
- In summer time the Roman ring turns by one hour, so XII no longer stands at the top. The Sun keeps its true place in the sky.

## Development

    npm install
    npm test                        # sky and dial, among others against a dated photo of the clock
    npm run bake                    # redraw all parts (needs Chrome); or: node build/bake.mjs plate sun

| Directory | Content |
|---|---|
| `core/` | time to angles; plain ES modules, also meant for Plasma's QML |
| `art/` | drawings of the parts, in relief |
| `build/` | draws each part once into `web/parts/` |
| `web/` | WebGL2 renderer, order of the parts, light |

## Licence

MIT, code and drawings. The drawings are made from scratch; photos of the clocks were used to measure and compare, not traced.
The lettering on the plate and the degree scale is drawn with [Cinzel](https://fonts.google.com/specimen/Cinzel) (SIL Open Font License).
