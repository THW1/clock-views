#!/usr/bin/env bash
# === CONTEXT ===
# Purpose:     Installs wallpaper and widget in a real Plasma session (KWin without a display, plasmashell, lock screen)
#              and checks what only exists there: battery, full-screen windows, lock screen, the widget, the settings.
# Decisions:   Taken over from Solar Views. Counts redraws from outside: the installed copy gets one extra line that logs
#              each of them, and ten times shorter intervals, so that a pause shows quickly.
#              The battery is a stand-in for UPower on a private system bus (python-dbusmock).
# Constraints: Needs plasma-desktop, plasma-workspace, kwin (Wayland), kpackagetool6, qt6-qtimageformats, python3 with
#              dbusmock and PySide6. Own HOME and own buses, so it does not touch the session it is started from.
# === END CONTEXT ===
set -euo pipefail
src=$(cd "$(dirname "$0")/.." && pwd)
if [ -z "${CLOCK_SESSION:-}" ]; then
    export CLOCK_SESSION=$(mktemp -d)
    trap 'rm -rf "$CLOCK_SESSION"' EXIT
    export HOME=$CLOCK_SESSION/home XDG_RUNTIME_DIR=$CLOCK_SESSION/run
    unset DISPLAY WAYLAND_DISPLAY XDG_CONFIG_HOME XDG_DATA_HOME XDG_CACHE_HOME
    mkdir -p "$HOME/.config" "$XDG_RUNTIME_DIR"; chmod 700 "$XDG_RUNTIME_DIR"
    export LANG=C.UTF-8 XDG_CURRENT_DESKTOP=KDE XDG_SESSION_TYPE=wayland LIBGL_ALWAYS_SOFTWARE=1 QT_FORCE_STDERR_LOGGING=1
    dbus-daemon --session --print-address --nofork --nopidfile > "$CLOCK_SESSION/bus" & bus=$!
    while [ ! -s "$CLOCK_SESSION/bus" ]; do sleep .1; done
    export DBUS_SYSTEM_BUS_ADDRESS=$(cat "$CLOCK_SESSION/bus")
    trap 'kill $bus; rm -rf "$CLOCK_SESSION"' EXIT
    dbus-run-session -- kwin_wayland --virtual --width 640 --height 400 --no-lockscreen --exit-with-session "$src/tests/session.sh" \
        > "$CLOCK_SESSION/kwin.log" 2>&1 || true
    cat "$CLOCK_SESSION/result" 2>/dev/null || { echo "session did not start"; tail -40 "$CLOCK_SESSION/kwin.log"; exit 1; }
    grep -q "^all ok$" "$CLOCK_SESSION/result" || { echo "--- shell log"; grep -v -iE "pipewire|pw.conf|udisks" "$CLOCK_SESSION/shell.log" | tail -40; exit 1; }
    exit 0
fi

# From here on inside the session
log=$CLOCK_SESSION/shell.log
exec > "$CLOCK_SESSION/result" 2>&1
fail() { echo "FAILED: $*"; exit 1; }
upower() { gdbus call --address "$DBUS_SYSTEM_BUS_ADDRESS" -d org.freedesktop.UPower -o /org/freedesktop/UPower -m "org.freedesktop.DBus.Mock.$1" "${@:2}" >/dev/null; }
shellcall() { gdbus call --session -d org.kde.plasmashell -o /PlasmaShell -m org.kde.PlasmaShell.evaluateScript "$1"; }
count() { grep -c "CLOCK redraw $1" "$log" || true; }
redraws() { local n; n=$(count wall); sleep "$1"; echo $(($(count wall) - n)); }

