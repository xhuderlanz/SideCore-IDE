// SideCore: interface language (Spanish | English).
// The Spanish text is the key: t("Texto en español") returns the English one when the language is "en".
// The language is shared with the documentation (same localStorage key), so one choice covers both.
(function () {
    const KEY = "docsLang";
    const EN = {
        // ---- header and side rail (index.html) ----
        "SideCore: bloques estilo Pybricks para el robot XRP": "SideCore: Pybricks-style blocks for the XRP robot",
        "Ver como": "View as",
        "Editar con bloques": "Edit with blocks",
        "Bloques": "Blocks",
        "Ver el Python que generan los bloques (solo lectura)": "See the Python the blocks generate (read-only)",
        "Subir librería Pybricks": "Upload Pybricks library",
        "Librería": "Library",
        "Tamaño del texto": "Text size",
        "Más pequeño": "Smaller",
        "Más grande": "Larger",
        "Restablecer": "Reset",
        "Toda la interfaz: menús, pestañas, código, consola y archivos. Los bloques: pellizca para hacer zoom.": "The whole interface: menus, tabs, code, console and files. Blocks: pinch to zoom.",
        "Subir el programa al XRP. Se inicia con el boton del robot.": "Upload the program to the XRP. It starts with the robot's button.",
        "Subir": "Upload",
        "Detener el programa": "Stop the program",
        "Detener": "Stop",
        "Barra lateral": "Sidebar",
        "Mostrar u ocultar los archivos del robot": "Show or hide the robot's files",
        "Archivos": "Files",
        "Programa nuevo (bloques o Python)": "New program (blocks or Python)",
        "Programa nuevo": "New program",
        "Subir archivos del computador al XRP": "Upload files from the computer to the XRP",
        "Subir archivos": "Upload files",
        "Mostrar u ocultar la consola": "Show or hide the console",
        "Consola": "Console",
        "Documentación de los bloques Pybricks": "Documentation of the Pybricks blocks",
        "Documentación": "Documentation",
        "Conectar el XRP": "Connect the XRP",
        "Enciende el robot y elige cómo conectarlo.": "Turn the robot on and choose how to connect it.",
        "Cable USB": "USB cable",
        "Recomendado. Más rápido para subir archivos.": "Recommended. Faster for uploading files.",
        "Sin cable. El robot tiene que tener pilas.": "No cable. The robot needs batteries.",
        "Cancelar": "Cancel",
        "Sube la libreria pybricks_xrp del editor a /lib en el XRP": "Uploads the editor's pybricks_xrp library to /lib on the XRP",
        "Borrar el Shell (": "Clear the Shell (",
        "Idioma: español. Clic para cambiar a inglés.": "Language: English. Click to switch to Spanish.",
        // ---- library button, play, messages (main.js, repl.js) ----
        "Librería": "Library",
        "Librería \u2713": "Library \u2713",
        "Falta librería \u2191": "Library missing \u2191",
        "Librería vieja \u2191": "Library old \u2191",
        "Librería pybricks_xrp al día (": "pybricks_xrp library up to date (",
        "). Clic para volver a subirla.": "). Click to upload it again.",
        "El robot no tiene pybricks_xrp. Clic para subir la versión ": "The robot does not have pybricks_xrp. Click to upload version ",
        " a /lib.": " to /lib.",
        ". Clic para subirla a /lib.": ". Click to upload it to /lib.",
        "Conecta el robot primero.": "Connect the robot first.",
        "Detener": "Stop",
        "Iniciar": "Start",
        " (como el boton del XRP)": " (like the XRP button)",
        "Para usar play desde la app, actualiza la librería del robot (botón Librería).": "To use play from the app, update the robot's library (Library button).",
        "\r\nReactivando ": "\r\nRe-arming ",
        " (pulsa el boton del XRP)": " (press the XRP button)",
        "\r\n[SideCore] El programa no respondio a Stop; se solto. Si el boton del XRP no responde, vuelve a conectar el cable.": "\r\n[SideCore] The program did not answer Stop; it was released. If the XRP button does not respond, reconnect the cable.",
        "Subiendo ": "Uploading ",
        " no espera el boton del XRP: <b>empieza en cuanto se sube</b> y el robot puede moverse.": " does not wait for the XRP button: <b>it starts as soon as it is uploaded</b> and the robot may move.",
        "<br><br>Pon el robot en un lugar seguro. &iquest;Subirlo y ejecutarlo ahora?": "<br><br>Put the robot in a safe place. Upload and run it now?",
        "Este programa": "This program",
        "automático (el del sistema)": "automatic (the system's)",
        "claro": "light",
        "oscuro": "dark",
        "Tema: ": "Theme: ",
        ". Clic para cambiarlo.": ". Click to change it.",
        "Tema: automático": "Theme: automatic",
        "Pilas ": "Batteries ",
        "Sin pilas": "No batteries",
        " (sin calibrar)": " (not calibrated)",
        ". Clic para cambiar.": ". Click to change.",
        "Los motores no tienen energía: enciende el interruptor o cambia las pilas (lectura ": "The motors have no power: turn the switch on or change the batteries (reading ",
        "4 pilas AA alcalinas": "4 AA alkaline batteries",
        "4 pilas AA recargables (NiMH)": "4 AA rechargeable batteries (NiMH)",
        "2 baterías 18650 (Li-ion)": "2 x 18650 batteries (Li-ion)",
        "Pilas del robot": "Robot batteries",
        "Tipo": "Type",
        "Opcional: mide las pilas con un multímetro y escribe los voltios del paquete completo.": "Optional: measure the batteries with a multimeter and type the volts of the whole pack.",
        "por ejemplo 5.92": "for example 5.92",
        "Guardar": "Save",
        "Listo: pulsa el botón": "Ready: press the button",
        "Corriendo": "Running",
        "El robot no tiene la librería <b>pybricks_xrp</b>. Los programas de bloques la necesitan.<br>": "The robot does not have the <b>pybricks_xrp</b> library. Block programs need it.<br>",
        "La librería <b>pybricks_xrp</b> del robot es vieja.<br>Robot: <b>": "The robot's <b>pybricks_xrp</b> library is old.<br>Robot: <b>",
        "sin número de versión": "no version number",
        "</b> &nbsp; Editor: <b>": "</b> &nbsp; Editor: <b>",
        "¿Subir la del editor ahora a <code>/lib</code>? (unos segundos)": "Upload the editor's one to <code>/lib</code> now? (a few seconds)",
        "El robot está ocupado. Detén el programa y vuelve a intentarlo.": "The robot is busy. Stop the program and try again.",
        "Subiendo pybricks_xrp ": "Uploading pybricks_xrp ",
        "No se pudo subir: el robot estaba ocupado. Vuelve a intentarlo.": "Could not upload: the robot was busy. Try again.",
        // ---- Python panel (pybricks_look.js) ----
        "Código generado por los bloques · solo lectura": "Code generated by the blocks · read-only",
        "Copiar": "Copy",
        "Copiado": "Copied",
        "Seleccionado": "Selected",
        "Crear copia en Python": "Create Python copy",
        "Crea un archivo .py aparte que sí se puede editar. Los bloques no cambian.": "Creates a separate .py file that can be edited. The blocks do not change.",
        "Cerrar": "Close",
        "Ver codigo Python": "See Python code",
        "# No se pudo generar el codigo:\n# ": "# Could not generate the code:\n# ",
        "# Arrastra bloques para ver el codigo": "# Drag blocks to see the code",
        // ---- block tooltips (pybricks_blocks.js) ----
        "Aqui empieza el programa.": "The program starts here.",
        "Configura el robot: motores, base y sensores, apilados debajo. Aqui solo van bloques de dispositivos; los movimientos van debajo de program.": "Sets up the robot: motors, base and sensors, stacked below. Only device blocks go here; movements go under program.",
        "black y white: lo que lee ESE sensor sobre tu negro y sobre tu blanco (sale de examples/calibrar_sensor_linea.py). Asi 0 es tu linea y 100 tu suelo. Con 0 y 100 no se corrige nada.": "black and white: what THAT sensor reads on your black and on your white (it comes from examples/calibrar_sensor_linea.py). That way 0 is your line and 100 your floor. With 0 and 100 nothing is corrected.",
        "Sensor de color TCS34725 por Qwiic. white y black: lo que lee ESE sensor, en el formato (r, g, b, c), sobre tu blanco y tu negro, con el sensor ya en su sitio y a la distancia a la que vas a medir (examples/probar_color.py los mide). Todo en 0 = sin calibrar. gain 4x, 16x o 60x y mas integration dan mas luz para objetos lejos (2-3 cm: prueba 16x); la calibracion solo vale con la misma ganancia, tiempo y distancia.": "TCS34725 color sensor over Qwiic. white and black: what THAT sensor reads, in the (r, g, b, c) format, on your white and your black, with the sensor already in place and at the distance you will measure (examples/probar_color.py measures them). All 0 = not calibrated. gain 4x, 16x or 60x and more integration give more light for far objects (2-3 cm: try 16x); the calibration only holds with the same gain, time and distance.",
        "Para motores con otro encoder (por ejemplo TT de Yahboom: unas 2535 cuentas por vuelta). 'counts down (reversed)': el encoder cuenta hacia abajo con potencia positiva. Ponlo despues del bloque del motor.": "For motors with another encoder (for example Yahboom TT: about 2535 counts per revolution). 'counts down (reversed)': the encoder counts down with positive power. Put it after the motor block.",
        "Aceleracion al arrancar y al frenar, hacia adelante y hacia atras. El robot usa sola la que toca segun el sentido. Ponlo despues del bloque de la base.": "Acceleration when starting and braking, forward and backward. The robot uses the right one by itself according to the direction. Put it after the base block.",
        "Corrige el giroscopio. 1 = sin corregir. Si el robot se queda corto al girar, pon un poco menos de 1 (por ejemplo 0.9955); si se pasa, un poco mas.": "Corrects the gyroscope. 1 = no correction. If the robot falls short when turning, set a bit less than 1 (for example 0.9955); if it overshoots, a bit more.",
        "Configura el seguidor de linea una sola vez. left y right: TUS sensores, mirando el robot desde atras. gain: cuanto gira segun lo que ven los sensores (zigzag: bajalo; se sale en las curvas: subelo). deadband: un sensor que ve menos negro que esto cuenta como blanco.": "Sets up the line follower once. left and right: YOUR sensors, looking at the robot from behind. gain: how much it turns according to what the sensors see (zigzag: lower it; leaves the line on curves: raise it). deadband: a sensor that sees less black than this counts as white.",
        "Mueve el servo a esa velocidad (con 0 °/s salta de golpe). towards: hasta ese angulo. by: tantos grados desde donde esta (negativo: al otro lado). forever: sigue moviendose y el programa continua, hasta el limite o hasta hold/coast. for: durante ese tiempo. then hold/brake: se queda haciendo fuerza; coast: lo suelta al llegar. Angulos de 0 a 200 °; muchos servos giran solo hasta 180.": "Moves the servo at that speed (with 0 °/s it jumps at once). towards: to that angle. by: that many degrees from where it is (negative: the other way). forever: keeps moving and the program goes on, until the limit or until hold/coast. for: for that time. then hold/brake: it stays pushing; coast: it releases it on arrival. Angles from 0 to 200 °; many servos only turn up to 180.",
        "Para el servo. hold / brake: se queda quieto haciendo fuerza en ese angulo. coast: lo suelta (deja de hacer fuerza).": "Stops the servo. hold / brake: it stays still pushing at that angle. coast: releases it (stops pushing).",
        "Salta a ese angulo al instante y el programa sigue sin esperar. Para seguir un valor que cambia dentro de un bucle.": "Jumps to that angle instantly and the program goes on without waiting. To follow a value that changes inside a loop.",
        "Le dice al programa en que angulo esta el servo, sin moverlo. Asi el primer movimiento es suave en vez de un salto.": "Tells the program at which angle the servo is, without moving it. That way the first movement is smooth instead of a jump.",
        "angle: el ultimo angulo enviado (el servo no puede medir su posicion). speed: grados/s con que se mueve ahora. done: si ya termino de moverse.": "angle: the last angle sent (the servo cannot measure its position). speed: degrees/s it is moving at now. done: whether it has finished moving.",
        "Avanza esa distancia (negativa: marcha atras). Usa el gyro si esta encendido con 'use gyro'.": "Drives that distance (negative: backwards). It uses the gyro if it is on with 'use gyro'.",
        "Enciende el gyro y avanza esa distancia corrigiendo el rumbo con el giroscopio. El gyro queda encendido para los movimientos siguientes.": "Turns the gyro on and drives that distance correcting the heading with the gyroscope. The gyro stays on for the following movements.",
        "Apaga el gyro y avanza esa distancia solo con los encoders de las ruedas. El gyro queda apagado para los movimientos siguientes.": "Turns the gyro off and drives that distance with the wheel encoders only. The gyro stays off for the following movements.",
        "Avanza recto hasta que un sensor ve la linea y se detiene. Usa los sensores de 'line follower' (en set up). speed negativa: hacia atras.": "Drives straight until a sensor sees the line and stops. It uses the 'line follower' sensors (in set up). Negative speed: backwards.",
        "Sigue la linea con los valores de 'line follower' (en set up). on both sides: un sensor a cada lado de la linea. by left / right edge: por ese borde, con el sensor de ese lado.": "Follows the line with the 'line follower' values (in set up). on both sides: a sensor on each side of the line. by left / right edge: by that edge, with the sensor on that side.",
        " forever: empieza y el programa sigue; se detiene con 'drive base stop', despues de un 'wait until' (sensor) o un 'wait' (tiempo).": " forever: it starts and the program goes on; it is stopped with 'drive base stop', after a 'wait until' (sensor) or a 'wait' (time).",
        "Va por una linea con un sensor de luz a cada lado de ella, hasta recorrer esa distancia. Si se mueve en zigzag, baja gain o la velocidad; si se sale en las curvas, sube gain.": "Follows a line with a light sensor on each side of it, until that distance is covered. If it zigzags, lower gain or the speed; if it leaves the line on curves, raise gain.",
        "Velocidad y aceleracion de la base. 'start + brake' pone por separado la aceleracion al arrancar y al frenar; las otras opciones de aceleracion ponen la misma para las dos. Vale para los movimientos siguientes.": "Speed and acceleration of the base. 'start + brake' sets the acceleration for starting and braking separately; the other acceleration options set the same for both. It applies to the following movements.",
        "El color que ve: red, orange, yellow, green, cyan, blue, violet, magenta, white o black; none si no lo reconoce (por ejemplo un gris). Calibra el blanco y el negro en set up.": "The color it sees: red, orange, yellow, green, cyan, blue, violet, magenta, white or black; none if it does not recognize it (for example a gray). Calibrate white and black in set up.",
        "Si, ahora mismo, el sensor ve ese color. Sirve en 'wait until' y en 'if'.": "Whether, right now, the sensor sees that color. Useful in 'wait until' and in 'if'.",
        "Cuanta luz vuelve, de 0 (tu negro) a 100 (tu blanco), con la calibracion de set up.": "How much light comes back, from 0 (your black) to 100 (your white), with the set up calibration.",
        "Tono, saturacion y brillo (hsv), o la cantidad de rojo, verde y azul (rgb), ya corregidos con la calibracion. 'all three' da los tres juntos, redondeados, por ejemplo para imprimirlos: (352, 62, 43).": "Hue, saturation and brightness (hsv), or the amount of red, green and blue (rgb), already corrected with the calibration. 'all three' gives all three together, rounded, for example to print them: (352, 62, 43).",
        "Con el boton (por defecto): pulsa el boton del XRP para empezar, otra vez para detener y otra vez para repetir. 'once': el programa corre una vez al pulsar RUN y el boton solo lo detiene.": "With the button (default): press the XRP button to start, again to stop and again to repeat. 'once': the program runs once when you press RUN and the button only stops it.",
        "Espera a que se pulse y se suelte el boton del XRP, por ejemplo para empezar. Mientras espera, el boton no detiene el programa.": "Waits for the XRP button to be pressed and released, for example to start. While it waits, the button does not stop the program.",
        "Hace varias cosas a la vez. 'all': espera a que terminen todas. 'one': termina con la primera y detiene las demas.": "Does several things at once. 'all': waits for all to finish. 'one': ends with the first one and stops the others.",
        "Una tarea propia. Se usa con el bloque 'call' o dentro de multitask. Elige un icono y un color para distinguirla.": "A task of your own. It is used with the 'call' block or inside multitask. Choose an icon and a color to tell it apart.",
        "Escribe en el Shell. Con las flechas del final agregas o quitas textos y valores: se escriben separados por un espacio.": "Writes to the Shell. With the arrows at the end you add or remove texts and values: they are written separated by a space.",
    };
    // These are used both as text and as attribute: keep the table keyed by exact Spanish text.
    function lang() { return localStorage.getItem(KEY) === "en" ? "en" : "es"; }
    function t(es) { return lang() === "en" && EN[es] !== undefined ? EN[es] : es; }
    window.pybLang = lang;
    window.tr = t;

    // ---- static HTML: translate attributes and leaf text, remembering the Spanish original ----
    const ATTRS = ["title", "aria-label", "placeholder"];
    function applyStatic(root) {
        const en = lang() === "en";
        (root || document).querySelectorAll("*").forEach(el => {
            if (el.closest("script,style,#IDLangBTN")) return;
            ATTRS.forEach(a => {
                if (!el.hasAttribute(a)) return;
                const k = "es" + a.replace(/-/g, "");
                const cur = el.getAttribute(a);
                if (el.dataset[k] === undefined) el.dataset[k] = cur;
                const es = el.dataset[k];
                if (EN[es] === undefined || (cur !== es && cur !== EN[es])) return;     // not in the table, or changed by the code
                el.setAttribute(a, en ? EN[es] : es);
            });
            if (el.children.length === 0 && el.textContent.trim()) {
                const cur = el.textContent.trim();
                if (el.dataset.estext === undefined) el.dataset.estext = cur;
                const es = el.dataset.estext;
                if (EN[es] === undefined || (cur !== es && cur !== EN[es])) return;
                el.textContent = en ? EN[es] : es;
            }
        });
    }
    window.pybApplyStatic = applyStatic;

    // ---- Blockly tooltips are translated when they are shown ----
    function patchBlockly() {
        if (!window.Blockly || !Blockly.Block || Blockly.Block.prototype.__i18n) return;
        const set = Blockly.Block.prototype.setTooltip;
        Blockly.Block.prototype.setTooltip = function (tip) {
            if (typeof tip === "string") { const es = tip; tip = () => t(es); }
            return set.call(this, tip);
        };
        Blockly.Block.prototype.__i18n = true;
    }
    window.pybPatchBlockly = patchBlockly;
    patchBlockly();

    function setLang(next) {
        localStorage.setItem(KEY, next);
        document.documentElement.lang = next;
        applyStatic();
        const b = document.getElementById("IDLangBTN");
        if (b) {
            b.textContent = next.toUpperCase();
            b.title = next === "en" ? EN["Idioma: español. Clic para cambiar a inglés."] : "Idioma: español. Clic para cambiar a inglés.";
        }
        document.dispatchEvent(new CustomEvent("pyblangchange", { detail: next }));
    }
    window.pybSetLang = setLang;

    document.addEventListener("DOMContentLoaded", () => {
        const b = document.getElementById("IDLangBTN");
        if (b) b.onclick = () => setLang(lang() === "en" ? "es" : "en");
        setLang(lang());
    });
})();
