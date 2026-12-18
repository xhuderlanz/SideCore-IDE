// Parte del fork de XRPCode con bloques estilo Pybricks. Licencia: GNU GPL 3 (ver LICENSE).
// Archivo nuevo, 2026-12-03.
// Bloques estilo Pybricks para el XRP.
// Los textos y la forma de cada bloque siguen la documentacion de Pybricks;
// el codigo que generan usa la libreria pybricks_xrp.py (copiarla al XRP en /lib).
//
// Se carga despues de pybricks_look.js, xrp_blocks*.js y xrp_blockly_toolbox.js.

(function () {
    const PY = Blockly.Python;
    const GEN = PY.forBlock || PY;          // Blockly 10: forBlock
    const ORDER_ATOMIC = PY.ORDER_ATOMIC;
    const ORDER_NONE = PY.ORDER_NONE;
    const ORDER_MEMBER = PY.ORDER_MEMBER !== undefined ? PY.ORDER_MEMBER : ORDER_ATOMIC;

    // -----------------------------------------------------------------------
    // Utilidades
    // -----------------------------------------------------------------------
    function pyName(text) {
        let s = String(text || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
        s = s.replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "");
        if (!s) s = "item";
        if (/^[0-9]/.test(s)) s = "_" + s;
        const reserved = ["and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del", "elif",
            "else", "except", "false", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda",
            "none", "nonlocal", "not", "or", "pass", "raise", "return", "true", "try", "while", "with", "yield",
            "hub", "main", "wait", "motor", "port", "stop", "direction", "button", "color", "side", "multitask"];
        if (reserved.includes(s)) s = s + "_";
        return s;
    }

    function addHead(block, iconName, value) {
        const ic = pybIcon(iconName, value);
        block.appendDummyInput("HEAD")
            .appendField(new Blockly.FieldImage(ic.src, ic.w, ic.h, "*"))
            .appendField(new Blockly.FieldImage(PYB_SEPARATOR, 3, 30, "|"));
    }

    // Tipos de dispositivo: tipo de bloque de configuracion y nombre por defecto
    const DEVICE_KINDS = {
        motor: { setup: "pyb_setup_motor", label: "motor" },
        servo: { setup: "pyb_setup_servo", label: "servo" },
        drivebase: { setup: "pyb_setup_drivebase", label: "drive base" },
        distance: { setup: "pyb_setup_distance", label: "distance sensor" },
        light: { setup: "pyb_setup_light", label: "light sensor" },
        color: { setup: "pyb_setup_color", label: "color sensor" },
        watch: { setup: "pyb_setup_watch", label: "watch" },
        hub: { setup: null, label: "xrp hub" },
    };

    function deviceNames(workspace, kind) {
        const k = DEVICE_KINDS[kind];
        if (!workspace || !k) return [];
        if (kind === "hub") return ["xrp hub"];
        const ws = workspace.isFlyout && workspace.targetWorkspace ? workspace.targetWorkspace : workspace;
        const names = [];
        for (const b of ws.getAllBlocks(false)) {
            if (b.type === k.setup) {
                const n = b.getFieldValue("NAME");
                if (n && !names.includes(n)) names.push(n);
            }
        }
        return names;
    }

    class PybDeviceField extends Blockly.FieldDropdown {
        constructor(kind) {
            const field = {};
            super(function () {
                const block = this.getSourceBlock && this.getSourceBlock();
                const ws = block ? block.workspace : null;
                const names = deviceNames(ws, kind);
                const cur = this.getValue ? this.getValue() : null;
                if (cur && !names.includes(cur)) names.push(cur);
                if (!names.length) names.push(DEVICE_KINDS[kind].label);
                return names.map(n => [n, n]);
            });
            this.kind = kind;
        }
        doClassValidation_(v) {
            return v;
        }
        getOptions() {
            return super.getOptions(false);     // siempre al dia (nombres que cambian)
        }
    }

    // Selector de dispositivo (pastilla oscura con el nombre, como en Pybricks)
    for (const kind of Object.keys(DEVICE_KINDS)) {
        Blockly.Blocks["pyb_dev_" + kind] = {
            pybInheritStyle: true,
            init: function () {
                this.appendDummyInput().appendField(new PybDeviceField(kind), "DEV");
                this.setOutput(true, "pyb_" + kind);
                this.setStyle("pyb_action");
            },
        };
        GEN["pyb_dev_" + kind] = function (block) {
            if (kind === "hub") return ["hub", ORDER_ATOMIC];
            return [pyName(block.getFieldValue("DEV")), ORDER_ATOMIC];
        };
    }

    // Numero con unidad dentro de una pastilla ("250 mm")
    Blockly.Blocks["pyb_num"] = {
        pybInheritStyle: true,
        init: function () {
            this.appendDummyInput()
                .appendField(new Blockly.FieldNumber(0), "NUM")
                .appendField(new Blockly.FieldLabelSerializable(""), "UNIT");
            this.setOutput(true, "Number");
            this.setStyle("pyb_action");
        },
    };
    GEN["pyb_num"] = function (block) {
        const n = Number(block.getFieldValue("NUM"));
        return [String(n), n < 0 ? PY.ORDER_UNARY_SIGN : ORDER_ATOMIC];
    };

    // Opcion en pastilla (por ejemplo "then hold")
    function choiceShadow(type, options, style) {
        Blockly.Blocks[type] = {
            pybInheritStyle: true,
            init: function () {
                this.appendDummyInput().appendField(new Blockly.FieldDropdown(options), "CHOICE");
                this.setOutput(true, type);
                this.setStyle(style || "pyb_action");
            },
        };
        GEN[type] = function (block) {
            return [block.getFieldValue("CHOICE"), ORDER_ATOMIC];
        };
    }

    choiceShadow("pyb_then", [["hold", "Stop.HOLD"], ["brake", "Stop.BRAKE"], ["coast", "Stop.COAST"], ["continue", "Stop.NONE"]]);
    choiceShadow("pyb_stop_kind", [["hold", "hold"], ["brake", "brake"], ["coast", "stop"]]);
    choiceShadow("pyb_port", [["A", "Port.A"], ["B", "Port.B"], ["C", "Port.C"], ["D", "Port.D"]]);
    choiceShadow("pyb_servo_port", [["S1", "Port.S1"], ["S2", "Port.S2"], ["S3", "Port.S3"], ["S4", "Port.S4"]]);
    choiceShadow("pyb_direction", [["⟳ clockwise", "Direction.CLOCKWISE"], ["⟲ counterclockwise", "Direction.COUNTERCLOCKWISE"]]);
    choiceShadow("pyb_side", [["left", "Side.LEFT"], ["right", "Side.RIGHT"]], "pyb_sensor");
    choiceShadow("pyb_button", [["center", "Button.CENTER"]], "pyb_sensor");
    choiceShadow("pyb_stop_button", [["center", "Button.CENTER"], ["none", "None"]], "pyb_hub");
    choiceShadow("pyb_color", [["red", "Color.RED"], ["orange", "Color.ORANGE"], ["yellow", "Color.YELLOW"],
        ["green", "Color.GREEN"], ["cyan", "Color.CYAN"], ["blue", "Color.BLUE"], ["violet", "Color.VIOLET"],
        ["magenta", "Color.MAGENTA"], ["white", "Color.WHITE"], ["black", "Color.BLACK"], ["none", "Color.NONE"]]);
    choiceShadow("pyb_qwiic", [["Qwiic 0 (IO5, IO4)", "0"], ["Qwiic 1 (IO39, IO38)", "1"]], "pyb_sensor");
    choiceShadow("pyb_gain", [["1x", "1"], ["4x", "4"], ["16x", "16"], ["60x", "60"]], "pyb_sensor");

    function deviceInput(block, kind, name) {
        const input = block.appendValueInput(name || "DEV").setCheck("pyb_" + kind);
        input.connection.setShadowState({ type: "pyb_dev_" + kind });
        return input;
    }

    function numInput(block, name, value, unit, label) {
        const input = block.appendValueInput(name).setCheck("Number");
        if (label) input.appendField(label);
        input.connection.setShadowState({ type: "pyb_num", fields: { NUM: value, UNIT: unit } });
        return input;
    }

    function choiceInput(block, name, type, value, label) {
        const input = block.appendValueInput(name).setCheck(type);
        if (label) input.appendField(label);
        const st = { type: type };
        if (value !== undefined) st.fields = { CHOICE: value };
        input.connection.setShadowState(st);
        return input;
    }

    function v(block, name, fallback) {
        return PY.valueToCode(block, name, ORDER_NONE) || (fallback !== undefined ? fallback : "0");
    }

    function dev(block, name) {
        return PY.valueToCode(block, name || "DEV", ORDER_MEMBER) || "None";
    }

    function statement(block, kind) {
        block.setPreviousStatement(true, null);
        block.setNextStatement(true, null);
        block.setInputsInline(true);
        block.setStyle(kind);
    }

    function value(block, kind, check) {
        block.setOutput(true, check === undefined ? null : check);
        block.setInputsInline(true);
        block.setStyle(kind);
    }

    // Bloque cuyo contenido cambia con un menu (como "drive straight / turn / curve")
    function modalBlock(type, cfg) {
        Blockly.Blocks[type] = {
            init: function () {
                this.pybMode = cfg.defaultMode;
                const row = cfg.head(this);
                const self = this;
                row.appendField(new Blockly.FieldDropdown(cfg.modes, function (m) {
                    if (m !== self.pybMode) {
                        self.pybMode = m;
                        self.updateShape_();
                    }
                    return m;
                }), "MODE");
                if (cfg.runs) {
                    this.pybRun = cfg.runs[0][1];
                    row.appendField(new Blockly.FieldDropdown(cfg.runs, function (r) {
                        if (r !== self.pybRun) {
                            self.pybRun = r;
                            self.updateShape_();
                        }
                        return r;
                    }), "RUN");
                }
                this.updateShape_();
                cfg.finish(this);
            },
            saveExtraState: function () {
                const st = { mode: this.pybMode };
                if (this.pybRun) st.run = this.pybRun;
                return st;
            },
            loadExtraState: function (state) {
                if (state && state.mode) {
                    this.pybMode = state.mode;
                    if (cfg.runs) this.pybRun = state.run || cfg.runs[0][1];
                    this.setFieldValue(state.mode, "MODE");
                    if (cfg.runs) this.setFieldValue(this.pybRun, "RUN");
                    this.updateShape_();
                }
            },
            mutationToDom: function () {
                const m = Blockly.utils.xml.createElement("mutation");
                m.setAttribute("mode", this.pybMode);
                if (this.pybRun) m.setAttribute("run", this.pybRun);
                return m;
            },
            domToMutation: function (xml) {
                this.loadExtraState({ mode: xml.getAttribute("mode"), run: xml.getAttribute("run") });
            },
            updateShape_: function () {
                // Fork: al cambiar de modo se conservan los valores de las entradas con el mismo nombre
                // (distancia, then, sensores...), tanto los numeros escritos como los bloques encajados.
                const keep = {};
                for (const name of (this.pybDynamic || [])) {
                    const input = this.getInput(name);
                    if (!input) continue;
                    const child = input.connection && input.connection.targetBlock();
                    if (child && !child.isShadow()) {
                        keep[name] = { block: child };
                        input.connection.disconnect();
                    } else if (child) {
                        const st = Blockly.serialization.blocks.save(child, { addCoordinates: false });
                        if (st) { delete st.id; keep[name] = { shadow: st }; }
                    }
                    this.removeInput(name);
                }
                const before = this.inputList.length;
                this.pybStore = this.pybStore || {};
                for (const name in keep) if (keep[name].shadow) this.pybStore[name] = keep[name];
                for (const name in this.pybStore) if (!keep[name]) keep[name] = this.pybStore[name];
                cfg.shape(this, this.pybMode);
                this.pybDynamic = this.inputList.slice(before).map(i => i.name).filter(n => n);
                for (const name in keep) {
                    const input = this.getInput(name);
                    const conn = input && input.connection;
                    if (!conn) continue;
                    const k = keep[name];
                    try {
                        if (k.block) {
                            if (conn.checkType(k.block.outputConnection)) conn.connect(k.block.outputConnection);
                        } else {
                            const old = conn.getShadowState();
                            if (old && old.type === k.shadow.type) conn.setShadowState(k.shadow);
                        }
                    } catch (e) { /* si no encaja, se queda el valor por defecto */ }
                }
            },
        };
        GEN[type] = function (block) {
            return cfg.code(block, block.pybMode);
        };
    }

    // -----------------------------------------------------------------------
    // Programa y configuracion
    // -----------------------------------------------------------------------
    Blockly.Blocks["pyb_program"] = {
        init: function () {
            addHead(this, "program");
            this.getInput("HEAD").appendField("program");
            this.setNextStatement(true, null);
            this.setStyle("pyb_program");
            this.setTooltip("Aqui empieza el programa.");
        },
    };
    GEN["pyb_program"] = function () {
        return "";
    };

    Blockly.Blocks["pyb_setup"] = {
        init: function () {
            addHead(this, "setup");
            this.getInput("HEAD").appendField("set up");
            // Fork (2026-12-14): cabecera como "program" (los dispositivos van apilados debajo), no un bloque
            // que los encierra. Su union con ellos es la de dientes cuadrados (conexion "pyb_setup").
            this.setNextStatement(true, "pyb_setup");
            this.setStyle("pyb_program");
            this.setTooltip("Configura el robot: motores, base y sensores, apilados debajo. Aqui solo van bloques de dispositivos; los movimientos van debajo de program.");
            // Blockly deja conectar aqui cualquier bloque de instrucciones (su conexion no tiene tipo).
            // Los que no son dispositivos se sacan: en set up un "await" daria SyntaxError.
            this.setOnChange(function (e) {
                if (this.isInFlyout || this.workspace.isDragging()) return;
                let blk = this.getNextBlock();
                while (blk) {
                    const next = blk.getNextBlock();
                    if (!/^pyb_setup_/.test(blk.type)) {
                        blk.unplug(false);
                        blk.moveBy(60, 40);
                        this.setWarningText("En set up solo van motores, base y sensores. Pon los movimientos debajo de program.");
                        setTimeout(() => { try { this.setWarningText(null); } catch (err) { /* bloque borrado */ } }, 4000);
                    }
                    blk = next;
                }
            });
        },
    };
    GEN["pyb_setup"] = function () {
        return "";
    };

    // Los bloques de dispositivo solo valen dentro de set up. Su conexion tiene tipo "pyb_setup", pero
    // Blockly deja conectarlos debajo de cualquier bloque sin tipo (por ejemplo debajo de program); ahi
    // el dispositivo se creaba dentro de main() y las tareas no lo veian (NameError). Se sacan con aviso.
    function keepInSetup(block) {
        block.setOnChange(function (e) {
            if (this.isInFlyout || !this.workspace || this.workspace.isDragging()) return;
            let p = this.getPreviousBlock();
            if (!p) return;                                   // suelto en el espacio de trabajo
            while (p && /^pyb_setup_/.test(p.type)) p = p.getPreviousBlock();
            if (!p || p.type === "pyb_setup") return;
            this.unplug(true);
            this.moveBy(60, 40);
            this.setWarningText("Este bloque va dentro de set up, junto a los motores y la base.");
            setTimeout(() => { try { this.setWarningText(null); } catch (err) { /* bloque borrado */ } }, 5000);
        });
    }

    function setupBlock(type, icon, defaultName, label, build, code) {
        Blockly.Blocks[type] = {
            init: function () {
                addHead(this, icon);
                this.getInput("HEAD").appendField(new Blockly.FieldTextInput(defaultName), "NAME");
                if (label) this.getInput("HEAD").appendField(label);
                build(this);
                this.setPreviousStatement(true, "pyb_setup");
                this.setNextStatement(true, "pyb_setup");
                this.setInputsInline(true);
                this.setStyle(icon === "motor" || icon === "drivebase" || icon === "servo" ? "pyb_action" : "pyb_sensor");
                keepInSetup(this);
            },
        };
        GEN[type] = function (block) {
            return pyName(block.getFieldValue("NAME")) + " = " + code(block) + "\n";
        };
    }

    setupBlock("pyb_setup_motor", "motor", "motor", null, function (b) {
        choiceInput(b, "PORT", "pyb_port", "Port.C", "on");
        choiceInput(b, "DIR", "pyb_direction", "Direction.CLOCKWISE", "with forward");
    }, function (b) {
        return "Motor(" + v(b, "PORT", "Port.A") + ", " + v(b, "DIR", "Direction.CLOCKWISE") + ")";
    });

    setupBlock("pyb_setup_servo", "servo", "servo", null, function (b) {
        choiceInput(b, "PORT", "pyb_servo_port", "Port.S1", "on");
    }, function (b) {
        return "Servo(" + v(b, "PORT", "Port.S1") + ")";
    });

    setupBlock("pyb_setup_drivebase", "drivebase", "drive base", null, function (b) {
        deviceInput(b, "motor", "LEFT").appendField("left");
        deviceInput(b, "motor", "RIGHT").appendField("right");
        numInput(b, "WHEEL", 60, "mm", "wheel");
        numInput(b, "AXLE", 155, "mm", "axle track");
    }, function (b) {
        return "DriveBase(" + dev(b, "LEFT") + ", " + dev(b, "RIGHT") + ", " + v(b, "WHEEL", "60") + ", " + v(b, "AXLE", "155") + ")";
    });

    setupBlock("pyb_setup_distance", "distance", "distance sensor", null, function () { }, function () {
        return "UltrasonicSensor()";
    });

    setupBlock("pyb_setup_light", "light", "light sensor", null, function (b) {
        choiceInput(b, "SIDE", "pyb_side", "Side.LEFT", "on");
        numInput(b, "BLACK", 0, "", "black");
        numInput(b, "WHITE", 100, "", "white");
        b.setTooltip("black y white: lo que lee ESE sensor sobre tu negro y sobre tu blanco (sale de examples/calibrar_sensor_linea.py). Asi 0 es tu linea y 100 tu suelo. Con 0 y 100 no se corrige nada.");
    }, function (b) {
        return "LightSensor(" + v(b, "SIDE", "Side.LEFT") + ", black=" + v(b, "BLACK", "0") + ", white=" + v(b, "WHITE", "100") + ")";
    });

    // Sensor de color TCS34725 (Adafruit, MATRIX Color V3...). Mismos valores que ColorSensor(...) en Python.
    // white / black = (r, g, b, c) que lee ESE sensor sobre tu blanco y tu negro (examples/probar_color.py los mide).
    // Todo en 0 = sin calibrar (valores de fabrica, sensor mirando hacia abajo a 1 cm).
    setupBlock("pyb_setup_color", "color", "color sensor", null, function (b) {
        choiceInput(b, "BUS", "pyb_qwiic", "0", "on");
        choiceInput(b, "GAIN", "pyb_gain", "1", "gain");
        numInput(b, "TIME", 50, "ms", "integration");
        // white / black: una sola casilla con el formato de Python, (r, g, b, c). Acepta pegar "(634, 504, 300, 1389)"
        // o "634, 504, 300, 1389"; si no son 4 numeros, no la cambia.
        const tuple4 = function (text) {
            const n = String(text).match(/-?\d+(\.\d+)?/g);
            return n && n.length === 4 ? "(" + n.map(Number).join(", ") + ")" : null;
        };
        b.appendDummyInput("WHITE_ROW").appendField("white").appendField(new Blockly.FieldTextInput("(0, 0, 0, 0)", tuple4), "WHITE");
        b.appendDummyInput("BLACK_ROW").appendField("black").appendField(new Blockly.FieldTextInput("(0, 0, 0, 0)", tuple4), "BLACK");
        b.setTooltip("Sensor de color TCS34725 por Qwiic. white y black: lo que lee ESE sensor, en el formato (r, g, b, c), sobre tu blanco y tu negro, con el sensor ya en su sitio y a la distancia a la que vas a medir (examples/probar_color.py los mide). Todo en 0 = sin calibrar. gain 4x, 16x o 60x y mas integration dan mas luz para objetos lejos (2-3 cm: prueba 16x); la calibracion solo vale con la misma ganancia, tiempo y distancia.");
    }, function (b) {
        const white = b.getFieldValue("WHITE") || "(0, 0, 0, 0)", black = b.getFieldValue("BLACK") || "(0, 0, 0, 0)";
        const args = "bus=" + v(b, "BUS", "0") + ", gain=" + v(b, "GAIN", "1") + ", integration=" + v(b, "TIME", "50");
        const zero = t => /^\(0(, 0){3}\)$/.test(t);
        if (zero(white) && zero(black)) return "ColorSensor(" + args + ")";
        return "ColorSensor(" + args + ", white=" + white + ", black=" + black + ")";
    });

    setupBlock("pyb_setup_watch", "watch", "watch", null, function () { }, function () {
        return "StopWatch()";
    });

    // Encoder de un motor que no es el del XRP (va en set up, DESPUES de crear el motor)
    Blockly.Blocks["pyb_setup_encoder"] = {
        init: function () {
            addHead(this, "motor");
            deviceInput(this, "motor");
            this.appendDummyInput().appendField("encoder");
            numInput(this, "CPR", 585, "counts/turn");
            this.appendDummyInput().appendField(new Blockly.FieldDropdown(
                [["counts up", "False"], ["counts down (reversed)", "True"]]), "REV");
            this.setPreviousStatement(true, "pyb_setup");
            this.setNextStatement(true, "pyb_setup");
            this.setInputsInline(true);
            this.setStyle("pyb_action");
            keepInSetup(this);
            this.setTooltip("Para motores con otro encoder (por ejemplo TT de Yahboom: unas 2535 cuentas por vuelta). 'counts down (reversed)': el encoder cuenta hacia abajo con potencia positiva. Ponlo despues del bloque del motor.");
        },
    };
    GEN["pyb_setup_encoder"] = function (b) {
        return dev(b) + ".set_encoder(" + v(b, "CPR", "585") + ", " + b.getFieldValue("REV") + ")\n";
    };

    // Aceleraciones de la base segun el sentido (va en set up): la libreria elige sola
    Blockly.Blocks["pyb_setup_drive_accel"] = {
        init: function () {
            addHead(this, "drivebase");
            deviceInput(this, "drivebase");
            numInput(this, "FWD_START", 750, "mm/s²", "forward: start");
            numInput(this, "FWD_BRAKE", 750, "mm/s²", "brake");
            numInput(this, "REV_START", 750, "mm/s²", "backward: start");
            numInput(this, "REV_BRAKE", 750, "mm/s²", "brake");
            this.setPreviousStatement(true, "pyb_setup");
            this.setNextStatement(true, "pyb_setup");
            this.setInputsInline(true);
            this.setStyle("pyb_action");
            keepInSetup(this);
            this.setTooltip("Aceleracion al arrancar y al frenar, hacia adelante y hacia atras. El robot usa sola la que toca segun el sentido. Ponlo despues del bloque de la base.");
        },
    };
    GEN["pyb_setup_drive_accel"] = function (b) {
        const pair = (x, y) => "(" + v(b, x, "750") + ", " + v(b, y, "750") + ")";
        return dev(b) + ".settings(straight_acceleration=" + pair("FWD_START", "FWD_BRAKE") +
            ", reverse_acceleration=" + pair("REV_START", "REV_BRAKE") + ")\n";
    };

    // Factor de escala del giroscopio (va en set up)
    Blockly.Blocks["pyb_setup_gyro_scale"] = {
        init: function () {
            addHead(this, "gyro");
            deviceInput(this, "hub");
            numInput(this, "SCALE", 1, "", "gyro scale");
            this.setPreviousStatement(true, "pyb_setup");
            this.setNextStatement(true, "pyb_setup");
            this.setInputsInline(true);
            this.setStyle("pyb_sensor");
            keepInSetup(this);
            this.setTooltip("Corrige el giroscopio. 1 = sin corregir. Si el robot se queda corto al girar, pon un poco menos de 1 (por ejemplo 0.9955); si se pasa, un poco mas.");
        },
    };
    GEN["pyb_setup_gyro_scale"] = function (b) {
        return "hub.imu.set_scale(" + v(b, "SCALE", "1") + ")\n";
    };

    // Seguidor de linea: que sensor es el izquierdo y cual el derecho, y los valores para afinarlo.
    Blockly.Blocks["pyb_setup_line"] = {
        init: function () {
            addHead(this, "light");
            deviceInput(this, "drivebase").appendField("line follower");
            deviceInput(this, "light", "LEFT").appendField("left");
            deviceInput(this, "light", "RIGHT").appendField("right");
            numInput(this, "SPEED", 100, "mm/s", "speed");
            numInput(this, "GAIN", 0.8, "", "gain");
            numInput(this, "DEADBAND", 8, "", "deadband");
            this.setPreviousStatement(true, "pyb_setup");
            this.setNextStatement(true, "pyb_setup");
            this.setInputsInline(true);          // dos filas: la segunda empieza en "speed" (pybricks_look.js)
            this.setStyle("pyb_sensor");
            keepInSetup(this);
            this.setTooltip("Configura el seguidor de linea una sola vez. left y right: TUS sensores, mirando el robot desde atras. gain: cuanto gira segun lo que ven los sensores (zigzag: bajalo; se sale en las curvas: subelo). deadband: un sensor que ve menos negro que esto cuenta como blanco.");
        },
    };
    GEN["pyb_setup_line"] = function (b) {
        return dev(b) + ".line_settings(" + dev(b, "LEFT") + ", " + dev(b, "RIGHT") + ", speed=" + v(b, "SPEED", "100") +
            ", gain=" + v(b, "GAIN", "0.8") + ", deadband=" + v(b, "DEADBAND", "8") + ")\n";
    };

    // -----------------------------------------------------------------------
    // Motores
    // -----------------------------------------------------------------------
    modalBlock("pyb_motor_run", {
        defaultMode: "angle",
        modes: [["by", "angle"], ["towards", "target"], ["forever", "forever"], ["for", "time"], ["to end stop", "stalled"]],
        head: function (b) {
            addHead(b, "motor");
            deviceInput(b, "motor");
            numInput(b, "SPEED", 500, "°/s", "run at");
            return b.appendDummyInput("MODEROW");
        },
        shape: function (b, m) {
            if (m === "angle") {
                numInput(b, "ANGLE", 360, "°");
                choiceInput(b, "THEN", "pyb_then", "Stop.HOLD", "then");
            } else if (m === "target") {
                numInput(b, "ANGLE", 90, "°");
                choiceInput(b, "THEN", "pyb_then", "Stop.HOLD", "then");
            } else if (m === "time") {
                numInput(b, "TIME", 1000, "ms");
                choiceInput(b, "THEN", "pyb_then", "Stop.HOLD", "then");
            } else if (m === "stalled") {
                numInput(b, "DUTY", 50, "%", "with power limit");
                choiceInput(b, "THEN", "pyb_then", "Stop.COAST", "then");
            }
        },
        finish: function (b) {
            statement(b, "pyb_action");
        },
        code: function (b, m) {
            const d = dev(b), s = v(b, "SPEED", "500");
            if (m === "forever") return d + ".run(" + s + ")\n";
            if (m === "angle") return "await " + d + ".run_angle(" + s + ", " + v(b, "ANGLE") + ", then=" + v(b, "THEN", "Stop.HOLD") + ")\n";
            if (m === "target") return "await " + d + ".run_target(" + s + ", " + v(b, "ANGLE") + ", then=" + v(b, "THEN", "Stop.HOLD") + ")\n";
            if (m === "time") return "await " + d + ".run_time(" + s + ", " + v(b, "TIME") + ", then=" + v(b, "THEN", "Stop.HOLD") + ")\n";
            return "await " + d + ".run_until_stalled(" + s + ", then=" + v(b, "THEN", "Stop.COAST") + ", duty_limit=" + v(b, "DUTY", "50") + ")\n";
        },
    });

    Blockly.Blocks["pyb_motor_stop"] = {
        init: function () {
            addHead(this, "motor");
            deviceInput(this, "motor");
            choiceInput(this, "KIND", "pyb_stop_kind", "hold", "stop");
            statement(this, "pyb_action");
        },
    };
    GEN["pyb_motor_stop"] = function (b) {
        return dev(b) + "." + v(b, "KIND", "stop") + "()\n";
    };

    Blockly.Blocks["pyb_motor_dc"] = {
        init: function () {
            addHead(this, "motor");
            deviceInput(this, "motor");
            numInput(this, "DUTY", 50, "%", "power at");
            this.appendDummyInput().appendField("duty cycle");
            statement(this, "pyb_action");
        },
    };
    GEN["pyb_motor_dc"] = function (b) {
        return dev(b) + ".dc(" + v(b, "DUTY") + ")\n";
    };

    Blockly.Blocks["pyb_motor_reset_angle"] = {
        init: function () {
            addHead(this, "motor");
            deviceInput(this, "motor");
            numInput(this, "ANGLE", 0, "°", "reset angle to");
            statement(this, "pyb_sensor");
        },
    };
    GEN["pyb_motor_reset_angle"] = function (b) {
        return dev(b) + ".reset_angle(" + v(b, "ANGLE") + ")\n";
    };

    Blockly.Blocks["pyb_motor_measure"] = {
        init: function () {
            addHead(this, "motor", true);
            deviceInput(this, "motor");
            this.appendDummyInput().appendField("get").appendField(new Blockly.FieldDropdown(
                [["angle", "angle()"], ["speed", "speed()"], ["load", "load()"], ["stalled", "stalled()"], ["done", "done()"]]), "WHAT");
            value(this, "pyb_sensor");
        },
    };
    GEN["pyb_motor_measure"] = function (b) {
        return [dev(b) + "." + b.getFieldValue("WHAT"), ORDER_MEMBER];
    };

    modalBlock("pyb_motor_configure", {
        defaultMode: "speed",
        modes: [["maximum speed", "speed"], ["acceleration", "acceleration"], ["maximum power", "torque"]],
        head: function (b) {
            addHead(b, "motor");
            deviceInput(b, "motor");
            return b.appendDummyInput("MODEROW").appendField("configure");
        },
        shape: function (b, m) {
            if (m === "speed") numInput(b, "VALUE", 1000, "°/s");
            else if (m === "acceleration") numInput(b, "VALUE", 2000, "°/s²");
            else numInput(b, "VALUE", 100, "%");
        },
        finish: function (b) {
            statement(b, "pyb_action");
        },
        code: function (b, m) {
            const arg = m === "speed" ? "speed" : m === "acceleration" ? "acceleration" : "torque";
            return dev(b) + ".control.limits(" + arg + "=" + v(b, "VALUE") + ")\n";
        },
    });

    // -----------------------------------------------------------------------
    // Servos (no miden su posicion: el angulo es el ultimo enviado)
    // -----------------------------------------------------------------------
    modalBlock("pyb_servo_run", {
        defaultMode: "target",
        modes: [["towards", "target"], ["by", "angle"], ["forever", "forever"], ["for", "time"]],
        head: function (b) {
            addHead(b, "servo");
            deviceInput(b, "servo");
            numInput(b, "SPEED", 180, "°/s", "run at");
            return b.appendDummyInput("MODEROW");
        },
        shape: function (b, m) {
            if (m === "target") numInput(b, "ANGLE", 90, "°");
            else if (m === "angle") numInput(b, "ANGLE", 30, "°");
            else if (m === "time") numInput(b, "TIME", 1000, "ms");
            if (m !== "forever") choiceInput(b, "THEN", "pyb_then", "Stop.HOLD", "then");
        },
        finish: function (b) {
            statement(b, "pyb_action");
            b.setTooltip("Mueve el servo a esa velocidad (con 0 °/s salta de golpe). towards: hasta ese angulo. by: tantos grados desde donde esta (negativo: al otro lado). forever: sigue moviendose y el programa continua, hasta el limite o hasta hold/coast. for: durante ese tiempo. then hold/brake: se queda haciendo fuerza; coast: lo suelta al llegar. Angulos de 0 a 200 °; muchos servos giran solo hasta 180.");
        },
        code: function (b, m) {
            const d = dev(b), s = v(b, "SPEED", "180"), then = ", then=" + v(b, "THEN", "Stop.HOLD");
            if (m === "forever") return d + ".run(" + s + ")\n";
            if (m === "time") return "await " + d + ".run_time(" + s + ", " + v(b, "TIME", "1000") + then + ")\n";
            const fn = m === "angle" ? "run_angle" : "run_target";
            return "await " + d + "." + fn + "(" + s + ", " + v(b, "ANGLE", "90") + then + ")\n";
        },
    });

    Blockly.Blocks["pyb_servo_stop"] = {
        init: function () {
            addHead(this, "servo");
            deviceInput(this, "servo");
            // por defecto "coast" (soltar): los programas guardados con el bloque "release" siguen igual
            choiceInput(this, "KIND", "pyb_stop_kind", "stop", "stop");
            statement(this, "pyb_action");
            this.setTooltip("Para el servo. hold / brake: se queda quieto haciendo fuerza en ese angulo. coast: lo suelta (deja de hacer fuerza).");
        },
    };
    GEN["pyb_servo_stop"] = function (b) {
        return dev(b) + "." + v(b, "KIND", "stop") + "()\n";
    };

    Blockly.Blocks["pyb_servo_track"] = {
        init: function () {
            addHead(this, "servo");
            deviceInput(this, "servo");
            numInput(this, "ANGLE", 90, "°", "track target");
            statement(this, "pyb_action");
            this.setTooltip("Salta a ese angulo al instante y el programa sigue sin esperar. Para seguir un valor que cambia dentro de un bucle.");
        },
    };
    GEN["pyb_servo_track"] = function (b) {
        return dev(b) + ".track_target(" + v(b, "ANGLE", "90") + ")\n";
    };

    Blockly.Blocks["pyb_servo_reset_angle"] = {
        init: function () {
            addHead(this, "servo");
            deviceInput(this, "servo");
            numInput(this, "ANGLE", 90, "°", "it is now at");
            statement(this, "pyb_sensor");
            this.setTooltip("Le dice al programa en que angulo esta el servo, sin moverlo. Asi el primer movimiento es suave en vez de un salto.");
        },
    };
    GEN["pyb_servo_reset_angle"] = function (b) {
        return dev(b) + ".reset_angle(" + v(b, "ANGLE", "90") + ")\n";
    };

    Blockly.Blocks["pyb_servo_angle"] = {
        init: function () {
            addHead(this, "servo", true);
            deviceInput(this, "servo");
            this.appendDummyInput().appendField("get").appendField(new Blockly.FieldDropdown(
                [["angle", "angle()"], ["speed", "speed()"], ["done", "done()"]]), "WHAT");
            value(this, "pyb_sensor");
            this.setTooltip("angle: el ultimo angulo enviado (el servo no puede medir su posicion). speed: grados/s con que se mueve ahora. done: si ya termino de moverse.");
        },
    };
    GEN["pyb_servo_angle"] = function (b) {
        return [dev(b) + "." + (b.getFieldValue("WHAT") || "angle()"), ORDER_MEMBER];
    };

    // -----------------------------------------------------------------------
    // Base de traccion
    // -----------------------------------------------------------------------
    // Fork: el menu del bloque cambia entre recta normal, recta con / sin gyro y seguir linea sin perder los
    // valores (distancia, then...). Asi se prueba lo mismo de varias maneras con un solo clic.
    const PYB_DRIVE_TIPS = {
        straight: "Avanza esa distancia (negativa: marcha atras). Usa el gyro si esta encendido con 'use gyro'.",
        straight_gyro: "Enciende el gyro y avanza esa distancia corrigiendo el rumbo con el giroscopio. El gyro queda encendido para los movimientos siguientes.",
        straight_nogyro: "Apaga el gyro y avanza esa distancia solo con los encoders de las ruedas. El gyro queda apagado para los movimientos siguientes.",
        until_line: "Avanza recto hasta que un sensor ve la linea y se detiene. Usa los sensores de 'line follower' (en set up). speed negativa: hacia atras.",
        line: "Sigue la linea con los valores de 'line follower' (en set up). on both sides: un sensor a cada lado de la linea. by left / right edge: por ese borde, con el sensor de ese lado.",
    };
    modalBlock("pyb_drive_move", {
        defaultMode: "straight",
        modes: [["straight", "straight"], ["straight with gyro", "straight_gyro"], ["straight without gyro", "straight_nogyro"],
            ["follow line", "line"], ["until line", "until_line"], ["turn", "turn"], ["turn to", "turn_to"], ["curve (angle)", "arc_deg"], ["curve (distance)", "arc_mm"]],
        runs: [["for", "dist"], ["forever", "forever"]],
        head: function (b) {
            addHead(b, "drivebase");
            deviceInput(b, "drivebase");
            return b.appendDummyInput("MODEROW").appendField("drive");
        },
        shape: function (b, m) {
            const run = b.getField("RUN");
            const once = m === "turn_to" || m === "until_line";     // van a un sitio: no tienen "forever"
            if (run) run.setVisible(!once);
            const forever = b.pybRun === "forever" && !once;
            if (m === "line") {
                b.appendDummyInput("SIDEROW").appendField(new Blockly.FieldDropdown(
                    [["on both sides", "Side.MIDDLE"], ["by left edge", "Side.LEFT"], ["by right edge", "Side.RIGHT"]],
                    function (side) { b.pybSide = side; return side; }), "SIDE");
                if (b.pybSide) b.setFieldValue(b.pybSide, "SIDE");
                if (!forever) numInput(b, "DIST", 300, "mm");
            } else if (m === "until_line") {
                b.appendDummyInput("SIDEROW").appendField("sensor").appendField(new Blockly.FieldDropdown(
                    [["either", "Side.MIDDLE"], ["left", "Side.LEFT"], ["right", "Side.RIGHT"]],
                    function (side) { b.pybUntil = side; return side; }), "UNTIL");
                if (b.pybUntil) b.setFieldValue(b.pybUntil, "UNTIL");
                numInput(b, "SPEED", 100, "mm/s", "at");
            } else if (m === "turn") {
                if (forever) numInput(b, "RATE", 100, "°/s", "at");
                else numInput(b, "ANGLE", 90, "°");
            } else if (m === "turn_to") {
                numInput(b, "ANGLE", 90, "°");
            } else if (m === "arc_deg" || m === "arc_mm") {
                numInput(b, "RADIUS", 100, "mm", "radius");
                if (forever) numInput(b, "SPEED", 200, "mm/s", "at");
                else if (m === "arc_deg") numInput(b, "ANGLE", 90, "°", "by");
                else numInput(b, "DIST", 250, "mm", "and");
            } else {
                if (forever) numInput(b, "SPEED", 200, "mm/s", "at");
                else numInput(b, "DIST", 250, "mm");
            }
            if (!forever) choiceInput(b, "THEN", "pyb_then", "Stop.HOLD", "then");
            b.setInputsInline(true);
            b.setTooltip((PYB_DRIVE_TIPS[m] || "") + (forever ? " forever: empieza y el programa sigue; se detiene con 'drive base stop', despues de un 'wait until' (sensor) o un 'wait' (tiempo)." : ""));
        },
        finish: function (b) {
            statement(b, "pyb_action");
        },
        code: function (b, m) {
            const d = dev(b), then = ", then=" + v(b, "THEN", "Stop.HOLD");
            const forever = b.pybRun === "forever" && m !== "turn_to" && m !== "until_line";
            if (m === "until_line") return "await " + d + ".until_line(" + v(b, "SPEED", "100") + ", side=" + (b.getFieldValue("UNTIL") || "Side.MIDDLE") + then + ")\n";
            if (m === "straight" || m === "straight_gyro" || m === "straight_nogyro") {
                const gyro = m === "straight" ? "" : d + ".use_gyro(" + (m === "straight_gyro" ? "True" : "False") + ")\n";
                if (forever) return gyro + d + ".drive(" + v(b, "SPEED", "200") + ", 0)\n";
                return gyro + "await " + d + ".straight(" + v(b, "DIST") + then + ")\n";
            }
            if (m === "line") {
                const side = b.getFieldValue("SIDE") || "Side.MIDDLE";
                if (forever) return d + ".start_line(" + side + ")\n";
                return "await " + d + ".follow(" + v(b, "DIST", "300") + ", side=" + side + then + ")\n";
            }
            if (m === "turn") return forever ? d + ".drive(0, " + v(b, "RATE", "100") + ")\n" : "await " + d + ".turn(" + v(b, "ANGLE") + then + ")\n";
            if (m === "turn_to") return "await " + d + ".turn(" + v(b, "ANGLE") + then + ", absolute=True)\n";
            if (forever) return d + ".drive_arc(" + v(b, "RADIUS", "100") + ", " + v(b, "SPEED", "200") + ")\n";
            if (m === "arc_deg") return "await " + d + ".arc(" + v(b, "RADIUS") + ", angle=" + v(b, "ANGLE") + then + ")\n";
            return "await " + d + ".arc(" + v(b, "RADIUS") + ", distance=" + v(b, "DIST") + then + ")\n";
        },
    });

    Blockly.Blocks["pyb_drive_start"] = {
        init: function () {
            addHead(this, "drivebase");
            deviceInput(this, "drivebase");
            numInput(this, "SPEED", 100, "mm/s", "start at");
            numInput(this, "RATE", 0, "°/s", "and");
            statement(this, "pyb_action");
        },
    };
    GEN["pyb_drive_start"] = function (b) {
        return dev(b) + ".drive(" + v(b, "SPEED") + ", " + v(b, "RATE") + ")\n";
    };

    // Seguir una linea con los dos sensores de luz (uno a cada lado de la linea)
    Blockly.Blocks["pyb_follow_line"] = {
        init: function () {
            addHead(this, "drivebase");
            deviceInput(this, "drivebase");
            deviceInput(this, "light", "LEFT").appendField("follow line, left");
            deviceInput(this, "light", "RIGHT").appendField("right");
            numInput(this, "DIST", 300, "mm", "for");
            numInput(this, "SPEED", 100, "mm/s", "at");
            numInput(this, "GAIN", 0.8, "", "gain");
            choiceInput(this, "THEN", "pyb_then", "Stop.HOLD", "then");
            statement(this, "pyb_action");
            this.setInputsInline(false);          // muchos datos: uno por fila, para que el bloque no sea larguisimo
            this.setTooltip("Va por una linea con un sensor de luz a cada lado de ella, hasta recorrer esa distancia. Si se mueve en zigzag, baja gain o la velocidad; si se sale en las curvas, sube gain.");
        },
    };
    GEN["pyb_follow_line"] = function (b) {
        return "await " + dev(b) + ".follow_line(" + dev(b, "LEFT") + ", " + dev(b, "RIGHT") + ", " + v(b, "DIST", "300") +
            ", speed=" + v(b, "SPEED", "100") + ", gain=" + v(b, "GAIN", "0.8") + ", then=" + v(b, "THEN", "Stop.HOLD") + ")\n";
    };

    Blockly.Blocks["pyb_drive_stop"] = {
        init: function () {
            addHead(this, "drivebase");
            deviceInput(this, "drivebase");
            choiceInput(this, "KIND", "pyb_stop_kind", "stop", "stop");
            statement(this, "pyb_action");
        },
    };
    GEN["pyb_drive_stop"] = function (b) {
        return dev(b) + "." + v(b, "KIND", "stop") + "()\n";
    };

    Blockly.Blocks["pyb_drive_use_gyro"] = {
        init: function () {
            addHead(this, "drivebase");
            deviceInput(this, "drivebase");
            this.appendDummyInput().appendField("use").appendField(new Blockly.FieldDropdown(
                [["gyro", "True"], ["no gyro", "False"]]), "GYRO");
            statement(this, "pyb_sensor");
        },
    };
    GEN["pyb_drive_use_gyro"] = function (b) {
        return dev(b) + ".use_gyro(" + b.getFieldValue("GYRO") + ")\n";
    };

    Blockly.Blocks["pyb_drive_reset"] = {
        init: function () {
            addHead(this, "drivebase");
            deviceInput(this, "drivebase");
            numInput(this, "DIST", 0, "mm", "reset distance");
            numInput(this, "ANGLE", 0, "°", "angle");
            statement(this, "pyb_sensor");
        },
    };
    GEN["pyb_drive_reset"] = function (b) {
        return dev(b) + ".reset(" + v(b, "DIST") + ", " + v(b, "ANGLE") + ")\n";
    };

    Blockly.Blocks["pyb_drive_measure"] = {
        init: function () {
            addHead(this, "drivebase", true);
            deviceInput(this, "drivebase");
            this.appendDummyInput().appendField("get").appendField(new Blockly.FieldDropdown(
                [["distance", "distance()"], ["angle", "angle()"], ["speed", "state()[1]"], ["turn rate", "state()[3]"],
                    ["done", "done()"], ["stalled", "stalled()"]]), "WHAT");
            value(this, "pyb_sensor");
        },
    };
    GEN["pyb_drive_measure"] = function (b) {
        return [dev(b) + "." + b.getFieldValue("WHAT"), ORDER_MEMBER];
    };

    modalBlock("pyb_drive_configure", {
        defaultMode: "straight_speed",
        modes: [["drive speed", "straight_speed"], ["drive acceleration", "straight_acceleration"],
            ["drive start + brake", "straight_accel_decel"],
            ["turn speed", "turn_rate"], ["turn acceleration", "turn_acceleration"],
            ["turn start + brake", "turn_accel_decel"]],
        head: function (b) {
            addHead(b, "drivebase");
            deviceInput(b, "drivebase");
            return b.appendDummyInput("MODEROW").appendField("configure");
        },
        shape: function (b, m) {
            if (m === "straight_accel_decel" || m === "turn_accel_decel") {
                const unit = m === "turn_accel_decel" ? "°/s²" : "mm/s²";
                numInput(b, "VALUE", 750, unit, "start");
                numInput(b, "DECEL", 750, unit, "brake");
                return;
            }
            const d = { straight_speed: [200, "mm/s"], straight_acceleration: [750, "mm/s²"], turn_rate: [150, "°/s"], turn_acceleration: [750, "°/s²"] }[m];
            numInput(b, "VALUE", d[0], d[1]);
        },
        finish: function (b) {
            statement(b, "pyb_action");
            b.setTooltip("Velocidad y aceleracion de la base. 'start + brake' pone por separado la aceleracion al arrancar y al frenar; las otras opciones de aceleracion ponen la misma para las dos. Vale para los movimientos siguientes.");
        },
        code: function (b, m) {
            if (m === "straight_accel_decel" || m === "turn_accel_decel") {
                const arg = m === "turn_accel_decel" ? "turn_acceleration" : "straight_acceleration";
                return dev(b) + ".settings(" + arg + "=(" + v(b, "VALUE", "750") + ", " + v(b, "DECEL", "750") + "))\n";
            }
            return dev(b) + ".settings(" + m + "=" + v(b, "VALUE") + ")\n";
        },
    });

    // -----------------------------------------------------------------------
    // Sensores y hub
    // -----------------------------------------------------------------------
    Blockly.Blocks["pyb_distance"] = {
        init: function () {
            addHead(this, "distance", true);
            deviceInput(this, "distance");
            this.appendDummyInput().appendField("distance");
            value(this, "pyb_sensor", "Number");
        },
    };
    GEN["pyb_distance"] = function (b) {
        return [dev(b) + ".distance()", ORDER_MEMBER];
    };

    Blockly.Blocks["pyb_reflection"] = {
        init: function () {
            addHead(this, "light", true);
            deviceInput(this, "light");
            this.appendDummyInput().appendField("reflected light");
            value(this, "pyb_sensor", "Number");
        },
    };
    GEN["pyb_reflection"] = function (b) {
        return [dev(b) + ".reflection()", ORDER_MEMBER];
    };

    // Sensor de color (como el de Pybricks: color(), reflection(), hsv()...)
    Blockly.Blocks["pyb_color_color"] = {
        init: function () {
            addHead(this, "color", true);
            deviceInput(this, "color");
            this.appendDummyInput().appendField("color");
            value(this, "pyb_sensor", "pyb_color");
            this.setTooltip("El color que ve: red, orange, yellow, green, cyan, blue, violet, magenta, white o black; none si no lo reconoce (por ejemplo un gris). Calibra el blanco y el negro en set up.");
        },
    };
    GEN["pyb_color_color"] = function (b) {
        return [dev(b) + ".color()", ORDER_MEMBER];
    };

    Blockly.Blocks["pyb_color_is"] = {
        init: function () {
            addHead(this, "color", true);
            deviceInput(this, "color");
            choiceInput(this, "COLOR", "pyb_color", "Color.RED", "sees");
            value(this, "pyb_sensor", "Boolean");
            this.setTooltip("Si, ahora mismo, el sensor ve ese color. Sirve en 'wait until' y en 'if'.");
        },
    };
    GEN["pyb_color_is"] = function (b) {
        return [dev(b) + ".color() == " + v(b, "COLOR", "Color.RED"), PY.ORDER_RELATIONAL];
    };

    Blockly.Blocks["pyb_color_reflection"] = {
        init: function () {
            addHead(this, "color", true);
            deviceInput(this, "color");
            this.appendDummyInput().appendField("reflected light");
            value(this, "pyb_sensor", "Number");
            this.setTooltip("Cuanta luz vuelve, de 0 (tu negro) a 100 (tu blanco), con la calibracion de set up.");
        },
    };
    GEN["pyb_color_reflection"] = function (b) {
        return [dev(b) + ".reflection()", ORDER_MEMBER];
    };

    Blockly.Blocks["pyb_color_hsv"] = {
        init: function () {
            addHead(this, "color", true);
            deviceInput(this, "color");
            this.appendDummyInput().appendField(new Blockly.FieldDropdown([
                ["hue (0-359)", "0"], ["saturation (0-100)", "1"], ["brightness (0-100)", "2"],
                ["red % (0-100)", "R0"], ["green % (0-100)", "R1"], ["blue % (0-100)", "R2"],
                ["all three: hue, saturation, brightness", "HSV"], ["all three: red, green, blue", "RGB"]]), "PART");
            value(this, "pyb_sensor", null);
            this.setTooltip("Tono, saturacion y brillo (hsv), o la cantidad de rojo, verde y azul (rgb), ya corregidos con la calibracion. 'all three' da los tres juntos, redondeados, por ejemplo para imprimirlos: (352, 62, 43).");
        },
    };
    GEN["pyb_color_hsv"] = function (b) {
        const part = b.getFieldValue("PART");
        if (part === "HSV" || part === "RGB") {
            return ["tuple(round(x) for x in " + dev(b) + "." + part.toLowerCase() + "())", ORDER_MEMBER];
        }
        const rgb = part.charAt(0) === "R";
        return [dev(b) + "." + (rgb ? "rgb" : "hsv") + "()[" + part.replace("R", "") + "]", ORDER_MEMBER];
    };

    Blockly.Blocks["pyb_hub_heading"] = {
        init: function () {
            addHead(this, "gyro", true);
            deviceInput(this, "hub");
            this.appendDummyInput().appendField("get heading");
            value(this, "pyb_sensor", "Number");
        },
    };
    GEN["pyb_hub_heading"] = function () {
        return ["hub.imu.heading()", ORDER_MEMBER];
    };

    Blockly.Blocks["pyb_hub_reset_heading"] = {
        init: function () {
            addHead(this, "gyro");
            deviceInput(this, "hub");
            numInput(this, "ANGLE", 0, "°", "reset heading to");
            statement(this, "pyb_sensor");
        },
    };
    GEN["pyb_hub_reset_heading"] = function (b) {
        return "hub.imu.reset_heading(" + v(b, "ANGLE") + ")\n";
    };

    Blockly.Blocks["pyb_hub_button"] = {
        init: function () {
            addHead(this, "button", true);
            deviceInput(this, "hub");
            choiceInput(this, "BUTTON", "pyb_button", "Button.CENTER");
            this.appendDummyInput().appendField("is pressed");
            value(this, "pyb_sensor", "Boolean");
        },
    };
    GEN["pyb_hub_button"] = function (b) {
        return [v(b, "BUTTON", "Button.CENTER") + " in hub.buttons.pressed()", PY.ORDER_RELATIONAL];
    };

    // Modo de ejecucion (va en set up). Por defecto, sin este bloque, el boton del XRP empieza,
    // detiene y vuelve a ejecutar el programa (run_with_button).
    Blockly.Blocks["pyb_setup_runmode"] = {
        init: function () {
            addHead(this, "button");
            this.getInput("HEAD").appendField("run program")
                .appendField(new Blockly.FieldDropdown([
                    ["start / stop / repeat with the button", "button"],
                    ["once, when RUN is pressed", "once"],
                ]), "MODE");
            this.setPreviousStatement(true, "pyb_setup");
            this.setNextStatement(true, "pyb_setup");
            this.setInputsInline(true);
            this.setStyle("pyb_hub");
            keepInSetup(this);
            this.setTooltip("Con el boton (por defecto): pulsa el boton del XRP para empezar, otra vez para detener y otra vez para repetir. 'once': el programa corre una vez al pulsar RUN y el boton solo lo detiene.");
        },
    };
    GEN["pyb_setup_runmode"] = function () {
        return "";
    };

    Blockly.Blocks["pyb_hub_wait_button"] = {
        init: function () {
            addHead(this, "button");
            deviceInput(this, "hub");
            this.appendDummyInput().appendField("wait for button press");
            statement(this, "pyb_control");
            this.setTooltip("Espera a que se pulse y se suelte el boton del XRP, por ejemplo para empezar. Mientras espera, el boton no detiene el programa.");
        },
    };
    GEN["pyb_hub_wait_button"] = function () {
        return "await hub.buttons.wait_for_press()\n";
    };

    Blockly.Blocks["pyb_hub_stop_button"] = {
        init: function () {
            addHead(this, "stop");
            deviceInput(this, "hub");
            choiceInput(this, "BUTTON", "pyb_stop_button", "Button.CENTER", "stop button is");
            statement(this, "pyb_hub");
        },
    };
    GEN["pyb_hub_stop_button"] = function (b) {
        return "hub.system.set_stop_button(" + v(b, "BUTTON", "Button.CENTER") + ")\n";
    };

    Blockly.Blocks["pyb_hub_beep"] = {
        init: function () {
            addHead(this, "speaker");
            deviceInput(this, "hub");
            numInput(this, "FREQ", 500, "Hz", "beep at");
            numInput(this, "TIME", 100, "ms", "for");
            statement(this, "pyb_action");
        },
    };
    GEN["pyb_hub_beep"] = function (b) {
        return "await hub.speaker.beep(" + v(b, "FREQ") + ", " + v(b, "TIME") + ")\n";
    };

    Blockly.Blocks["pyb_hub_light"] = {
        init: function () {
            addHead(this, "lamp");
            deviceInput(this, "hub");
            choiceInput(this, "COLOR", "pyb_color", "Color.GREEN", "light on");
            statement(this, "pyb_action");
        },
    };
    GEN["pyb_hub_light"] = function (b) {
        return "hub.light.on(" + v(b, "COLOR", "Color.GREEN") + ")\n";
    };

    Blockly.Blocks["pyb_watch_time"] = {
        init: function () {
            addHead(this, "watch", true);
            deviceInput(this, "watch");
            this.appendDummyInput().appendField("time");
            value(this, "pyb_sensor", "Number");
        },
    };
    GEN["pyb_watch_time"] = function (b) {
        return [dev(b) + ".time()", ORDER_MEMBER];
    };

    Blockly.Blocks["pyb_watch_do"] = {
        init: function () {
            addHead(this, "watch");
            deviceInput(this, "watch");
            this.appendDummyInput().appendField(new Blockly.FieldDropdown(
                [["reset", "reset"], ["pause", "pause"], ["resume", "resume"]]), "DO");
            statement(this, "pyb_sensor");
        },
    };
    GEN["pyb_watch_do"] = function (b) {
        return dev(b) + "." + b.getFieldValue("DO") + "()\n";
    };

    // -----------------------------------------------------------------------
    // Esperar, multitask, tareas, imprimir
    // -----------------------------------------------------------------------
    Blockly.Blocks["pyb_wait"] = {
        init: function () {
            addHead(this, "wait");
            numInput(this, "TIME", 1000, "ms", "wait");
            statement(this, "pyb_control");
        },
    };
    GEN["pyb_wait"] = function (b) {
        return "await wait(" + v(b, "TIME") + ")\n";
    };

    Blockly.Blocks["pyb_wait_until"] = {
        init: function () {
            addHead(this, "wait");
            this.appendValueInput("COND").setCheck("Boolean").appendField("wait until");
            statement(this, "pyb_control");
        },
    };
    GEN["pyb_wait_until"] = function (b) {
        const c = PY.valueToCode(b, "COND", ORDER_NONE) || "False";
        return "while not (" + c + "):\n" + PY.INDENT + "await wait(10)\n";
    };

    Blockly.Blocks["pyb_wait_forever"] = {
        init: function () {
            addHead(this, "wait");
            this.getInput("HEAD").appendField("wait forever");
            this.setPreviousStatement(true, null);
            this.setStyle("pyb_control");
        },
    };
    GEN["pyb_wait_forever"] = function () {
        return "while True:\n" + PY.INDENT + "await wait(1000)\n";
    };

    Blockly.Blocks["pyb_forever"] = {
        init: function () {
            this.appendDummyInput().appendField("forever");
            this.appendStatementInput("DO");
            this.setPreviousStatement(true, null);
            this.setStyle("pyb_control");
        },
    };
    GEN["pyb_forever"] = function (b) {
        let body = PY.statementToCode(b, "DO");
        body = PY.addLoopTrap(body, b) || PY.INDENT + "pass\n";
        return "while True:\n" + body;
    };

    // multitask con 2 a 6 ramas; los botones + y - agregan o quitan ramas
    const PLUS = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"><circle cx="9" cy="9" r="8" fill="#fff" fill-opacity=".25"/><path d="M9 5v8M5 9h8" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>');
    const MINUS = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"><circle cx="9" cy="9" r="8" fill="#fff" fill-opacity=".25"/><path d="M5 9h8" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>');

    Blockly.Blocks["pyb_multitask"] = {
        init: function () {
            this.pybCount = 2;
            addHead(this, "multitask");
            this.getInput("HEAD").appendField("multitask until")
                .appendField(new Blockly.FieldDropdown([["all", "False"], ["one", "True"]]), "RACE")
                .appendField("done");
            this.updateShape_();
            this.setPreviousStatement(true, null);
            this.setNextStatement(true, null);
            this.setStyle("pyb_program");
            this.setTooltip("Hace varias cosas a la vez. 'all': espera a que terminen todas. 'one': termina con la primera y detiene las demas.");
        },
        saveExtraState: function () {
            return { count: this.pybCount };
        },
        loadExtraState: function (s) {
            this.pybCount = (s && s.count) || 2;
            this.updateShape_();
        },
        mutationToDom: function () {
            const m = Blockly.utils.xml.createElement("mutation");
            m.setAttribute("count", this.pybCount);
            return m;
        },
        domToMutation: function (xml) {
            this.loadExtraState({ count: parseInt(xml.getAttribute("count"), 10) });
        },
        updateShape_: function () {
            if (this.getInput("BUTTONS")) this.removeInput("BUTTONS");
            let i = 0;
            while (this.getInput("TASK" + i)) i++;
            while (i > this.pybCount) {
                i--;
                this.removeInput("TASK" + i);
            }
            while (i < this.pybCount) {
                this.appendStatementInput("TASK" + i);
                i++;
            }
            const self = this;
            const row = this.appendDummyInput("BUTTONS");
            if (this.pybCount > 2) row.appendField(new Blockly.FieldImage(MINUS, 18, 18, "-", function () {
                self.pybCount--;
                self.updateShape_();
            }));
            if (this.pybCount < 6) row.appendField(new Blockly.FieldImage(PLUS, 18, 18, "+", function () {
                self.pybCount++;
                self.updateShape_();
            }));
        },
    };

    let taskCounter = 0;

    function globalsLine(block) {
        const vars = Blockly.Variables.allUsedVarModels(block.workspace).map(m => PY.nameDB_.getName(m.getId(), "VARIABLE"));
        return vars.length ? PY.INDENT + "global " + vars.join(", ") + "\n" : "";
    }

    GEN["pyb_multitask"] = function (b) {
        const names = [];
        let defs = "";
        for (let i = 0; i < b.pybCount; i++) {
            const body = PY.statementToCode(b, "TASK" + i) || PY.INDENT + "pass\n";
            const name = "_task_" + (++taskCounter);
            names.push(name + "()");
            defs += "async def " + name + "():\n" + globalsLine(b) + body;
        }
        return defs + "await multitask(" + names.join(", ") + ", race=" + b.getFieldValue("RACE") + ")\n";
    };

    // colores a elegir para una tarea; "" = el amarillo de siempre (sigue al tema)
    const TASK_COLOURS = [["yellow", ""], ["orange", "#EF7D2D"], ["red", "#D9463E"], ["pink", "#D6568F"],
        ["purple", "#8B5CC7"], ["blue", "#3B6FD4"], ["teal", "#118C94"], ["green", "#3E9B4F"], ["brown", "#96694C"], ["grey", "#6B7683"]];

    function swatch(hex) {
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22">' +
            '<circle cx="11" cy="11" r="9" fill="' + (hex || "#FFBF00") + '" stroke="#fff" stroke-width="2.5"/></svg>');
    }

    function paintTask(block, hex) {
        if (hex) block.setColour(hex);
        else block.setStyle("pyb_program");
    }

    Blockly.Blocks["pyb_task"] = {
        init: function () {
            const icons = PYB_TASK_ICONS.map(function (name) {
                const ic = pybIcon(name);
                return [{ src: ic.src, width: ic.w, height: ic.h, alt: "icon " + name }, name];
            });
            this.appendDummyInput("HEAD")
                .appendField(new Blockly.FieldDropdown(icons), "ICON")
                .appendField(new Blockly.FieldImage(PYB_SEPARATOR, 3, 30, "|"))
                .appendField(new Blockly.FieldTextInput("my task"), "NAME")
                .appendField(new Blockly.FieldDropdown(TASK_COLOURS.map(function (c) {
                    return [{ src: swatch(c[1]), width: 22, height: 22, alt: "color " + c[0] }, c[1] || "default"];
                }), function (value) {
                    paintTask(this.getSourceBlock(), value === "default" ? "" : value);
                    return value;
                }), "COLOR");
            this.appendStatementInput("DO");
            this.setStyle("pyb_program");
            this.setTooltip("Una tarea propia. Se usa con el bloque 'call' o dentro de multitask. Elige un icono y un color para distinguirla.");
        },
        // al cambiar el nombre de la tarea, sus "call" cambian con ella
        onchange: function (e) {
            if (!e || e.type !== Blockly.Events.BLOCK_CHANGE || e.blockId !== this.id || e.name !== "NAME") return;
            if (this.isInFlyout || taskNames(this.workspace).includes(e.oldValue)) return;   // otra tarea aun se llama asi
            for (const b of this.workspace.getAllBlocks(false)) {
                if (b.type === "pyb_call" && b.getFieldValue("NAME") === e.oldValue) b.setFieldValue(e.newValue, "NAME");
            }
        },
    };
    GEN["pyb_task"] = function () {
        return "";      // se genera aparte, antes de main
    };

    function taskNames(ws) {
        if (!ws) return [];
        const w = ws.isFlyout && ws.targetWorkspace ? ws.targetWorkspace : ws;
        return w.getAllBlocks(false).filter(b => b.type === "pyb_task").map(b => b.getFieldValue("NAME"));
    }

    class PybTaskField extends Blockly.FieldDropdown {
        constructor() {
            super(function () {
                const blk = this.getSourceBlock && this.getSourceBlock();
                const names = taskNames(blk ? blk.workspace : null);
                const cur = this.getValue ? this.getValue() : null;
                if (cur && !names.includes(cur)) names.push(cur);
                if (!names.length) names.push("my task");
                return names.map(n => [n, n]);
            });
        }
        doClassValidation_(v) {
            return v;
        }
        getOptions() {
            return super.getOptions(false);     // siempre al dia (nombres que cambian)
        }
    }

    Blockly.Blocks["pyb_call"] = {
        init: function () {
            this.pybIconName = "call";
            this.appendDummyInput("HEAD")
                .appendField(new Blockly.FieldImage(pybIcon("call").src, 28, 30, "*"), "PICTURE")
                .appendField(new Blockly.FieldImage(PYB_SEPARATOR, 3, 30, "|"))
                .appendField("call");
            const names = new PybTaskField();
            // al elegir otra tarea, el color y el icono cambian en el momento
            names.setValidator(function (name) {
                const block = this.getSourceBlock();
                if (block && !block.isInFlyout) block.pybSync(name);
                return name;
            });
            this.getInput("HEAD").appendField(names, "NAME");
            statement(this, "pyb_program");     // mismo color que la tarea
            this.pybColour = "";
        },
        // muestra el icono y el color de la tarea que llama
        onchange: function () {
            if (!this.isInFlyout) this.pybSync(this.getFieldValue("NAME"));
        },
        pybSync: function (name) {
            const task = this.workspace.getAllBlocks(false).find(b => b.type === "pyb_task" && b.getFieldValue("NAME") === name);
            const icon = task ? task.getFieldValue("ICON") : "call";
            const chosen = task ? task.getFieldValue("COLOR") : "default";
            const colour = chosen === "default" ? "" : chosen;
            if (colour !== this.pybColour) {
                this.pybColour = colour;
                Blockly.Events.disable();
                try { paintTask(this, colour); } finally { Blockly.Events.enable(); }
            }
            if (icon === this.pybIconName) return;
            this.pybIconName = icon;
            Blockly.Events.disable();        // es solo dibujo: no entra en deshacer ni guardado
            try { this.getField("PICTURE").setValue(pybIcon(icon).src); } finally { Blockly.Events.enable(); }
        },
    };
    GEN["pyb_call"] = function (b) {
        return "await " + pyName(b.getFieldValue("NAME")) + "()\n";
    };

    Blockly.Blocks["pyb_stop_program"] = {
        init: function () {
            addHead(this, "stop");
            this.getInput("HEAD").appendField("stop program");
            this.setPreviousStatement(true, null);
            this.setStyle("pyb_hub");
        },
    };
    GEN["pyb_stop_program"] = function () {
        return "raise SystemExit\n";
    };

    // print con varios elementos (como en Pybricks): las flechas del final agregan o quitan textos y se escribe
    // print(a, b, c). Sin estado guardado (programas viejos) es un solo texto.
    const PYB_ARROW = (d) => "data:image/svg+xml;utf8," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="24" viewBox="0 0 14 24"><path d="' + d +
        '" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    const PYB_ARROW_MORE = PYB_ARROW("M3 4l8 8-8 8"), PYB_ARROW_LESS = PYB_ARROW("M11 4l-8 8 8 8");

    Blockly.Blocks["pyb_print"] = {
        init: function () {
            this.pybItems = 1;
            addHead(this, "print");
            const input = this.appendValueInput("TEXT").appendField("print");
            input.connection.setShadowState({ type: "text", fields: { TEXT: "Hello, Pybricks!" } });
            statement(this, "pyb_action");
            this.setTooltip("Escribe en el Shell. Con las flechas del final agregas o quitas textos y valores: se escriben separados por un espacio.");
            this.updateArrows_();
        },
        updateArrows_: function () {
            if (this.getInput("ARROWS")) this.removeInput("ARROWS");
            const row = this.appendDummyInput("ARROWS");
            const self = this;
            if (this.pybItems > 1) {
                row.appendField(new Blockly.FieldImage(PYB_ARROW_LESS, 14, 24, "-", function () { self.setItems_(self.pybItems - 1); }), "LESS");
            }
            row.appendField(new Blockly.FieldImage(PYB_ARROW_MORE, 14, 24, "+", function () { self.setItems_(self.pybItems + 1); }), "MORE");
        },
        setItems_: function (n) {
            n = Math.max(1, Math.min(8, n));
            Blockly.Events.setGroup(true);
            while (this.pybItems < n) {
                const name = "TEXT" + this.pybItems;
                const input = this.appendValueInput(name);
                input.connection.setShadowState({ type: "text", fields: { TEXT: "abc" } });
                this.pybItems++;
            }
            while (this.pybItems > n) {
                this.pybItems--;
                this.removeInput("TEXT" + this.pybItems);
            }
            this.updateArrows_();
            Blockly.Events.setGroup(false);
        },
        saveExtraState: function () {
            return this.pybItems > 1 ? { items: this.pybItems } : null;
        },
        loadExtraState: function (state) {
            this.setItems_(state && state.items ? state.items : 1);
        },
    };
    GEN["pyb_print"] = function (b) {
        const parts = [];
        for (let i = 0; i < b.pybItems; i++) parts.push(PY.valueToCode(b, i ? "TEXT" + i : "TEXT", ORDER_NONE) || "''");
        return "print(" + parts.join(", ") + ")\n";
    };

    Blockly.Blocks["pyb_comment"] = {
        init: function () {
            addHead(this, "comment");
            this.getInput("HEAD").appendField(new Blockly.FieldTextInput("Describe your program."), "TEXT");
            this.setPreviousStatement(true, null);
            this.setNextStatement(true, null);
            this.setStyle("pyb_comment");
        },
    };
    GEN["pyb_comment"] = function (b) {
        return "# " + String(b.getFieldValue("TEXT")).replace(/\n/g, " ") + "\n";
    };

    // -----------------------------------------------------------------------
    // Programa completo: set up -> tareas -> main -> run_task(main())
    // -----------------------------------------------------------------------
    function hasPybProgram(ws) {
        return ws.getTopBlocks(false).some(b => b.type === "pyb_program" || b.type === "pyb_setup");
    }

    const originalWorkspaceToCode = PY.workspaceToCode.bind(PY);
    PY.workspaceToCode = function (ws) {
        if (!ws || !hasPybProgram(ws)) return originalWorkspaceToCode(ws);
        const oldTrap = PY.INFINITE_LOOP_TRAP;
        PY.INFINITE_LOOP_TRAP = "await wait(0)\n";     // los bucles ceden el turno (multitask)
        taskCounter = 0;
        try {
            PY.init(ws);
            const top = ws.getTopBlocks(true);
            let runMode = "button";
            let setup = "hub = XRPHub()\n";
            let tasks = "";
            let main = "";
            let lineSetup = "";        // line_settings al final de set up: la base y los sensores ya existen
            for (const b of top) {
                if (b.type === "pyb_setup") {
                    // solo bloques de dispositivos: cualquier otro (por ejemplo un "await") romperia el programa
                    let dev = b.getNextBlock();
                    while (dev) {
                        if (dev.type === "pyb_setup_runmode") runMode = dev.getFieldValue("MODE");
                        if (dev.type === "pyb_setup_line") lineSetup += GEN[dev.type](dev);
                        else if (/^pyb_setup_/.test(dev.type)) setup += GEN[dev.type](dev);
                        dev = dev.getNextBlock();
                    }
                } else if (b.type === "pyb_task") {
                    const body = PY.statementToCode(b, "DO") || PY.INDENT + "pass\n";
                    tasks += "async def " + pyName(b.getFieldValue("NAME")) + "():\n" + globalsLine(b) + body + "\n\n";
                } else if (b.type === "pyb_program") {
                    let body = PY.blockToCode(b.getNextBlock()) || "";
                    if (Array.isArray(body)) body = body[0];
                    body = PY.prefixLines(body, PY.INDENT) || PY.INDENT + "pass\n";
                    main += "async def main():\n" + globalsLine(b) + body + "\n\n";
                }
            }
            setup += lineSetup;
            let code = "from pybricks_xrp import *\n\n# set up\n" + setup.replace(/\n+$/, "\n") + "\n\n" + tasks + main;
            if (main) code += runMode === "once" ? "run_task(main())\n" : "run_with_button(main, repeat=True)\n";
            code = PY.finish(code);
            code = code.replace(/^\s+\n/, "").replace(/\n\s+$/, "\n");
            return code;
        } finally {
            PY.INFINITE_LOOP_TRAP = oldTrap;
        }
    };

    // -----------------------------------------------------------------------
    // Paleta como la de Pybricks
    // -----------------------------------------------------------------------
    function blk(type, extra) {
        return Object.assign({ kind: "block", type: type }, extra || {});
    }

    function mode(type, m) {
        return blk(type, { extraState: { mode: m } });
    }

    const C = PYB_STYLES;
    const toolbox = {
        kind: "categoryToolbox",
        contents: [
            {
                kind: "category", name: "Set up", colour: C.pyb_program[0], contents: [
                    blk("pyb_setup", {
                        next: {
                                block: {
                                    type: "pyb_setup_motor", fields: { NAME: "left motor" },
                                    inputs: { PORT: { shadow: { type: "pyb_port", fields: { CHOICE: "Port.A" } } } },
                                    next: {
                                        block: {
                                            type: "pyb_setup_motor", fields: { NAME: "right motor" },
                                            inputs: { PORT: { shadow: { type: "pyb_port", fields: { CHOICE: "Port.B" } } } },
                                            next: {
                                                block: {
                                                    type: "pyb_setup_drivebase", fields: { NAME: "drive base" },
                                                    inputs: {
                                                        LEFT: { shadow: { type: "pyb_dev_motor", fields: { DEV: "left motor" } } },
                                                        RIGHT: { shadow: { type: "pyb_dev_motor", fields: { DEV: "right motor" } } },
                                                    },
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                    }),
                    blk("pyb_program"),
                    blk("pyb_setup_motor"),
                    blk("pyb_setup_encoder"),
                    blk("pyb_setup_servo"),
                    blk("pyb_setup_drivebase"),
                    blk("pyb_setup_drive_accel"),
                    blk("pyb_setup_distance"),
                    blk("pyb_setup_light"),
                    blk("pyb_setup_color"),
                    blk("pyb_setup_line"),
                    blk("pyb_setup_gyro_scale"),
                    blk("pyb_setup_watch"),
                    blk("pyb_setup_runmode"),
                ],
            },
            {
                kind: "category", name: "Drive base", colour: C.pyb_action[0], contents: [
                    mode("pyb_drive_move", "straight"),
                    mode("pyb_drive_move", "line"),
                    mode("pyb_drive_move", "until_line"),
                    mode("pyb_drive_move", "turn"),
                    mode("pyb_drive_move", "turn_to"),
                    mode("pyb_drive_move", "arc_deg"),
                    mode("pyb_drive_move", "arc_mm"),
                    blk("pyb_drive_start"),
                    blk("pyb_drive_stop"),
                    blk("pyb_drive_use_gyro"),
                    blk("pyb_drive_reset"),
                    blk("pyb_drive_measure"),
                    mode("pyb_drive_configure", "straight_speed"),
                    mode("pyb_drive_configure", "straight_accel_decel"),
                    mode("pyb_drive_configure", "turn_rate"),
                ],
            },
            {
                kind: "category", name: "Motors", colour: C.pyb_action[1], contents: [
                    mode("pyb_motor_run", "angle"),
                    mode("pyb_motor_run", "target"),
                    mode("pyb_motor_run", "forever"),
                    mode("pyb_motor_run", "time"),
                    mode("pyb_motor_run", "stalled"),
                    blk("pyb_motor_stop"),
                    blk("pyb_motor_dc"),
                    blk("pyb_motor_reset_angle"),
                    blk("pyb_motor_measure"),
                    mode("pyb_motor_configure", "speed"),
                ],
            },
            {
                kind: "category", name: "Servos", colour: C.pyb_action[1], contents: [
                    blk("pyb_setup_servo"),
                    mode("pyb_servo_run", "target"),
                    mode("pyb_servo_run", "angle"),
                    mode("pyb_servo_run", "forever"),
                    mode("pyb_servo_run", "time"),
                    blk("pyb_servo_stop"),
                    blk("pyb_servo_track"),
                    blk("pyb_servo_reset_angle"),
                    blk("pyb_servo_angle"),
                ],
            },
            {
                kind: "category", name: "Sensors", colour: C.pyb_sensor[0], contents: [
                    blk("pyb_distance"),
                    blk("pyb_reflection"),
                    blk("pyb_color_color"),
                    blk("pyb_color_is"),
                    blk("pyb_color_reflection"),
                    blk("pyb_color_hsv"),
                    blk("pyb_hub_heading"),
                    blk("pyb_hub_reset_heading"),
                    blk("pyb_hub_button"),
                    blk("pyb_watch_time"),
                    blk("pyb_watch_do"),
                ],
            },
            {
                kind: "category", name: "Hub", colour: C.pyb_hub[0], contents: [
                    blk("pyb_hub_light"),
                    blk("pyb_hub_beep"),
                    blk("pyb_hub_stop_button"),
                    blk("pyb_stop_program"),
                    blk("pyb_print"),
                    blk("pyb_comment"),
                ],
            },
            {
                kind: "category", name: "Wait", colour: C.pyb_control[0], contents: [
                    blk("pyb_wait"),
                    blk("pyb_wait_until"),
                    blk("pyb_hub_wait_button"),
                    blk("pyb_wait_forever"),
                ],
            },
            {
                kind: "category", name: "Multitask", colour: C.pyb_program[0], contents: [
                    blk("pyb_multitask"),
                    blk("pyb_task"),
                    blk("pyb_call"),
                ],
            },
            {
                kind: "category", name: "Loops", colour: C.pyb_control[0], contents: [
                    blk("controls_repeat_ext", { inputs: { TIMES: { shadow: { type: "math_number", fields: { NUM: 10 } } } } }),
                    blk("pyb_forever"),
                    blk("controls_whileUntil", { fields: { MODE: "UNTIL" } }),
                    blk("controls_whileUntil"),
                    blk("controls_for", {
                        inputs: {
                            FROM: { shadow: { type: "math_number", fields: { NUM: 1 } } },
                            TO: { shadow: { type: "math_number", fields: { NUM: 10 } } },
                            BY: { shadow: { type: "math_number", fields: { NUM: 1 } } },
                        },
                    }),
                    blk("controls_flow_statements"),
                ],
            },
            {
                kind: "category", name: "Logic", colour: C.pyb_logic[0], contents: [
                    blk("controls_if"),
                    blk("controls_if", { extraState: { hasElse: true } }),
                    blk("logic_compare"),
                    blk("logic_operation"),
                    blk("logic_negate"),
                    blk("logic_boolean"),
                ],
            },
            {
                kind: "category", name: "Math", colour: C.pyb_math[0], contents: [
                    blk("math_number"),
                    blk("math_arithmetic", {
                        inputs: {
                            A: { shadow: { type: "math_number", fields: { NUM: 1 } } },
                            B: { shadow: { type: "math_number", fields: { NUM: 1 } } },
                        },
                    }),
                    blk("math_single"),
                    blk("math_round"),
                    blk("math_random_int", {
                        inputs: {
                            FROM: { shadow: { type: "math_number", fields: { NUM: 1 } } },
                            TO: { shadow: { type: "math_number", fields: { NUM: 100 } } },
                        },
                    }),
                    blk("math_constrain", {
                        inputs: {
                            LOW: { shadow: { type: "math_number", fields: { NUM: 0 } } },
                            HIGH: { shadow: { type: "math_number", fields: { NUM: 100 } } },
                        },
                    }),
                    blk("text"),
                    blk("text_join"),
                ],
            },
            { kind: "category", name: "Lists", colour: C.pyb_list[0], contents: [
                blk("lists_create_with"), blk("lists_getIndex"), blk("lists_setIndex"), blk("lists_length")] },
            { kind: "category", name: "Variables", colour: C.pyb_function[0], custom: "VARIABLE" },
        ],
    };

    window.PYBRICKS_TOOLBOX = toolbox;
    // reemplaza la paleta del XRP
    window.baseToolbox = toolbox;
    window.blocklyToolbox = toolbox;
    try {
        baseToolbox = toolbox;          // eslint-disable-line no-global-assign
        blocklyToolbox = toolbox;       // eslint-disable-line no-global-assign
    } catch (e) { /* ignorar */ }

    window.pybPyName = pyName;
})();

// Fork (2026-12-14): antes "set up" encerraba los dispositivos (entrada DEVICES); ahora van apilados debajo.
// Los programas guardados con el formato antiguo se pasan al nuevo al abrirlos (mismo Python).
function pybMigrateSetupState(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { node.forEach(pybMigrateSetupState); return; }
    if (node.type === "pyb_setup" && node.inputs && node.inputs.DEVICES) {
        const dev = node.inputs.DEVICES.block;
        delete node.inputs.DEVICES;
        if (!Object.keys(node.inputs).length) delete node.inputs;
        if (dev) {
            if (node.next && node.next.block) {          // no deberia pasar: se pone al final de la pila
                let last = dev;
                while (last.next && last.next.block) last = last.next.block;
                last.next = node.next;
            }
            node.next = { block: dev };
        }
    }
    for (const k in node) pybMigrateSetupState(node[k]);
}
// Fork (2026-12-14): el bloque de seguir linea ya no lleva sensores, velocidad ni gain: van en "line follower"
// (set up). Los programas guardados (bloque "follow line" o drive en modo linea con sensores) se convierten:
// se quitan esas entradas del bloque y sus valores pasan a un "line follower" nuevo en set up.
// Fork (2026-12-18): el bloque "color sensor" llevaba white y black como 8 numeros sueltos (WR, WG, WB, WC, BR, BG, BB, BC);
// ahora son dos casillas "(r, g, b, c)". Un programa guardado con la forma antigua se convierte al cargarlo.
function pybMigrateColorState(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { node.forEach(pybMigrateColorState); return; }
    if (node.type === "pyb_setup_color" && node.inputs && ("WR" in node.inputs || "BR" in node.inputs)) {
        const num = k => {
            const i = node.inputs[k], n = i && (i.shadow || i.block);
            const x = n && n.fields && Number(n.fields.NUM);
            return isFinite(x) ? x : 0;
        };
        node.fields = node.fields || {};
        node.fields.WHITE = "(" + ["WR", "WG", "WB", "WC"].map(num).join(", ") + ")";
        node.fields.BLACK = "(" + ["BR", "BG", "BB", "BC"].map(num).join(", ") + ")";
        for (const k of ["WR", "WG", "WB", "WC", "BR", "BG", "BB", "BC"]) delete node.inputs[k];
    }
    for (const k in node) pybMigrateColorState(node[k]);
}

function pybMigrateLineState(state) {
    let found = null, hasSetting = false;
    const value = (input) => {
        const n = input && (input.block || input.shadow);
        return n && n.fields ? (n.fields.DEV !== undefined ? n.fields.DEV : n.fields.NUM) : undefined;
    };
    (function walk(node) {
        if (!node || typeof node !== "object") return;
        if (node.type === "pyb_setup_line") hasSetting = true;
        const old = node.type === "pyb_follow_line" ||
            (node.type === "pyb_drive_move" && node.extraState && node.extraState.mode === "line" && node.inputs && node.inputs.LEFT);
        if (old) {
            const i = node.inputs || (node.inputs = {});
            const got = { drive: value(i.DEV), left: value(i.LEFT), right: value(i.RIGHT), speed: value(i.SPEED), gain: value(i.GAIN) };
            found = found || got;
            delete i.LEFT; delete i.RIGHT; delete i.SPEED; delete i.GAIN;
            node.type = "pyb_drive_move";
            node.extraState = { mode: "line", run: "dist" };
        }
        for (const k in node) walk(node[k]);
    })(state);
    const tops = state && state.blocks && state.blocks.blocks;
    const setup = found && !hasSetting && tops && tops.find(b => b.type === "pyb_setup");
    if (!setup) return;
    let last = setup;
    const lights = [];
    let drive = null;
    while (last.next && last.next.block) {
        last = last.next.block;
        if (last.type === "pyb_setup_light") {
            const side = last.inputs && last.inputs.SIDE && (last.inputs.SIDE.block || last.inputs.SIDE.shadow);
            lights.push({ name: (last.fields && last.fields.NAME) || "light sensor", side: (side && side.fields && side.fields.CHOICE) || "Side.LEFT" });
        }
        if (last.type === "pyb_setup_drivebase") drive = (last.fields && last.fields.NAME) || "drive base";
    }
    // el sensor que decia el bloque, si existe; si no, el de ese lado
    const pick = (name, side) => (lights.find(l => l.name === name) || lights.find(l => l.side === side) || { name: name || "light sensor" }).name;
    const num = (val, def) => ({ shadow: { type: "pyb_num", fields: { NUM: typeof val === "number" ? val : def, UNIT: "" } } });
    const speed = num(found.speed, 100);
    speed.shadow.fields.UNIT = "mm/s";
    last.next = { block: { type: "pyb_setup_line", inputs: {
        DEV: { shadow: { type: "pyb_dev_drivebase", fields: { DEV: found.drive || drive || "drive base" } } },
        LEFT: { shadow: { type: "pyb_dev_light", fields: { DEV: pick(found.left, "Side.LEFT") } } },
        RIGHT: { shadow: { type: "pyb_dev_light", fields: { DEV: pick(found.right, "Side.RIGHT") } } },
        SPEED: speed, GAIN: num(found.gain, 0.8), DEADBAND: num(8, 8),
    } } };
}
(function () {
    const load = Blockly.serialization.workspaces.load;
    Blockly.serialization.workspaces.load = function (state, ws, opts) {
        try { pybMigrateSetupState(state); pybMigrateColorState(state); pybMigrateLineState(state); } catch (e) { /* si falla, se carga tal cual */ }
        return load.call(this, state, ws, opts);
    };
    const append = Blockly.serialization.blocks.append;
    Blockly.serialization.blocks.append = function (state, ws, opts) {
        try { pybMigrateSetupState(state); pybMigrateColorState(state); pybMigrateLineState(state); } catch (e) { /* idem */ }
        return append.call(this, state, ws, opts);
    };
})();
