// === CONTEXT ===
// Purpose:     Settings page of the widget.
// Invariants:  Property names are cfg_<Key> with the keys of config/main.xml; Plasma binds them by name.
// === END CONTEXT ===
import QtQuick
import QtQuick.Controls as QQC2
import org.kde.kirigami as Kirigami
import org.kde.kcmutils as KCM

KCM.SimpleKCM {
    id: root
    property string cfg_Clock
    property alias cfg_Dim: dim.checked
    Kirigami.FormLayout {
        QQC2.ComboBox {
            id: clock
            Kirigami.FormData.label: "Clock:"
            textRole: "text"; valueRole: "value"
            model: [{ text: "Prague, dial", value: "prague" }, { text: "Prague, calendar", value: "pragueCalendar" }, { text: "Prague, calendar, today close up", value: "pragueDay" },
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
    }
}
