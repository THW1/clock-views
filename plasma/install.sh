#!/usr/bin/env bash
# === CONTEXT ===
# Purpose:     Puts the two Plasma packages together and installs or updates them for the current user.
# Decisions:   Wallpaper and widget must each be complete in themselves, so the shared files are copied into both here
#              instead of being kept twice in the repository.
# Constraints: kpackagetool6. No compiler: shaders and pictures are in the repository.
# Related:     The layout made here is the one plasma/qml/ClockView.qml imports from (../code, ../images, ../shaders).
# Usage:       plasma/install.sh            install or update
#              plasma/install.sh --pack     only build plasma/out/{wallpaper,widget}
# === END CONTEXT ===
set -euo pipefail
cd "$(dirname "$0")"
rm -rf out && mkdir out
for kind in wallpaper widget; do
    cp -r $kind out/
    c=out/$kind/contents
    mkdir -p $c/code $c/images $c/shaders
    cp ../core/*.mjs $c/code/
    cp shaders/*.qsb $c/shaders/
    cp qml/ClockView.qml $c/ui/
    cp ../web/parts/*.webp $c/images/
done
cp qml/{PowerState,WindowWatch}.qml out/wallpaper/contents/ui/
rm out/widget/contents/images/{stone,moulding,bricks,manesFrame,philosopher,michael,astronomer,chronicler}-*.webp      # the widget has no wall
rm out/widget/contents/images/{orlojFrame,orlojTop,pane,rooster,rope,wingRight,wingLeft,vain*,miser*,death*,turk*,peter,matthias,john,andrew,philip,james,paul,thomas,simon,jude,bartholomew,barnabas}-*.webp
[ "${1:-}" = --pack ] && exit 0
for kind in Wallpaper Applet; do
    dir=out/wallpaper; [ $kind = Applet ] && dir=out/widget
    kpackagetool6 -t Plasma/$kind -u $dir 2>/dev/null || kpackagetool6 -t Plasma/$kind -i $dir
done
if ! find /usr/lib* -name 'libqwebp.so' 2>/dev/null | grep -q .; then echo "Missing: sudo dnf install qt6-qtimageformats"; fi
