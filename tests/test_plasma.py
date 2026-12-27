#!/usr/bin/env python3
# === CONTEXT ===
# Purpose:     Checks the Plasma packages without Plasma: every setting exists in all three places, the wallpaper runs
#              when the private KDE modules are missing, Qt's own JavaScript handles time zones as expected, and the
#              picture equals the one of the web renderer.
# Decisions:   Only WallpaperItem is replaced by a stand-in. The real modules are tested by tests/session.sh.
# Constraints: PySide6 and an OpenGL driver (software Mesa works). Run plasma/install.sh --pack before.
# Usage:       TZ=Europe/Berlin python3 tests/test_plasma.py [pictures from tests/web_picture.mjs, in the order of the last loop but one]
# === END CONTEXT ===
import pathlib, re, sys, tempfile, time
import xml.etree.ElementTree as ET
from PySide6.QtCore import QUrl, qInstallMessageHandler
from PySide6.QtGui import QGuiApplication, QImage
from PySide6.QtQuick import QQuickView

out = pathlib.Path(__file__).parent.parent / "plasma/out"
kinds = {"Int": int, "Bool": lambda v: v == "true", "String": str}
def settings(kind, page):
    c = out / kind / "contents"
    entries = [e for e in ET.parse(c / "config/main.xml").iter() if e.tag.endswith("entry")]
    found = {e.get("name"): kinds[e.get("type")](next(x.text for x in e if x.tag.endswith("default"))) for e in entries}
    main, config = (c / "ui/main.qml").read_text(), (c / f"ui/{page}.qml").read_text()
    assert set(found) == set(re.findall(r"configuration\.([A-Z]\w+)", main)) == set(re.findall(r"property \w+ cfg_(\w+)", config)), kind
    return found
defaults = settings("wallpaper", "config"); settings("widget", "configGeneral")
print("settings ok")

messages = []
qInstallMessageHandler(lambda t, c, m: messages.append(m))
app = QGuiApplication(sys.argv[:1])
def show(url, w, h, props, paths=()):
    v = QQuickView(); v.setResizeMode(QQuickView.SizeRootObjectToView); v.resize(w, h)
    for p in paths: v.engine().addImportPath(p)
    v.setInitialProperties(props); v.setSource(QUrl.fromLocalFile(str(url))); v.show()
    return v
def clock(item): return item if item.property("ready") is not None else next((p for c in item.childItems() if (p := clock(c))), None)
def wait(v):
    app.processEvents(); end = time.time() + 60      # first what Qt.callLater has put off
    while time.time() < end and not (v.rootObject() and (c := clock(v.rootObject())) and c.property("ready")): app.processEvents(); time.sleep(.005)
    assert v.rootObject() and clock(v.rootObject()).property("ready"), messages
    return clock(v.rootObject())

stubs = tempfile.TemporaryDirectory(); d = pathlib.Path(stubs.name) / "org/kde/plasma/plasmoid"; d.mkdir(parents=True)
(d / "qmldir").write_text("module org.kde.plasma.plasmoid\nWallpaperItem 1.0 WallpaperItem.qml\n")
(d / "WallpaperItem.qml").write_text("import QtQuick\nItem { property var configuration }\n")
(d.parent / "Desktop.qml").write_text(f'''import QtQuick
Item {{ property rect screenGeometry: Qt.rect(0, 0, 480, 270); property var configuration
    Loader {{ anchors.fill: parent; Component.onCompleted: setSource("{(out / "wallpaper/contents/ui/main.qml").resolve().as_uri()}", {{ configuration: parent.configuration, parent: parent }}) }} }}''')
v = show(d.parent / "Desktop.qml", 480, 270, {"configuration": defaults}, [stubs.name]); c = wait(v)
missing = [m for m in messages if "is not installed" in m]
assert any("battery" in m for m in missing) and any("taskmanager" in m for m in missing), messages
assert not [m for m in messages if m not in missing and "unavailable" not in m], messages
assert c.property("interval") == 5000 and not c.property("paused") and c.property("dim")
print("wallpaper runs without the private KDE modules"); v.close(); messages.clear()

