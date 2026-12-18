// Parte del fork de XRPCode con bloques estilo Pybricks. Licencia: GNU GPL 3 (ver LICENSE).
// Archivo nuevo, 2026-12-03.
// Aspecto estilo Pybricks para el editor de bloques de XRPCode.
// Se carga despues de blockly.min.js y antes de los bloques.
//
// Medidas y colores tomados de las imagenes de bloques de la documentacion de Pybricks
// (docs.pybricks.com). Los iconos NO son los de Pybricks (esas imagenes son
// "all rights reserved"): son dibujos propios, simples, en el mismo lugar y tamano.

// ---------------------------------------------------------------------------
// Colores: [principal, secundario (rellenos de "pastillas"), borde]
// ---------------------------------------------------------------------------
const PYB_STYLES = {
    pyb_action:   ["#4c97ff", "#4180d9", "#3971bf"],   // hacer: motores, base, imprimir
    pyb_sensor:   ["#5cb1d6", "#4e96b6", "#4585a1"],   // medir: sensores, valores
    pyb_program:  ["#ffbf00", "#d9a200", "#bf8f00"],   // program, set up, multitask, tareas
    pyb_control:  ["#ffab19", "#d99115", "#bf8013"],   // esperar, repetir
    pyb_if:       ["#ff8c1a", "#d97716", "#bf6914"],   // si / si no
    pyb_logic:    ["#21a176", "#1c8964", "#197959"],   // comparar, y / o
    pyb_math:     ["#59c059", "#4ca34c", "#439043"],   // matematica
    pyb_list:     ["#00cc99", "#00ad82", "#009973"],   // listas
    pyb_function: ["#ff6680", "#d9576d", "#bf4d60"],   // llamar, variables
    pyb_hub:      ["#9a72a2", "#83618a", "#74567a"],   // sistema del hub
    pyb_comment:  ["#bfbfbf", "#a2a2a2", "#8f8f8f"],
};

function pybStyle(name) {
    const c = PYB_STYLES[name];
    return { colourPrimary: c[0], colourSecondary: c[1], colourTertiary: c[2] };
}

const PYB_BLOCK_STYLES = {};
for (const k in PYB_STYLES) PYB_BLOCK_STYLES[k] = pybStyle(k);
// estilos que usan los bloques de Blockly que vienen de serie
Object.assign(PYB_BLOCK_STYLES, {
    logic_blocks: pybStyle("pyb_logic"),
    loop_blocks: pybStyle("pyb_control"),
    math_blocks: pybStyle("pyb_math"),
    text_blocks: pybStyle("pyb_action"),
    list_blocks: pybStyle("pyb_list"),
    variable_blocks: pybStyle("pyb_function"),
    variable_dynamic_blocks: pybStyle("pyb_function"),
    procedure_blocks: pybStyle("pyb_function"),
    colour_blocks: pybStyle("pyb_sensor"),
    hat_blocks: pybStyle("pyb_program"),
});

// Los bloques originales del XRP usan setColour(<tono>); se pasan a colores de la misma familia.
const PYB_BLOCK_COLOUR_MAP = {
    "352": PYB_STYLES.pyb_action[0],
    "10": PYB_STYLES.pyb_action[0],
    "300": PYB_STYLES.pyb_action[0],
    "90": PYB_STYLES.pyb_sensor[0],
    "150": PYB_STYLES.pyb_hub[0],
    "190": PYB_STYLES.pyb_function[0],
    "#ff9248": PYB_STYLES.pyb_if[0],
    "200": PYB_STYLES.pyb_control[0],
    "60": PYB_STYLES.pyb_comment[0],
};

(function patchSetColour() {
    const original = Blockly.Block.prototype.setColour;
    Blockly.Block.prototype.setColour = function (colour) {
        const mapped = PYB_BLOCK_COLOUR_MAP[String(colour).toLowerCase()];
        return original.call(this, mapped !== undefined ? mapped : colour);
    };
})();