python3 -m dbusmock --system --template upower --parameters '{"OnBattery": false}' > /dev/null 2>&1 & sleep 1
upower AddDischargingBattery BAT0 "Test battery" 50.0 3600
$(find /usr/lib* -name org_kde_powerdevil 2>/dev/null | head -1) > "$CLOCK_SESSION/power.log" 2>&1 & sleep 2
cp -r "$src" "$CLOCK_SESSION/src"; cd "$CLOCK_SESSION/src"
sed -i 's|^    function refresh() {|&\n        console.warn("CLOCK redraw", wall ? "wall" : "widget", ready, clock, width, height);|' plasma/qml/ClockView.qml
sed -i 's|? 20000 : 5000|? 2000 : 500|' plasma/wallpaper/contents/ui/main.qml
sed -i 's|property int interval: 5000|property int interval: 500|' plasma/qml/ClockView.qml
sed -i 's|length: [0-9]*|length: 0|g' core/show.mjs            # moving figures would be counted too
plasma/install.sh || fail "not installable"
plasma/install.sh || fail "cannot be updated"
plasmashell --no-respawn > "$log" 2>&1 & shell=$!
for i in $(seq 60); do sleep 1; shellcall "print(desktops().length)" 2>/dev/null | grep -q "'1" && break; done
shellcall 'for (const d of desktops()) d.wallpaperPlugin = "io.github.thw1.clockviews";' > /dev/null
for i in $(seq 60); do sleep 1; [ "$(count 'wall true')" -gt 5 ] && break; done
shellcall 'const d = desktops()[0]; d.currentConfigGroup = ["Wallpaper", "io.github.thw1.clockviews", "General"]; d.writeConfig("Clock", "rostock"); d.reloadConfig();' > /dev/null
for i in $(seq 40); do sleep 1; [ "$(count 'wall true rostock')" -gt 5 ] && break; done
n=$(count 'wall true rostock'); echo "changed to Rostock: $n redraws"; [ "$n" -gt 5 ] || fail "clock cannot be changed"
n=$(redraws 6); echo "mains: $n redraws in 6 s"; [ "$n" -ge 8 ] || fail "clock does not run"
upower UpdateProperties org.freedesktop.UPower '{"OnBattery": <true>}'
sleep 2; n=$(redraws 6); echo "battery: $n redraws in 6 s"; [ "$n" -ge 1 ] && [ "$n" -le 4 ] || fail "battery not noticed"
upower UpdateProperties org.freedesktop.UPower '{"OnBattery": <false>}'
sleep 2; n=$(redraws 6); echo "mains again: $n redraws in 6 s"; [ "$n" -ge 8 ] || fail "stays slow on mains"
window() { QT_QPA_PLATFORM=wayland python3 -c "
import sys
from PySide6.QtGui import QGuiApplication, QRasterWindow
a = QGuiApplication(sys.argv); w = QRasterWindow(); w.resize(300, 200); w.$1(); a.exec()" & win=$!; sleep 3; }
window showFullScreen; n=$(redraws 6); kill $win; echo "full-screen window: $n redraws in 6 s"; [ "$n" -eq 0 ] || fail "does not pause"
sleep 2; n=$(redraws 6); echo "closed again: $n redraws in 6 s"; [ "$n" -ge 8 ] || fail "does not resume"
shellcall 'const w = desktops()[0].addWidget("io.github.thw1.clockviews.widget", 20, 20, 200, 200); print(w ? w.type : "none")'
for i in $(seq 30); do sleep 1; [ "$(count 'widget true')" -gt 5 ] && break; done
n=$(count 'widget true'); echo "widget: $n redraws"; [ "$n" -gt 5 ] || fail "widget does not run"
# The lock screen must run on while a full-screen window is behind it
printf '[Greeter]\nWallpaperPlugin=io.github.thw1.clockviews\n' > "$HOME/.config/kscreenlockerrc"
kill $shell; window showFullScreen
$(find /usr/lib* -name kscreenlocker_greet 2>/dev/null | head -1) --testing >> "$log" 2>&1 & lock=$!
n=$(count 'wall true'); for i in $(seq 40); do sleep 1; [ "$(count 'wall true')" -gt $((n + 5)) ] && break; done
n=$(redraws 6); kill $win $lock; echo "lock screen over a full-screen window: $n redraws in 6 s"; [ "$n" -ge 8 ] || fail "lock screen stands still"
python3 - <<'PY' || fail "settings pages"
import sys, pathlib
from PySide6.QtCore import QUrl
from PySide6.QtWidgets import QApplication
from PySide6.QtQml import QQmlApplicationEngine, QQmlComponent
app = QApplication(sys.argv); engine = QQmlApplicationEngine(); engine.rootContext().setContextProperty("parentLayout", None)
def combo(o): return next((c for c in o.findChildren(object) if c.property("valueRole") == "value"), None)
for page in ("wallpaper/contents/ui/config.qml", "widget/contents/ui/configGeneral.qml"):
    c = QQmlComponent(engine, QUrl.fromLocalFile(str(pathlib.Path("plasma/out", page).resolve())))
    o = c.createWithInitialProperties({"cfg_Clock": "rostock"}); assert o, c.errorString()
    box = combo(o); assert box and box.property("currentText") == "Rostock, dial", page
    o.setProperty("cfg_Clock", "prague"); assert box.property("currentText") == "Prague, dial", page
print("settings pages ok")
PY
! grep -E "clockviews.*(Error|not a type|not installed|Unable|undefined)" "$log" || fail "QML messages"
echo "all ok"
