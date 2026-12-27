// === CONTEXT ===
// Purpose:     Plasma entry point of the desktop widget: the clock alone, transparent outside.
// Related:     config/main.xml, ui/configGeneral.qml. ClockView comes from plasma/qml (see plasma/install.sh).
// Tests:       tests/test_plasma.py, tests/session.sh
// === END CONTEXT ===
import QtQuick
import QtQuick.Layouts
import org.kde.plasma.core as PlasmaCore
import org.kde.plasma.plasmoid

PlasmoidItem {
    Plasmoid.backgroundHints: PlasmaCore.Types.NoBackground
    preferredRepresentation: fullRepresentation
    fullRepresentation: ClockView {
        Layout.minimumWidth: 48; Layout.minimumHeight: 48
        Layout.preferredWidth: 420; Layout.preferredHeight: 420
        wall: false
        size: 0.98
        clock: Plasmoid.configuration.Clock
        dim: Plasmoid.configuration.Dim
    }
}