// Las "pastillas" (sombras con numero y unidad, selector de dispositivo) toman el estilo
// del bloque donde estan, como en Pybricks.
(function patchShadowStyle() {
    const originalSetParent = Blockly.BlockSvg.prototype.setParent;
    Blockly.BlockSvg.prototype.setParent = function (parent) {
        originalSetParent.call(this, parent);
        const name = parent && parent.getStyleName ? parent.getStyleName() : "";
        if (name && this.pybInheritStyle && name !== this.getStyleName()) {
            this.setStyle(name);
        }
    };
    // cuando el bloque padre recibe su estilo (al final de init), se lo pasa a sus pastillas
    const originalSetStyle = Blockly.BlockSvg.prototype.setStyle;
    Blockly.BlockSvg.prototype.setStyle = function (name) {
        originalSetStyle.call(this, name);
        for (const child of this.getChildren(false)) {
            if (child.pybInheritStyle && child.isShadow() && child.getStyleName() !== name) {
                child.setStyle(name);
            }
        }
    };
})();

// ---------------------------------------------------------------------------
// Tema
// ---------------------------------------------------------------------------
const PYBRICKS_THEME = Blockly.Theme.defineTheme("pybricks_like", {
    base: Blockly.Themes.Classic,
    blockStyles: PYB_BLOCK_STYLES,
    categoryStyles: {},
    componentStyles: {
        workspaceBackgroundColour: "#E9EEF2",
        toolboxBackgroundColour: "#FFFFFF",
        toolboxForegroundColour: "#575E75",
        flyoutBackgroundColour: "#F3F5F7",
        flyoutForegroundColour: "#575E75",
        flyoutOpacity: 1,
        scrollbarColour: "#CECDCE",
        scrollbarOpacity: 0.8,
        insertionMarkerColour: "#000000",
        insertionMarkerOpacity: 0.2,
    },
    startHats: false,
});

// Fork (2026-12-14): el mismo tema con el fondo oscuro. Los bloques no cambian de color.
const PYBRICKS_THEME_DARK = Blockly.Theme.defineTheme("pybricks_like_dark", {
    base: Blockly.Themes.Classic,
    blockStyles: PYB_BLOCK_STYLES,
    categoryStyles: {},
    componentStyles: {
        workspaceBackgroundColour: "#1f2023",
        toolboxBackgroundColour: "#26282b",
        toolboxForegroundColour: "#d5d8dc",
        flyoutBackgroundColour: "#2c2e32",
        flyoutForegroundColour: "#d5d8dc",
        flyoutOpacity: 1,
        scrollbarColour: "#5a5d62",
        scrollbarOpacity: 0.8,
        insertionMarkerColour: "#ffffff",
        insertionMarkerOpacity: 0.3,
    },
    startHats: false,
});

function pybSetBlocklyTheme(ws, mode) {
    const theme = mode == "dark" ? PYBRICKS_THEME_DARK : PYBRICKS_THEME;
    if (ws.getTheme() !== theme) ws.setTheme(theme);
    const div = ws.getInjectionDiv();
    if (div) div.classList.toggle("pyb-dark", mode == "dark");
}
window.pybSetBlocklyTheme = pybSetBlocklyTheme;

// ---------------------------------------------------------------------------
// Renderer: zelos (estilo Scratch) con las medidas de los bloques de Pybricks
//   muesca 30 x 6, a 9 px del borde; esquinas de 4; bloque de una linea 44 px;
//   pastillas de 32 px; brazo de los bloques en C de 22 px.
// ---------------------------------------------------------------------------
class PybConstantProvider extends Blockly.zelos.ConstantProvider {
    constructor() {
        super();
        this.NOTCH_WIDTH = 30;
        this.NOTCH_HEIGHT = 6;
        this.NOTCH_OFFSET_LEFT = 9;
        this.CORNER_RADIUS = 4;
        this.MIN_BLOCK_HEIGHT = 44;
        this.EMPTY_STATEMENT_INPUT_HEIGHT = 40;   // hueco vacio de 40 px, como en Pybricks
        this.STATEMENT_INPUT_NOTCH_OFFSET = this.NOTCH_OFFSET_LEFT;
        this.STATEMENT_INPUT_PADDING_LEFT = 22;   // brazo izquierdo de los bloques en C
    }

