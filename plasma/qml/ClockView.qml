// === CONTEXT ===
// Purpose:     Draws one of the clocks in Plasma: the counterpart of web/render.mjs.
// Decisions:   Plain QtQuick without Plasma imports, so that the tests can load it outside Plasma.
//              One picture every few seconds: the fastest tip moves by a quarter of a pixel in that time; 25 a second only
//              while the figures move (pause() in core/show.mjs). Rejected: animating every display frame.
//              The result is kept in a layer. Qt Quick repaints the whole window when anything in it changes
//              (cursor of the lock screen, another widget); without the layer all parts were drawn again each time.
//              Rejected: Qt WebEngine with the web page. The lock screen does not set it up, and it was reported to
//              crash there.
//              Pictures are loaded only as large as they are shown; at full size they would take over 200 MB.
// Constraints: Needs the WebP plugin of Qt (Fedora: qt6-qtimageformats); without it a note is shown.
//              Property names of the ShaderEffects = names in build/shaders.mjs.
// Invariants:  Order in root.layers = drawing order; each shadow comes directly before its part.
// Related:     core/scene.mjs (CLOCKS: layers, light), core/show.mjs, plasma/install.sh puts the files side by side as imported here.
// Tests:       tests/test_plasma.py
// === END CONTEXT ===
import QtQuick
import QtQuick.Window
import "../code/scene.mjs" as Scene
import "../code/show.mjs" as Show

