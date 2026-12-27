// === CONTEXT ===
// Purpose:     Plasma entry point of the wallpaper; passes the settings to ClockView. Used by desktop and lock screen.
// Constraints: Plasma 6 requires WallpaperItem as root item (the lock screen rejects anything else).
// Invariants:  Without PowerState or WindowWatch the clock runs on unchanged; nothing here may depend on them.
// Related:     config/main.xml defines the keys, ui/config.qml edits them. ClockView, PowerState and WindowWatch come
//              from plasma/qml and are put beside this file by plasma/install.sh.
// Tests:       tests/test_plasma.py, tests/session.sh
// === END CONTEXT ===
import QtQuick
import org.kde.plasma.plasmoid

WallpaperItem {
    id: root
    ClockView {
        anchors.fill: parent
        clock: root.configuration.Clock
        dim: root.configuration.Dim
        size: root.configuration.Size / 100
        place: root.configuration.Place / 100
        interval: power.item?.onBattery ? 20000 : 5000
        paused: windows.item?.covered ?? false
    }
    Loader { id: power; source: "PowerState.qml" }
    // CTX: Only the desktop gives the wallpaper a parent with screenGeometry. The lock screen does not, and there
    // the windows must not be watched: a film left running behind it would stop the clock in front.
    // Depends: plasma/qml/WindowWatch.qml::screen
    Loader {
        id: windows
        readonly property var screen: root.parent?.screenGeometry
        active: screen !== undefined
        source: "WindowWatch.qml"
        Binding { target: windows.item; property: "screen"; value: windows.screen; when: windows.item !== null }
    }
}