    setFontConstants_(theme) {
        super.setFontConstants_(theme);
        // campos de 29.2 px de alto (numero en blanco, menus dentro del bloque)
        this.FIELD_TEXT_HEIGHT = 16.2;
        this.FIELD_BORDER_RECT_HEIGHT = 29.2;
        this.FIELD_DROPDOWN_BORDER_RECT_HEIGHT = 29.2;
    }
}

// Fork (2026-12-14): como en Pybricks, la union de "set up" con sus bloques (conexion de tipo "pyb_setup")
// tiene otra muesca: dos dientes cuadrados en vez de la muesca redondeada. Asi no se confunde con la
// union de los bloques normales.
PybConstantProvider.prototype.makeSetupNotch_ = function () {
    const w = this.NOTCH_WIDTH, h = this.NOTCH_HEIGHT + 1;
    const edge = 4, tooth = 7, gap = w - 2 * edge - 2 * tooth;
    const P = Blockly.utils.svgPaths;
    const half = (dir) => P.lineOnAxis("h", dir * edge) + P.lineOnAxis("v", h) + P.lineOnAxis("h", dir * tooth) +
        P.lineOnAxis("v", -h) + P.lineOnAxis("h", dir * gap) + P.lineOnAxis("v", h) + P.lineOnAxis("h", dir * tooth) +
        P.lineOnAxis("v", -h) + P.lineOnAxis("h", dir * edge);
    return { type: this.SHAPES.NOTCH, width: w, height: h, pathLeft: half(1), pathRight: half(-1) };
};
(function () {
    const init = PybConstantProvider.prototype.init;
    PybConstantProvider.prototype.init = function () {
        init.call(this);
        this.SETUP_NOTCH = this.makeSetupNotch_();
    };
    const shapeFor = PybConstantProvider.prototype.shapeFor;
    PybConstantProvider.prototype.shapeFor = function (connection) {
        const check = connection.getCheck && connection.getCheck();
        const T = Blockly.ConnectionType;
        if (check && check.includes("pyb_setup") &&
            (connection.type === T.PREVIOUS_STATEMENT || connection.type === T.NEXT_STATEMENT)) {
            return this.SETUP_NOTCH;
        }
        return shapeFor.call(this, connection);
    };
})();

// bloques en dos filas (Blockly 10.0 no tiene "fin de fila"): tipo -> nombre de la entrada que empieza la segunda
const PYB_SECOND_ROW = { pyb_setup_line: "SPEED", pyb_setup_color: ["WHITE_ROW", "BLACK_ROW"] };
class PybRenderInfo extends Blockly.zelos.RenderInfo {
    shouldStartNewRow_(input, lastInput) {
        const rows = PYB_SECOND_ROW[this.block_.type];
        if (lastInput && input.name && rows && [].concat(rows).includes(input.name)) return true;
        return super.shouldStartNewRow_(input, lastInput);
    }
}

class PybRenderer extends Blockly.zelos.Renderer {
    makeRenderInfo_(block) {
        return new PybRenderInfo(this, block);
    }
    makeConstants_() {
        return new PybConstantProvider();
    }
}

Blockly.blockRendering.register("pybricks_like", PybRenderer);

// ---------------------------------------------------------------------------
// Iconos propios (blancos, 28 x 30 para instrucciones y 25 x 25 para valores)
// ---------------------------------------------------------------------------
function pybSvg(body, w, h) {
    return "data:image/svg+xml;utf8," + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
        `<g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`);
}

const PYB_SEPARATOR = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="3" height="30" viewBox="0 0 3 30">' +
    '<line x1="1.5" y1="1" x2="1.5" y2="29" stroke="#000" stroke-opacity=".25" stroke-linecap="round"/></svg>');

