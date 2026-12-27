# Clock Views

Famous astronomical clocks as running clocks for web pages and the KDE Plasma desktop: Prague and Rostock (St. Marien).

**State:** dials, calendars and moving figures of both clocks run on the web and in Plasma. Everything is silent.

**Demo:** https://thw1.github.io/clock-views/

The demo has sliders for time and date, and a switch "Dim with the day": on, the light goes from morning to lantern; off, it
stays bright day and night. "Let the figures move" plays the next show at once.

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
| Clock | Prague, dial; Prague, figures (wallpaper only); Prague, the whole clock (wallpaper only); Prague, calendar; Prague, calendar, today close up; Rostock, dial; Rostock, apostles; Rostock, calendar; Rostock, calendar, today close up |
| Dim with the day | The light follows the day; off: always daylight |
| Size | Wallpaper: size of the clock in percent of the screen height |
| Place | Wallpaper: left, middle or right, for example to keep clear of the password field |

The clock redraws every 5 seconds, every 20 on battery, and not at all behind a full-screen window. While figures move, for about
a minute, it draws 25 pictures a second, 12 on battery.

## How the clocks follow your time

**Prague**

- The hand shows the time of your computer, in your time zone.
- The sky behind it is drawn as if the clock hung there: blue means day. The latitude stays Prague's, because the plate is painted for it.
- In summer time the Roman ring turns by one hour, so XII no longer stands at the top. The Sun keeps its true place in the sky.

**Prague, figures**

- They move at every full hour of your computer's time, day and night. On the tower they rest at night; guides disagree about the hours.
- Death pulls his rope and lifts the hourglass, the Turk shakes his head, the Miser nods and waves purse and stick, the Vain Man looks into
  his mirror. The windows open and six apostles pass in each: Peter, Matthias, John, Andrew, Philip, James on the left; Paul, Thomas, Simon,
  Jude, Bartholomew, Barnabas on the right. Then the windows shut and the rooster flaps his wings three times.
- **Source for order and attributes:** [Kudy z nudy](https://www.kudyznudy.cz/aktivity/prazsky-orloj); the rooster: [the clock's keeper](https://www.novinky.cz/clanek/bydleni-tajemstvi-skryta-za-dvirky-staromestskeho-orloje-40500990). Seconds, swings, clothes and faces are invented.
- The figures stand closer to the dial than on the tower. The widget shows the dial alone, without figures.

**Prague, calendar**

- The plate turns once a year, one day at midnight. The pointer at the top shows, from the inside out: day of the month, letter of the
  day, name of the day, and a syllable of the Cisiojan. The twelve syllable verses of the 16th century helped to remember the feasts.
- One letter from a to g stands for all Sundays of a year. In a leap year the plate rests one night on 24 February, as on the clock.
- **Names and syllables:** the plate painted by Josef Mánes in 1866, after the table by Stan Marušák on
  [orloj.eu](https://www.orloj.eu/cs/kalendarium_rozdily.htm). The copy on the tower differs in about 100 names. Which feasts are red was read
  from a photo of the copy and may be incomplete.
- The pictures of the months and signs are drawn after Mánes (died 1871), simplified; the children beside the signs wear a sash here.
- Beside the plate, from the left: Philosopher, Archangel Michael, Astronomer, Chronicler. They stand closer to the plate than on
  the tower. The carved leaves and the two crouching men are drawn freely.

**Rostock**

- The hand turns once in 24 hours and shows the time of your computer directly, summer time included; XII at the top is noon.
- The pointers with Sun and Moon stand at the true place of both in the zodiac. The Moon pointer also shows the age of the
  Moon on the rim of the dark disc, and the window in the disc shows more of the bright face towards full Moon.
- Small disc towards the pointing hand: the planet that rules the hour, under the red pointer that always hangs upright. The hours
  count from midnight, as the Mecklenburg state calendar of 1826 explains the names of the days.
- Small disc towards the star: the hour from 1 to 24.
- Simplified against the original: the frame. The trees between the months and the brick wall are invented.

**Rostock, apostles**

- At noon and at midnight the two doors above the dial open and a carousel turns once around Christ in a minute. Five apostles turn to
  him, and he raises his arm for each. Judas comes last, does not turn, and stands outside in front of the left door until the next time.
  Six more apostles stand in the arches and do not move.
- **Source:** the report on the apostle works by E. Koch, [University of Rostock](https://www.aur.uni-rostock.de/), 2015.
- The gallery is drawn about twice as high as it is and seen from the front, or the figures would be too small. Clothes, faces and
  attributes are invented, except Judas with his purse.

**Rostock, calendar**

- The disc turns once a year, one day at midnight. The staff of the calendar man points at the day: number, day letter, name, and
  the sunrise in Rostock in Central European Time (without summer time, as on the disc in the church). 29 February stays on the 28th.
- Inner rings for every year from 2018 to 2150: golden number, Sunday letter, solar cycle, indiction, weeks and days from Christmas
  to Shrove Tuesday, Easter. In the middle: hours of day and night. The small Sun outside stands at the Sun's place in the zodiac.
- **Names of the days:** from the Mecklenburg-Schwerin state calendars of 1826, 1844, 1845 and 1846
  ([archive.org](https://archive.org/details/bub_gb_uz4-AAAAYAAJ), public domain). They are close to the names on the disc in the church,
  but not the same list; that one is in print: F. Mitschke, "Jeder Tag ein Gedenktag", 2026. Which feasts are red is a choice.
- Invented: the look of the calendar man. The original disc sits in a niche behind columns, not in a square frame.
- Sources for the contents: M. Schukowski in DGC-Mitteilungen 149 (2017), and the [pages of the University of Rostock](https://www.aur.uni-rostock.de/).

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
The pictures of the Prague calendar follow paintings of Josef Mánes, which are in the public domain.
The lettering is drawn with Cinzel, on the calendars with UnifrakturMaguntia and Abril Fatface. The demo page uses
Grenze Gotisch and Alegreya Sans. All these fonts are under the SIL Open Font License; those of the page lie in `web/fonts/`.
