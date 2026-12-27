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
    for p in plate numerals czechRing zodiacRing sunArm moonArm starArm sun hub; do cp ../web/parts/$p-*.webp $c/images/; done
done
cp qml/{PowerState,WindowWatch}.qml out/wallpaper/contents/ui/
cp ../web/parts/{stone,moulding}-*.webp out/wallpaper/contents/images/
[ "${1:-}" = --pack ] && exit 0
for kind in Wallpaper Applet; do
    dir=out/wallpaper; [ $kind = Applet ] && dir=out/widget
    kpackagetool6 -t Plasma/$kind -u $dir 2>/dev/null || kpackagetool6 -t Plasma/$kind -i $dir
done
if ! find /usr/lib* -name 'libqwebp.so' 2>/dev/null | grep -q .; then echo "Missing: sudo dnf install qt6-qtimageformats"; fi