const PYB_ICON_BODIES = {
    program: '<path d="M8 7 L22 15 L8 23 Z" fill="#fff"/>',
    setup: '<rect x="4" y="7" width="20" height="16" rx="3"/><circle cx="10" cy="15" r="2" fill="#fff"/><circle cx="18" cy="15" r="2" fill="#fff"/>',
    motor: '<circle cx="14" cy="15" r="9"/><path d="M14 10.5v9M9.5 15h9"/>',
    servo: '<rect x="4" y="11" width="16" height="10" rx="2"/><circle cx="16" cy="11" r="3" fill="#fff"/><path d="M16 11l8-5"/>',
    drivebase: '<circle cx="8" cy="19" r="4.5"/><circle cx="20" cy="19" r="4.5"/><path d="M8 9h12M16 6l4 3-4 3"/>',
    sensor: '<circle cx="14" cy="15" r="2.6" fill="#fff"/><path d="M9 10a7 7 0 0 0 0 10M19 10a7 7 0 0 1 0 10M6 7a11 11 0 0 0 0 16M22 7a11 11 0 0 1 0 16"/>',
    distance: '<rect x="4" y="10" width="20" height="10" rx="2"/><circle cx="10" cy="15" r="2.5"/><circle cx="18" cy="15" r="2.5"/>',
    light: '<path d="M7 22h14M14 8v6M9 11l5 5 5-5"/>',
    color: '<circle cx="10.5" cy="11.5" r="5.5"/><circle cx="17.5" cy="11.5" r="5.5"/><circle cx="14" cy="18" r="5.5"/>',
    hub: '<rect x="5" y="6" width="18" height="18" rx="3"/><circle cx="14" cy="15" r="3"/>',
    gyro: '<circle cx="14" cy="15" r="9"/><path d="M14 15l4-6M14 15l-4 6"/>',
    speaker: '<path d="M6 12h4l5-4v14l-5-4H6z"/><path d="M19 11a5 5 0 0 1 0 8"/>',
    lamp: '<path d="M10 19a6 6 0 1 1 8 0v3h-8z"/><path d="M11 25h6"/>',
    button: '<circle cx="14" cy="15" r="8"/><circle cx="14" cy="15" r="3" fill="#fff"/>',
    wait: '<path d="M8 6h12M8 24h12M9.5 6c0 5 9 5 9 9s-9 4-9 9M18.5 6c0 5-9 5-9 9s9 4 9 9"/>',
    multitask: '<path d="M5 10h16M17 6l4 4-4 4M5 20h16M17 16l4 4-4 4"/>',
    task: '<rect x="5" y="6" width="14" height="10" rx="2"/><rect x="9" y="14" width="14" height="10" rx="2" fill="#ffbf00"/>',
    call: '<path d="M5 15h12M13 10l5 5-5 5M21 7v16"/>',
    print: '<path d="M6 9l6 6-6 6M14 21h8"/>',
    stop: '<path d="M10 9a8 8 0 1 0 8 0M14 6v8"/>',
    comment: '<path d="M11 6l-2 18M19 6l-2 18M6 12h17M5 18h17"/>',
    watch: '<circle cx="14" cy="16" r="8"/><path d="M14 16v-4M14 16l3 2M12 5h4"/>',
    configure: '<circle cx="14" cy="15" r="3.5"/><path d="M14 5v3M14 22v3M4 15h3M21 15h3M7 8l2 2M19 20l2 2M7 22l2-2M19 10l2-2"/>',
};

// Fork (2026-12-14): iconos para distinguir las tareas propias (bloques "my task" y "call")
const PYB_TASK_ICONS = ["task", "star", "heart", "flag", "bolt", "claw", "rocket", "target",
    "box", "home", "bell", "sun", "moon", "tree", "trophy", "arrows"];
