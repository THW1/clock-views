# Clock Views

Famous astronomical clocks as running clocks for web pages and the KDE Plasma desktop: Prague and Rostock (St. Marien).

**State:** both upper dials run on the web and in Plasma. Not there yet: the calendar discs below them and the moving figures.

**Demo:** https://thw1.github.io/clock-views/

The demo has sliders for time and date, and a switch "Dim with the day": on, the light goes from morning to lantern; off, it
stays bright day and night.

## Install on KDE Plasma 6

    sudo dnf install git qt6-qtimageformats
    git clone https://github.com/THW1/clock-views && cd clock-views
    plasma/install.sh                       # run again after "git pull" to update

- **Background:** right-click the desktop > Desktop and Wallpaper > Wallpaper type "Clock Views"
- **Lock screen:** System Settings > Screen Locking > Appearance, same wallpaper type. It has its own settings.
  Test it safely with `/usr/libexec/kscreenlocker_greet --testing`
- **Widget:** right-click the desktop > Add Widgets > "Astronomical Clock"
- **Remove:** `kpackagetool6 -t Plasma/Wallpaper -r io.github.thw1.clockviews` and
  `kpackagetool6 -t Plasma/Applet -r io.github.thw1.clockviews.widget`

If nothing changes after an update: `systemctl --user restart plasma-plasmashell`.

| Setting | Meaning |
|---|---|
| Clock | Prague or Rostock |
| Dim with the day | The light follows the day; off: always daylight |
| Size | Wallpaper: size of the clock in percent of the screen height |
| Place | Wallpaper: left, middle or right, for example to keep clear of the password field |

The clock redraws every 5 seconds, every 20 on battery, and not at all behind a full-screen window.

## How the clocks follow your time

**Prague**

- The hand shows the time of your computer, in your time zone.
- The sky behind it is drawn as if the clock hung there: blue means day. The latitude stays Prague's, because the plate is painted for it.
- In summer time the Roman ring turns by one hour, so XII no longer stands at the top. The Sun keeps its true place in the sky.

**Rostock**

- The hand turns once in 24 hours and shows the time of your computer directly, summer time included; XII at the top is noon.
- The pointers with Sun and Moon stand at the true place of both in the zodiac. The Moon pointer also shows the age of the
  Moon on the rim of the dark disc, and the window in the disc shows more of the bright face towards full Moon.
- Small disc towards the pointing hand: the planet that rules the hour. Counting the hours from midnight is an assumption.
- Small disc towards the star: the hour from 1 to 24.
- Simplified against the original: the frame, and some months, which are hard to make out on photos. The brick wall is invented.

## Development

    npm install
    npm test                        # sky and dial, among others against a dated photo of the clock
    npm run bake                    # redraw all parts (needs Chrome); or: node build/bake.mjs plate hand
    npm run shaders                 # after changes in shader/ (needs qsb)
    python3 -m http.server          # the demo page on http://localhost:8000

GitHub runs all tests on every push, among them both Plasma packages in a real Plasma session on Fedora 45.

| Directory | Content |
|---|---|
| `core/` | time to angles, order of the parts, direction of the light; plain ES modules for browser and QML |
| `art/` | drawings of the parts, in relief |
| `build/` | draws each part once into `web/parts/` |
| `shader/` | lighting, shared by web and Plasma |
| `web/` | WebGL2 renderer, pictures of the parts, fonts |
| `plasma/` | wallpaper, widget, installer |

## Licence

MIT, code and drawings. The drawings are made from scratch; photos of the clocks were used to measure and compare, not traced.
The lettering on the plate and the degree scale is drawn with Cinzel. The demo page uses
Grenze Gotisch and Alegreya Sans. All three fonts are under the SIL Open Font License; the two of the page lie in `web/fonts/`.
