// === CONTEXT ===
// Purpose:     Settings page of the widget.
// Invariants:  Property names are cfg_<Key> with the keys of config/main.xml; Plasma binds them by name.
// === END CONTEXT ===
import QtQuick
import QtQuick.Controls as QQC2
import org.kde.kirigami as Kirigami
import org.kde.kcmutils as KCM

KCM.SimpleKCM {
    property alias cfg_Dim: dim.checked
    Kirigami.FormLayout {
        QQC2.CheckBox {
            id: dim
            Kirigami.FormData.label: "Light:"
            text: "Dim with the day"
        }
    }
}