Object.assign(PYB_ICON_BODIES, {
    star: '<path d="M14 5l2.8 6.2 6.7.7-5 4.6 1.4 6.7L14 19.8l-5.9 3.4 1.4-6.7-5-4.6 6.7-.7z" fill="#fff"/>',
    heart: '<path d="M14 23C3 16 6 7 11 8c2 .4 3 2 3 3 0-1 1-2.6 3-3 5-1 8 8-3 15z" fill="#fff"/>',
    flag: '<path d="M8 25V6"/><path d="M8 7h13l-3 4.5 3 4.5H8z" fill="#fff"/>',
    bolt: '<path d="M16 4L7 17h6l-2 9 10-14h-6z" fill="#fff"/>',
    claw: '<path d="M14 26v-7M14 19c-6 0-9-5-7-12l4 4M14 19c6 0 9-5 7-12l-4 4"/>',
    rocket: '<path d="M14 4c5 4 6 10 4 16h-8c-2-6-1-12 4-16zM10 16l-4 5v4l5-4M18 16l4 5v4l-5-4"/><circle cx="14" cy="12" r="2" fill="#fff"/>',
    target: '<circle cx="14" cy="15" r="10"/><circle cx="14" cy="15" r="5"/><circle cx="14" cy="15" r="1.5" fill="#fff"/>',
    box: '<path d="M14 5l9 5v10l-9 5-9-5V10zM5 10l9 5 9-5M14 15v10"/>',
    home: '<path d="M4 15l10-9 10 9M7 13v11h14V13M12 24v-6h4v6"/>',
    bell: '<path d="M7 21c2-2 2-4 2-7a5 5 0 0 1 10 0c0 3 0 5 2 7zM12 25h4M14 6v3"/>',
    sun: '<circle cx="14" cy="15" r="4.5" fill="#fff"/><path d="M14 4v3M14 23v3M3 15h3M22 15h3M6 7l2 2M20 21l2 2M6 23l2-2M20 9l2-2"/>',
    moon: '<path d="M18 5a10 10 0 1 0 6 15A9 9 0 0 1 18 5z" fill="#fff"/>',
    tree: '<path d="M14 4l8 10h-4l5 7H5l5-7H6zM14 21v5" fill="#fff"/>',
    trophy: '<path d="M9 6h10v7a5 5 0 0 1-10 0zM9 8H5c0 4 2 5 4 5M19 8h4c0 4-2 5-4 5M14 18v5M10 25h8" />',
    arrows: '<path d="M10 24V7M6 11l4-4 4 4M18 6v17M14 19l4 4 4-4"/>',
});

function pybIcon(name, value) {
    const w = value ? 25 : 28, h = value ? 25 : 30;
    const body = PYB_ICON_BODIES[name] || PYB_ICON_BODIES.program;
    // los iconos estan dibujados en 28x30; para valores se escalan
    const g = value ? `<g transform="scale(0.85) translate(1 -1)">${body}</g>` : body;
    return { src: pybSvg(g, w, h), w: w, h: h };
}

// ---------------------------------------------------------------------------
// Paleta (toolbox)
// ---------------------------------------------------------------------------
const PYB_CATEGORY_COLOUR_MAP = {
    "Individual Motors": PYB_STYLES.pyb_action[0],
    "DriveTrain": PYB_STYLES.pyb_action[0],
    "Servos": PYB_STYLES.pyb_action[0],
    "Sensors": PYB_STYLES.pyb_sensor[0],
    "Distance": PYB_STYLES.pyb_sensor[0],
    "Reflectance": PYB_STYLES.pyb_sensor[0],
    "Gyro": PYB_STYLES.pyb_sensor[0],
    "Accelerometer": PYB_STYLES.pyb_sensor[0],
    "Control Board": PYB_STYLES.pyb_hub[0],
    "Web Server": PYB_STYLES.pyb_function[0],
    "Gamepad": PYB_STYLES.pyb_if[0],
    "Logic": PYB_STYLES.pyb_logic[0],
    "Loops": PYB_STYLES.pyb_control[0],
    "Math": PYB_STYLES.pyb_math[0],
    "Text": PYB_STYLES.pyb_action[0],
    "Lists": PYB_STYLES.pyb_list[0],
    "Variables": PYB_STYLES.pyb_function[0],
    "Functions": PYB_STYLES.pyb_function[0],
};

function pybRecolorToolbox(node) {
    if (!node) return node;
    if (node.kind && String(node.kind).toUpperCase() === "CATEGORY" && PYB_CATEGORY_COLOUR_MAP[node.name]) {
        node.colour = PYB_CATEGORY_COLOUR_MAP[node.name];
    }
    (node.contents || []).forEach(pybRecolorToolbox);
    return node;
}