view = out / "wallpaper/contents/ui/ClockView.qml"
v = show(view, 600, 600, {"fixedTime": 1791191400000.0, "size": 0.98}); c = wait(v)      # 5 October 2026, 11:10 in Berlin
def angle(part): return next(l["angle"] for l in c.property("layers").toVariant() if l.get("part") == part)
assert abs(angle("numerals") + 15) < .01 and abs(angle("sunArm") + 27.5) < .01, "summer time"
v.grabWindow(); prague = v.grabWindow()
c.setProperty("fixedTime", 1798366200000.0)                                                # 27 December 2026, 11:10
assert abs(angle("numerals")) < .01 and abs(angle("sunArm") + 12.5) < .01, "winter time"
print("time zones ok")
c.setProperty("clock", "pragueCalendar"); c.setProperty("fixedTime", 1791191400000.0); wait(v)
assert abs(angle("manesPlate") - 277.5 * 360 / 365) < .01, "5 October under the pointer"
v.grabWindow(); plate = v.grabWindow()
c.setProperty("clock", "pragueDay"); wait(v); v.grabWindow(); today = v.grabWindow()
c.setProperty("clock", "rostock"); c.setProperty("fixedTime", 1791191400000.0); wait(v)
assert abs(angle("hand") + 12.5) < .01, "Rostock shows the wall time"
v.grabWindow(); rostock = v.grabWindow()
c.setProperty("clock", "calendar"); wait(v)
assert abs((angle("calDisc") - (-115 + 277.5 * 360 / 365) + 180) % 360 - 180) < .01, "5 October under the staff"
v.grabWindow(); calendar = v.grabWindow()
c.setProperty("clock", "day"); wait(v); v.grabWindow(); day = v.grabWindow()
c.setProperty("fixedTime", 1791194420000.0); moving = []                                   # 12:00:20, figures of both clocks move
for name in ("pragueShow", "pragueFront", "rostockShow"):
    c.setProperty("clock", name); wait(v); v.grabWindow(); moving.append(v.grabWindow()); before = c.property("layers").toVariant()
    c.setProperty("fixedTime", 1791191400000.0); rest = c.property("layers").toVariant(); c.setProperty("fixedTime", 1791194420000.0)
    assert [(l.get("part"), l["size"]) for l in rest] == [(l.get("part"), l["size"]) for l in before] and rest != before, "a show may only move the parts, not load others"
v.close()
print("change of clock ok")
for name, web, img in zip(("Prague", "Prague calendar", "Prague day", "Rostock", "Calendar", "Day", "Prague figures", "Prague, whole", "Rostock apostles"), sys.argv[1:], (prague, plate, today, rostock, calendar, day, *moving)):
    web, img = (i.convertToFormat(QImage.Format_RGB888) for i in (QImage(web), img)); assert web.size() == img.size()
    a, b = bytes(web.constBits()), bytes(img.constBits()); diff = sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    print(f"{name}, mean difference to the web picture: {diff:.2f} of 255"); assert diff < 4
v = show(view, 300, 300, {"clock": "pragueShow"}); c = wait(v); timer = next(o for o in c.children() if o.metaObject().className() == "QQmlTimer")
now = time.time() % 3600; assert timer.property("interval") <= 5000 and (50 < now < 3590 and timer.property("interval") == 5000 or now >= 3590 or timer.property("interval") == 40), "pace"
v.close()
for name in ("prague", "pragueCalendar", "rostock", "calendar"):
    w = show(out / "widget/contents/ui/ClockView.qml", 300, 300, {"clock": name, "wall": False, "size": 0.9}); wait(w)
    assert w.grabWindow().pixelColor(3, 3).rgb() == w.color().rgb(), "corner of the widget is not transparent"
    w.close()
assert not messages, messages
print("widget ok")
