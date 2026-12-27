// === CONTEXT ===
// Purpose:     Settings page, shown both in the desktop wallpaper dialog and for the lock screen.
// Invariants:  Property names are cfg_<Key> with the keys of config/main.xml; Plasma binds them by name.
// === END CONTEXT ===
import QtQuick
import QtQuick.Controls as QQC2
import org.kde.kirigami as Kirigami

Kirigami.FormLayout {
    id: root
    twinFormLayouts: parentLayout
    property alias formLayout: root
    property string cfg_Clock
    property alias cfg_Dim: dim.checked
    property alias cfg_Size: size.value
    property alias cfg_Place: place.value

    QQC2.ComboBox {
        id: clock
        Kirigami.FormData.label: "Clock:"
        textRole: "text"; valueRole: "value"
        model: [{ text: "Prague, dial", value: "prague" }, { text: "Prague, figures", value: "pragueShow" }, { text: "Prague, the whole clock", value: "pragueFront" }, { text: "Prague, calendar", value: "pragueCalendar" }, { text: "Prague, calendar, today close up", value: "pragueDay" },
                 { text: "Rostock, dial", value: "rostock" }, { text: "Rostock, apostles", value: "rostockShow" },
                 { text: "Rostock, calendar", value: "calendar" }, { text: "Rostock, calendar, today close up", value: "day" }]
        currentIndex: Math.max(0, model.findIndex(c => c.value === root.cfg_Clock))
        onActivated: root.cfg_Clock = currentValue
    }
    QQC2.CheckBox {
        id: dim
        Kirigami.FormData.label: "Light:"
        text: "Dim with the day"
    }
    QQC2.SpinBox {
        id: size
        Kirigami.FormData.label: "Size (% of the screen height):"
        from: 30; to: 100; stepSize: 2
    }
    QQC2.Slider {
        id: place
        Kirigami.FormData.label: "Place, left to right:"
        from: 0; to: 100; stepSize: 5; snapMode: QQC2.Slider.SnapAlways
    }
}