// Textos de los bloques de serie, como en Pybricks
Blockly.Msg.CONTROLS_REPEAT_INPUT_DO = "";
Blockly.Msg.CONTROLS_WHILEUNTIL_INPUT_DO = "";
Blockly.Msg.CONTROLS_FOR_INPUT_DO = "";
Blockly.Msg.CONTROLS_FOREACH_INPUT_DO = "";
Blockly.Msg.CONTROLS_IF_MSG_THEN = "";

// ---------------------------------------------------------------------------
// Botones de zoom propios. Los de Blockly usan una imagen (sprites.png) que XRPCode no
// incluye y que se intenta bajar de internet, por eso salian como cuadros vacios.
// ---------------------------------------------------------------------------
function pybAddZoomControls(ws) {
    const div = ws.getInjectionDiv();
    if (!div || div.querySelector(".pyb-zoom")) return;
    const style = document.createElement("style");
    style.textContent =
        ".pyb-zoom{position:absolute;right:16px;bottom:16px;display:flex;flex-direction:column;gap:8px;z-index:20}" +
        ".pyb-zoom button{width:36px;height:36px;border:0;border-radius:50%;background:#fff;color:#575E75;" +
        "box-shadow:0 1px 4px rgba(0,0,0,.3);cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}" +
        ".pyb-zoom button:hover{background:#E9EEF2}.pyb-zoom svg{width:20px;height:20px;stroke:#575E75;fill:none;" +
        "stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}";
    document.head.appendChild(style);
    const icons = {
        "Zoom in": '<path d="M10 4v12M4 10h12"/>',
        "Zoom out": '<path d="M4 10h12"/>',
        "Center": '<circle cx="10" cy="10" r="3"/><path d="M10 2v3M10 15v3M2 10h3M15 10h3"/>',
    };
    const box = document.createElement("div");
    box.className = "pyb-zoom";
    const actions = {
        "Zoom in": () => ws.zoomCenter(1),
        "Zoom out": () => ws.zoomCenter(-1),
        "Center": () => { ws.setScale(1); ws.scrollCenter(); },
    };
    for (const name in icons) {
        const b = document.createElement("button");
        b.type = "button";
        b.title = name;
        b.setAttribute("aria-label", name);
        b.innerHTML = '<svg viewBox="0 0 20 20">' + icons[name] + "</svg>";
        b.addEventListener("click", actions[name]);
        box.appendChild(b);
    }
    div.appendChild(box);
}

// ---------------------------------------------------------------------------
// Panel desplegable con el codigo Python (como el boton </> de Pybricks).
// Se actualiza solo cada vez que cambian los bloques. Es de solo lectura.
// ---------------------------------------------------------------------------
const PYB_PY_KEYWORDS = ["from", "import", "async", "def", "await", "for", "in", "range", "while", "if", "elif",
    "else", "return", "global", "not", "and", "or", "True", "False", "None", "pass", "break", "continue", "raise"];