Item {
    id: root
    property string clock: "prague"     // a name from CLOCKS in scene.mjs
    property bool dim: true             // light follows the day
    property bool wall: true            // with the wall behind it; false: the clock alone, transparent outside
    property real size: 0.9             // of the clock in parts of the smaller side
    property real place: 0.5            // horizontal place of the middle, 0 left to 1 right
    property int interval: 5000         // ms between two pictures
    property bool paused: false
    property double fixedTime: 0        // ms since 1970; > 0 stops the clock (tests)

    readonly property var kind: Scene.CLOCKS[clock] ?? Scene.CLOCKS.prague
    readonly property real edge: wall ? kind.edge : kind.alone
    readonly property real wide: wall ? kind.wide ?? edge : edge                            // half width with the figures beside the dial
    readonly property real unit: Math.max(1, Math.min(Math.min(width, height) * size / 2 / edge, width / 2 / wide))    // pixels per plate radius
    readonly property real cx: { const r = Math.max(edge, wide) * unit; return width > 2 * r ? r + (width - 2 * r) * place : width / 2; }
    readonly property real cy: height / 2
    // Pictures have 860 pixels per plate radius (times fine). Coarse steps, so that resizing a widget does not load them all the time
    readonly property real detail: Math.min(1, Math.ceil(unit * Screen.devicePixelRatio * 1.15 / 860 * 6) / 6)
    property var layers: []
    property var light: null
    property int loading: 0
    readonly property bool ready: layers.length > 0 && loading === 0
    property bool broken: false

    function refresh() {
        if (width < 1 || height < 1) return;
        Date.timeZoneUpdated();         // Qt keeps the time zone from the start of the program; the user may have travelled
        const now = fixedTime > 0 ? fixedTime : Date.now(), p = kind.pose(now), parts = kind.layers(p);
        timer.interval = Show.pause(wall || !kind.framed ? kind.show : undefined, now, interval);
        light = kind.light(p, dim);
        layers = wall ? kind.wall([-cx / unit, (cy - height) / unit], [(width - cx) / unit, cy / unit]).concat(parts) : parts.filter(l => !l.frame);
    }
    onWidthChanged: Qt.callLater(refresh)
    onHeightChanged: Qt.callLater(refresh)
    onUnitChanged: Qt.callLater(refresh)
    onCxChanged: Qt.callLater(refresh)
    onKindChanged: refresh()
    onDimChanged: refresh()
    onWallChanged: refresh()
    onFixedTimeChanged: refresh()
    onIntervalChanged: refresh()
    onPausedChanged: if (!paused) refresh()
    Component.onCompleted: refresh()
    Timer { id: timer; repeat: true; running: !root.paused && root.visible && root.fixedTime === 0; onTriggered: root.refresh() }

    Item {
        id: picture
        anchors.fill: parent
        layer.enabled: true
        opacity: root.ready ? 1 : 0
        Repeater {
            model: root.layers.length
            delegate: Item {
                id: slot
                required property int index
                readonly property var l: root.layers[index] ?? { size: [0, 0] }
                readonly property real w: l.size[0] * root.unit
                readonly property real h: l.size[1] * root.unit
                readonly property real a: (l.angle ?? 0) * Math.PI / 180
                readonly property var at: l.at ?? [0, 0]
                readonly property var stretch: l.stretch ?? [1, 1]
                readonly property real lift: l.lift ?? 0
                readonly property real steep: Math.max(0.36, root.light.lamp[2])
                readonly property vector2d turn: Qt.vector2d(Math.cos(a), Math.sin(a))
                readonly property vector3d lamp: vec(root.light.lamp)
                readonly property vector3d key: vec(root.light.key)
                readonly property vector3d sky: vec(root.light.sky)
                readonly property vector3d ground: vec(root.light.ground)
                function vec(v) { return Qt.vector3d(v[0], v[1], v[2]); }
                x: root.cx; y: root.cy

                function source(kind) { return l.part ? "../images/" + l.part + "-" + kind + ".webp" : ""; }
                Image {
                    id: colour
                    visible: false; mipmap: true; asynchronous: true
                    source: slot.source("color"); sourceSize.width: Math.ceil(slot.l.size[0] * 860 * (slot.l.fine ?? 1) * root.detail)
                }
                Image {
                    id: bump
                    visible: false; mipmap: true; asynchronous: true
                    source: slot.source("relief"); sourceSize.width: colour.sourceSize.width
                }
                readonly property bool waiting: colour.status === Image.Loading || bump.status === Image.Loading
                readonly property bool failed: colour.status === Image.Error || bump.status === Image.Error
                onWaitingChanged: root.loading += waiting ? 1 : -1
                Component.onDestruction: if (waiting) root.loading--
                onFailedChanged: if (failed) root.broken = true

                Item {                  // shadow: the same shape, moved away from the light
                    visible: slot.lift > 0
                    x: -slot.lamp.x / slot.steep * slot.lift * root.unit; y: slot.lamp.y / slot.steep * slot.lift * root.unit
                    rotation: slot.l.angle ?? 0
                    ShaderEffect {
                        readonly property real blur: slot.lift * 0.22
                        property var skin: colour
                        property vector2d soft: Qt.vector2d(blur / slot.l.size[0], blur / slot.l.size[1])
                        property real lod: Math.max(0, Math.log2(blur * 0.45 * Math.max(1, colour.implicitWidth) / slot.l.size[0]))
                        property real dark: root.light.shadow
                        width: slot.w * slot.stretch[0] * 1.4; height: slot.h * slot.stretch[1] * 1.4
                        x: slot.at[0] * root.unit - width / 2; y: -slot.at[1] * root.unit - height / 2
                        fragmentShader: slot.l.ball ? "../shaders/ballShadow.frag.qsb" : "../shaders/shadow.frag.qsb"
                    }
                }
                Item {
                    rotation: slot.l.angle ?? 0
                    ShaderEffect {
                        property var skin: colour
                        property var relief: bump
                        property vector2d turn: slot.turn
                        property vector3d lamp: slot.lamp
                        property vector3d key: slot.key
                        property vector3d sky: slot.sky
                        property vector3d ground: slot.ground
                        property real phase: (slot.l.phase ?? 0) * Math.PI / 180
                        width: slot.w * slot.stretch[0]; height: slot.h * slot.stretch[1]
                        x: slot.at[0] * root.unit - width / 2; y: -slot.at[1] * root.unit - height / 2
                        fragmentShader: slot.l.ball ? "../shaders/ball.frag.qsb" : "../shaders/part.frag.qsb"
                    }
                }
            }
        }
    }
    Text {
        anchors.centerIn: parent; width: parent.width * 0.8
        visible: root.broken
        text: "The pictures of the clock could not be loaded. Fedora: sudo dnf install qt6-qtimageformats"
        color: "white"; style: Text.Outline; wrapMode: Text.Wrap; horizontalAlignment: Text.AlignHCenter
    }
}