function pybHighlightPython(code) {
    const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const kw = new RegExp("\\b(" + PYB_PY_KEYWORDS.join("|") + ")\\b", "g");
    return code.split("\n").map(line => {
        // separar comentario y cadenas antes de colorear
        const parts = [];
        let rest = line;
        const re = /('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|#.*$)/;
        let m;
        while ((m = re.exec(rest))) {
            parts.push(["code", rest.slice(0, m.index)]);
            parts.push([m[0][0] === "#" ? "comment" : "string", m[0]]);
            rest = rest.slice(m.index + m[0].length);
        }
        parts.push(["code", rest]);
        return parts.map(([t, s]) => {
            if (t === "comment") return '<span class="pc">' + esc(s) + "</span>";
            if (t === "string") return '<span class="ps">' + esc(s) + "</span>";
            return esc(s).replace(kw, '<span class="pk">$1</span>')
                .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="pn">$1</span>');
        }).join("");
    }).join("\n");
}

function pybAddCodePanel(ws) {
    const div = ws.getInjectionDiv();
    if (!div || div.querySelector(".pyb-code")) return;
    const style = document.createElement("style");
    style.textContent =
        ".pyb-code{position:absolute;top:0;right:0;bottom:0;width:42%;min-width:280px;max-width:640px;background:#fff;" +
        "border-left:1px solid #D0D7DE;box-shadow:-2px 0 8px rgba(0,0,0,.08);z-index:15;display:none;flex-direction:column}" +
        ".pyb-code.open{display:flex}" +
        ".pyb-code-head{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid #E1E4E8;" +
        "font:600 13px -apple-system,'Helvetica Neue',Helvetica,sans-serif;color:#575E75}" +
        ".pyb-code-head span{flex:1}" +
        ".pyb-code-head button{border:1px solid #D0D7DE;background:#F6F8FA;border-radius:6px;padding:3px 10px;cursor:pointer;" +
        "font:12px -apple-system,'Helvetica Neue',Helvetica,sans-serif;color:#24292F}" +
        ".pyb-code pre{margin:0;padding:12px;overflow:auto;flex:1;font:13px/1.5 Menlo,Consolas,monospace;color:#24292F;" +
        "white-space:pre;tab-size:4}" +
        ".pyb-code .pk{color:#CF222E}.pyb-code .ps{color:#0A3069}.pyb-code .pc{color:#6E7781;font-style:italic}" +
        ".pyb-code .pn{color:#0550AE}" +
        ".pyb-zoom.shift{right:calc(min(max(42%,280px),640px) + 16px)}" +
        // Fork: vista Python a pantalla completa (interruptor Bloques | Python), de solo lectura
        ".pyb-code.full{width:100%;max-width:none;border-left:none;box-shadow:none;z-index:80}" +
        ".pyb-code pre{background:transparent;border:none;border-radius:0}" +
        ".pyb-code .pyb-ro{display:none;flex:1;color:#6E7781;font-weight:400}" +
        ".pyb-code.full .pyb-ro{display:block}.pyb-code.full .pyb-title{display:none}" +
        ".pyb-code .pyb-fork{display:none}.pyb-code.full .pyb-fork{display:inline-block}.pyb-code.full .pyb-close{display:none}" +
        ".pyb-code .pyb-fork{background:#4C97FF;border-color:#4C97FF;color:#fff}" +
        ".pyb-zoom.hide{display:none}" +
        ".pyb-dark .pyb-code{background:#1f2023;border-left-color:#34363a}" +
        ".pyb-dark .pyb-code-head{border-bottom-color:#34363a;color:#d5d8dc}" +
        ".pyb-dark .pyb-code-head button{background:#2c2e32;border-color:#44474c;color:#e4e6e8}" +
        ".pyb-dark .pyb-code .pyb-fork{background:#4C97FF;border-color:#4C97FF;color:#fff}" +
        ".pyb-dark .pyb-code pre{color:#e4e6e8}" +
        ".pyb-dark .pyb-code .pk{color:#ff7b72}.pyb-dark .pyb-code .ps{color:#a5d6ff}.pyb-dark .pyb-code .pc{color:#8b949e}" +
        ".pyb-dark .pyb-code .pn{color:#79c0ff}" +
        ".pyb-zoom button.active{background:#4C97FF}.pyb-zoom button.active svg{stroke:#fff}";
    document.head.appendChild(style);

    const panel = document.createElement("div");
    panel.className = "pyb-code";
    panel.innerHTML = '<div class="pyb-code-head"><span class="pyb-title">Python</span>' +
        '<span class="pyb-ro">' + tr("Código generado por los bloques · solo lectura") + '</span>' +
        '<button type="button" class="pyb-copy">' + tr("Copiar") + '</button>' +
        '<button type="button" class="pyb-fork" title="' + tr("Crea un archivo .py aparte que sí se puede editar. Los bloques no cambian.") + '">' + tr("Crear copia en Python") + '</button>' +
        '<button type="button" class="pyb-close" aria-label="' + tr("Cerrar") + '">✕</button></div><pre></pre>';
    div.appendChild(panel);
    const pre = panel.querySelector("pre");

    let timer = null;
    function refresh() {
        if (!panel.classList.contains("open")) return;
        let code;
        try {
            code = Blockly.Python.workspaceToCode(ws);
        } catch (e) {
            code = tr("# No se pudo generar el codigo:\n# ") + e.message;
        }
        pre.innerHTML = pybHighlightPython(code || tr("# Arrastra bloques para ver el codigo"));
    }
    ws.addChangeListener(e => {
        if (e.isUiEvent) return;
        clearTimeout(timer);
        timer = setTimeout(refresh, 150);
    });

    const zoom = div.querySelector(".pyb-zoom");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.title = tr("Ver codigo Python");
    toggle.setAttribute("aria-label", tr("Ver codigo Python"));
    toggle.innerHTML = '<svg viewBox="0 0 20 20"><path d="M7 5l-5 5 5 5M13 5l5 5-5 5"/></svg>';
    function setOpen(open) {
        panel.classList.toggle("open", open);
        toggle.classList.toggle("active", open);
        if (zoom) zoom.classList.toggle("shift", open);
        try { localStorage.setItem("pybCodePanel", open ? "1" : "0"); } catch (e) { /* sin almacenamiento */ }
        refresh();
    }
    toggle.addEventListener("click", () => setOpen(!panel.classList.contains("open")));
    panel.querySelector(".pyb-close").addEventListener("click", () => setOpen(false));
    panel.querySelector(".pyb-copy").addEventListener("click", async (ev) => {
        const btn = ev.currentTarget;
        try {
            await navigator.clipboard.writeText(Blockly.Python.workspaceToCode(ws));
            btn.textContent = tr("Copiado");
        } catch (e) {
            const r = document.createRange();
            r.selectNodeContents(pre);
            const s = window.getSelection();
            s.removeAllRanges();
            s.addRange(r);
            btn.textContent = tr("Seleccionado");
        }
        setTimeout(() => { btn.textContent = tr("Copiar"); }, 1500);
    });
    if (zoom) zoom.insertBefore(toggle, zoom.firstChild);

    // Fork: vista completa para el interruptor Bloques | Python de la barra superior
    let wasOpen = false;
    ws.pybCodeView = {
        isFull: () => panel.classList.contains("full"),
        setFull: (full) => {
            if (full == panel.classList.contains("full")) return;
            if (full) wasOpen = panel.classList.contains("open");
            panel.classList.toggle("full", full);
            if (zoom) zoom.classList.toggle("hide", full);
            setOpen(full ? true : wasOpen);
        },
    };
    panel.querySelector(".pyb-fork").addEventListener("click", () => {
        if (window.pybCopyBlocksToPython) window.pybCopyBlocksToPython(ws);
    });
    let saved = null;
    try { saved = localStorage.getItem("pybCodePanel"); } catch (e) { /* sin almacenamiento */ }
    if (saved === "1") setOpen(true);
}

// Opciones que se mezclan en Blockly.inject.
const PYBRICKS_INJECT_OPTIONS = {
    renderer: "pybricks_like",
    theme: PYBRICKS_THEME,
    grid: { spacing: 40, length: 3, colour: "#C9CED6", snap: false },
};

// Fork (2026-12-14): la paleta de bloques (flyout) tiene siempre el mismo tamano, sin seguir el zoom del
// area de trabajo. Solo cambia con el boton Aa (tamano del texto): 14 px = PYB_FLYOUT_BASE.
// Blockly 10: Flyout.getFlyoutScale() devuelve targetWorkspace.scale.
const PYB_FLYOUT_BASE = 0.7;   // tamano de la paleta con el texto normal (14 px); 1 = tamano real
function pybFlyoutScale() {
    const px = window.pybCodeFontPx ? window.pybCodeFontPx() : 14;
    return Math.round(px / 14 * PYB_FLYOUT_BASE * 100) / 100;
}
Blockly.VerticalFlyout.prototype.getFlyoutScale = pybFlyoutScale;
Blockly.HorizontalFlyout.prototype.getFlyoutScale = pybFlyoutScale;

// Tras cambiar el tamano del texto: vuelve a dibujar la paleta abierta con la escala nueva
function pybRefreshFlyout(ws) {
    const tb = ws.getToolbox && ws.getToolbox();
    if (tb && tb.refreshSelection) tb.refreshSelection();
}
window.pybRefreshFlyout = pybRefreshFlyout;
