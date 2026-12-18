# Bitácora del proyecto

Cuaderno de progreso y desarrollo de **SideCore** (fork de XRPCode con bloques estilo Pybricks, de Sidewit). Aquí se anota **qué se hizo, qué se midió y qué falta**. El detalle técnico de cada cambio está en [CHANGELOG-FORK.md](CHANGELOG-FORK.md); la explicación para usuarios, en [docs/pages/](docs/pages).

**Cómo usar este archivo:** al terminar algo, pásalo de la lista de pendientes a la bitácora con su fecha. Las medidas van con el número y con cómo se midió.

---

## Estado actual (2026-12-11)

- **Qué es:** un editor de bloques estilo Pybricks para el XRP, una librería de Python (`pybricks_xrp`) con los mismos nombres que Pybricks, y documentación en español. Pensado para equipos de WRO RoboMission Elementary que ya conocen Pybricks.
- **Dónde está:** `/Users/prueba/Documents/ai stuff/xrp/XRPCode`
- **Lo que funciona en el robot real:** la ruta de prueba de 90 movimientos seguidos termina a menos de 4 mm del inicio, y a unos 5 mm con el programa del usuario.
- **Sensor de línea:** el robot ya sigue una línea de cinta negra con `follow_line`, a 330 mm/s, pasando por el centro. Falta aclarar un exceso de distancia (ver Pendientes).
- **Lo que no se ha hecho en el robot real:** la calibración completa con `calibrar_robot.py`, el servo, y la lectura de la batería.
- **En git:** todo lo de los días 9 a 11 de diciembre está **sin subir**. El usuario sube él mismo los cambios; los mensajes de commit se escriben sin línea de coautor.

### El robot de las medidas

| Dato | Valor |
|---|---|
| Placa | XRP con RP2350, 8 MB de memoria. Nombre Bluetooth: XRP-bc2ec |
| Motores | TT de Yahboom con encoder |
| Ruedas | LEGO, 61 a 62 mm de diámetro, 20 mm de ancho, 170 mm entre centros |
| Baterías | 2 × 18650 |
| Peso | Rueda loca (100 mm) y batería (35 mm) **delante** del eje de las ruedas motrices |
| Superficie | Lona tipo WRO |

### Valores calibrados de ese robot

| Valor | Cifra |
|---|---|
| Cuentas del encoder por vuelta | **2535**, encoder invertido |
| Diámetro de la rueda | 61,4 mm |
| Separación efectiva entre ruedas | 159 mm |
| Factor del giroscopio | 0,9955 |
| Velocidad máxima de los motores | 2400 en los dos |
| Velocidad de rectas / giros | 2000 mm/s / 200 °/s |
| Aceleración de rectas | **800 para arrancar y frenar, en los dos sentidos** |
| Aceleración de giros | arrancar 1000, frenar 400 |

---

## Lo que se ha hecho

### Antes del 9 de diciembre (ya subido a git)
- Bloques estilo Pybricks, con su aspecto, su paleta y su generador de Python.
- Librería `pybricks_xrp.py`: `Motor`, `DriveBase`, `multitask`, `run_task`, `StopWatch`, `XRPHub`.
- Simulador del XRP y pruebas en el ordenador.
- Documentación en español, con los bloques dibujados en vivo.
- Modo con botón: pulsar para empezar, para detener y para repetir.
- Motores TT de Yahboom, giroscopio por FIFO, ajuste final de los giros, conexión automática por USB.
- Corrección del rumbo con el giroscopio en las rectas, y limpieza de memoria en los `wait`.

### 9 a 11 de diciembre: de "se mueve" a "llega a donde debe"

**1. Encoder y ruedas**
- Las cuentas de la ficha (2340) estaban mal; las reales son **2535**. Se midió con una marca en la rueda y 10 vueltas: con 2340 daba 9,24 vueltas.
- Con las cuentas bien, la rueda es de 61,4 mm, que coincide con la regla. Antes había que poner 56,7 mm para compensar.

**2. Giros**
- La separación efectiva entre ruedas es **159 mm**, no los 170 de la regla.
- El giroscopio tenía un error de escala: factor **0,9955**. Nuevo bloque `gyro scale` en `set up` y `hub.imu.set_scale()`.
- 24 giros de 90° terminan a menos de 1°.

**3. Aceleración de arranque y de frenada por separado**
- `settings(straight_acceleration=(arrancar, frenar))`, como en Pybricks, y `reverse_acceleration` para ir hacia atrás.
- Bloques `drive start + brake`, `turn start + brake` y el de `set up` con los cuatro valores. El robot elige solo los que tocan según el sentido, para que los niños no tengan que hacerlo.

**4. Tirones en pleno movimiento**
- Causa: la limpieza automática de memoria congelaba el control 0,19 s cada ~19 s, a veces en medio de una recta.
- Arreglo: la librería limpia la memoria **entre movimientos, con el robot quieto**. De 4 congelamientos en 10 repeticiones a ninguno.

**5. Pausas entre movimientos**
- Después de cada recta se esperaban de 0,12 a 0,20 s a que las ruedas quedaran exactas.
- Arreglo: con las ruedas a menos de 5° del final, el programa sigue (`CHAIN_TOL`). Los giros sí esperan. Espera media: 35 ms.

**6. Resbalones al frenar**
- Los encoders no ven que el robot resbale. Se midió desde fuera, con regla y con el sensor de distancia.
- Frenar a 1750 yendo hacia atrás resbalaba ~4,5 mm por movimiento (9,2 mm por repetición en la prueba de dos tramos). Con 800: 0,2 mm.
- Trampa: la prueba de ida y vuelta de 250 mm salía bien con valores malos porque los errores se tapaban. Se prueba con la ida en un tramo y la vuelta en dos.

**7. Ruedas sucias**
- Limpiar las ruedas bajó el corrimiento de lado de **15 a 20 mm a menos de 4 mm**, con los mismos valores.

**8. Sensor de distancia**
- Fallo de XRPLib: tras ~9 minutos sin usarse, el sensor repetía una medida vieja. La librería ahora lo detecta y mide de nuevo.

**Resultado:** la ruta de referencia (9 movimientos × 10 repeticiones, sin pausas) pasó de **117 mm atrás y 11 a un lado** a **menos de 4 mm en los dos ejes**.

### Calibración
- Programa [calibrar_robot.py](pybricks_xrp/examples/calibrar_robot.py): calibra desde cero cualquier robot con esta placa, por etapas (encoder, rectas, giros, cuadrados). Pregunta los datos en el Shell y al final imprime el programa con los valores.
- Probado en simulación con tres robots de medidas conocidas ([test_calibrar.py](pybricks_xrp/simulacion/test_calibrar.py)); encontró los valores correctos en los tres.
- En el robot real solo se revisó que las preguntas funcionan. Al usarlo, el usuario encontró que la etapa 1 no dejaba claro que había que **contar las vueltas** y el motor giraba muy rápido. Se corrigió: instrucción destacada, pitidos, giro lento y sin valor por defecto.
- Se aclaró la pregunta del espacio libre.

### Sensor de línea (11 de diciembre)
- **Librería:** `LightSensor(side, black=, white=)` corrige cada sensor con lo que lee sobre tu negro y tu blanco (0 = tu línea, 100 = tu suelo), con `raw()` y `calibrate()`. Solo `Side.LEFT` y `Side.RIGHT`: la placa no tiene sensor central. Método `DriveBase.follow_line(left, right, distance, speed, gain, then, deadband)`.
- **Bloques:** `light sensor` con `black` y `white`; bloque nuevo `follow line` en Base de tracción (una entrada por fila: esta versión de Blockly no tiene fila final).
- **Programas:** [calibrar_sensor_linea.py](pybricks_xrp/examples/calibrar_sensor_linea.py) (mide blanco y negro con el robot quieto, y **pide tapar el sensor de tu izquierda para saber qué `Side` es cuál**), [prueba_linea.py](pybricks_xrp/examples/prueba_linea.py) (seguir una línea en Python antes de usar el bloque) y [seguir_linea_distancia.py](pybricks_xrp/examples/seguir_linea_distancia.py).
- **Valores del robot del usuario:** su sensor izquierdo es `Side.RIGHT` y el derecho `Side.LEFT` (XRPLib los llama al revés en este montaje). Última calibración: izquierdo negro 13, blanco 25; derecho negro 11, blanco 28. Contraste bajo (12 y 17 puntos): el blanco de la lona devuelve poca luz. Línea de 20 mm y sensores a 23 mm entre sí.
- **Ajustes que salieron de probar:**
  - `deadband=8`: un sensor con casi nada de negro cuenta como blanco puro, para que una diferencia mínima entre sensores no tuerza el robot.
  - Con tramos encadenados (`Stop.NONE`) el robot ya no calcula un frenado que no hace: se quedaba corto en cada tramo.
  - `FOLLOW_LAG = 0.04 s`: las ruedas van detrás de su referencia; `follow_line` empieza a frenar antes. El valor salió del simulador, no se midió en el robot.
  - `prueba_linea.py` calcula cuánto falta con la distancia real, para que los milímetros no se acumulen entre tramos.
- **Probado en el robot:** `drive()` (117 mm y 60,1° en 2 s con `drive(60, 0)` y `drive(60, 30)`); seguir la línea a 60 y 120 mm/s; la recta normal `straight(400)` a 330 mm/s da 395 a 400 mm con regla.

### Documentación
- Página nueva [precision.md](docs/pages/precision.md): los 8 problemas, cómo se midió cada uno y cómo se arregló.
- [calibrar.md](docs/pages/calibrar.md) empieza ahora con la calibración guiada. [drivebase.md](docs/pages/drivebase.md), [setup.md](docs/pages/setup.md), [hardware.md](docs/pages/hardware.md), [inicio.md](docs/pages/inicio.md) e [instalar.md](docs/pages/instalar.md) se actualizaron. [sensors.md](docs/pages/sensors.md), [setup.md](docs/pages/setup.md), [drivebase.md](docs/pages/drivebase.md), [api.md](docs/pages/api.md) y [hardware.md](docs/pages/hardware.md) explican el sensor de línea y `follow line`.

---

## Lo que se aprendió

- **Un número mal en un lado se "arregla" en el otro.** Si hay que poner un diámetro muy distinto del que se mide con la regla, sospechar de las cuentas del encoder.
- **Los encoders no ven los resbalones.** Para medirlos hace falta algo de fuera: regla o sensor de distancia (error de ~5 mm).
- **Las pruebas simétricas engañan.** Ida y vuelta iguales esconden los errores que se compensan.
- **Más suave no siempre es mejor.** Frenar a 500 corregía el lado pero dejaba el robot 16 mm atrás. Lo mejor fue 800 en todo, y además tiene el pico de velocidad a la mitad del recorrido.
- **Limpiar las ruedas es la mejora más barata** y cambia más que cualquier ajuste.
- **La memoria de 8 MB se llena en ~19 s.** Hay que decidir cuándo se limpia, porque limpiar cuesta unos 0,1 s y no depende de cuánta basura haya.
- **Una pausa de 0,15 s entre movimientos no es del control:** era esperar el ajuste final.
- **Los programas de prueba también deben llevar la configuración de los motores del robot** (`set_encoder(2535, True)`, límite de velocidad). Sin eso, el control corrige al revés y el robot sale disparado: pasó el 11 de diciembre, a 8 metros en 2 segundos.
- **Con dos sensores y la línea entre ellos, en el espacio del medio no hay información** (los dos leen blanco). Con 23 mm entre sensores y una línea de 20 mm solo quedan 1,5 mm de holgura por lado.
- **Una diferencia pequeña entre dos sensores mal calibrados tuerce al robot.** Por eso `deadband`.
- **No suponer qué sensor es el de la izquierda:** que el programa se lo pregunte al usuario (tapando uno) y lo deduzca.
- **La base puede decir 403 mm y la regla 430:** los encoders no ven todo. Siempre contrastar con regla, midiendo desde el mismo punto del robot.
- **XRPLib tiene fallos propios** (sensor de distancia, lectura de batería). No dar por buena una lectura sin comprobarla.

---

## Pendientes (To-do)

### En curso
- [ ] **Probar `calibrar_robot.py` completo en el robot real.** Poner 2340 como dato de fábrica y ver si encuentra cerca de 2535, 61,4 mm, 159 mm y 0,9955.
  - [ ] Etapa 1: comprobar que ahora se entiende lo de contar las vueltas.
  - [ ] Etapa 2: comprobar que la ida y vuelta de dos formas distintas da los mismos números que a mano.
  - [ ] Etapa 3: comprobar que alinear el robot a mano sin levantarlo es práctico.
  - [ ] Etapa 4: comprobar que los cuadrados cierran.
  - [ ] Anotar cuánto tarda en total (se estimaron 20 a 30 minutos).
- [ ] **Aclarar el exceso de distancia al seguir la línea a 330 mm/s.** La base dice 403 mm y la regla 430 a 440, mientras que `straight(400)` a la misma velocidad da 395 a 400 con regla. Siguiente prueba (pausada el 14 de diciembre para trabajar en la interfaz): correr `pybricks_xrp/examples/prueba_distancia_recta.py` (`drive(330, 0)` en recta, sin sensores, con el mismo cálculo de frenado; en el simulador da 401 mm) y anotar las dos líneas que imprime más lo medido con regla desde el frente del robot.
  - Si da ~400: el exceso viene de corregir con los sensores (zigzag, resbalón) o de cómo se mide.
  - Si da ~430: el robot resbala al frenar con `drive()`; ajustar aceleración o `FOLLOW_LAG`.
- [ ] **Renovar la interfaz del editor:** botón para subir la librería en un clic, sistema de archivos que se oculte fácil y una estética más cuidada que la de XRP. Primero tres mockups para elegir (14 de diciembre), sin tocar el código.
  - Decidido (14 dic): la sencillez de la propuesta C (tarjetas de programas plegables, botones grandes Ejecutar/Detener, aviso para poner al día la librería), robot y batería siempre visibles como en A, interruptor Bloques | Python como en B. Los bloques no cambian: estilo Pybricks de `pybricks_look.js`.
  - Los programas van en una barra vertical a la izquierda que se pliega a solo iconos; abajo de ella, "Archivos del robot" y "Ayuda".
  - Máximo espacio de trabajo: Ejecutar y Detener compactos en la barra superior (sin columna derecha); la barra de programas plegada por defecto; la librería vieja se avisa con un indicador pequeño arriba.
  - Zoom con gestos del trackpad: hoy no funciona porque `editor_wrapper.js` inyecta Blockly con `zoom: {wheel: false, pinch: false}`. Poner `wheel: true, pinch: true` (pellizco = zoom, dos dedos = desplazar).
  - La vista Python de un programa de bloques es de solo lectura, con un botón "Crear copia en Python" que hace un `.py` editable aparte.
  - Tema claro u oscuro según el sistema del usuario, con un botón para cambiarlo a mano (ya existe `lastTheme` en `editor_wrapper.js`).
  - Hecho (14 dic): `__version__` en `pybricks_xrp.py`, aviso al conectar, botón **Librería** junto a RUN y **File ▸ Subir librería Pybricks**.
  - Hecho (14 dic, primera versión): cabecera, barra lateral, tema, Bloques | Python, zoom. Ver Registro por día.
  - [ ] Probarla con el robot: indicador de pilas (enciende y apaga el interruptor: debe cambiar al reconectar), RUN/■, guardar la copia en Python en el robot.
  - [ ] Pendiente del mockup: tarjetas de programas en la barra lateral (hoy abre el panel de archivos de siempre); porcentaje de batería cuando se calibre el voltaje.
- [x] **Aviso de librería con el robot real por USB (14 dic):** avisó "Librería vieja" (robot sin número de versión, editor 2026.12.14), la subió con OK, el botón pasó a "Librería ✓" y al reconectar ya no avisó.
  - [ ] Falta probarlo conectando por Bluetooth.
- [ ] **Línea con el bloque `follow line`:** cuando `prueba_linea.py` quede bien, armar el programa con bloques con los mismos valores (lados, `black`/`white`, velocidad, `gain`). Falta añadir `deadband` al bloque.
- [ ] **Sensor de línea, ajustes en el robot:**
  - [ ] Subir la velocidad de 120 a 330 mm/s y ver si hace zigzag (bajar `gain` a 0,3) o se sale en curvas (subir a 0,8).
  - [ ] Mejorar el contraste: medir la altura de los sensores al suelo (ideal 5 a 10 mm). Hoy el blanco lee 25 a 29 y el negro 11 a 13.
  - [ ] Probar una curva y una línea perdida. Idea: guardar la última dirección en que se vio la línea y seguir hacia ese lado.
  - [ ] Idea: agregar un término derivativo (D) a `follow_line`; con solo P el robot tiende a oscilar al subir la velocidad.
- [ ] **Protección de los motores:** parar si las ruedas superan por mucho la velocidad pedida (el caso del encoder mal configurado).

### Próximos
- [ ] Pasar los parámetros que los niños no deberían tocar (velocidades máximas, velocidad de rectas y giros, aceleración de giros) al bloque de `set up`, para que en `program` solo pongan movimientos. Se ofreció y no se decidió.
- [ ] **Voltaje de la batería:** XRPLib 2.1.3 no tiene `get_battery_voltage()`, así que la compensación para 18650 no actúa. Hace falta un multímetro para validar una lectura.
- [ ] **Servo:** probarlo en un servo real. Hasta ahora solo en simulación y en el editor.
- [ ] Guardar en `examples/` la prueba de 10 repeticiones con el sensor de distancia contra la pared (la usada estos días está en una carpeta temporal).
- [ ] Guardar en el proyecto la herramienta que corre programas por Bluetooth desde el Mac (`xrp_ble.py` y su entorno con `bleak`), que ahora está en una carpeta temporal.
- [ ] `diagnostico_rectas.py` y `diagnostico_deslizamiento.py` todavía usan `EJE = 168`; poner 159.
- [ ] Probar el robot con otra batería y con otra superficie para ver cuánto cambian los valores.

### Ideas, sin decidir
- [ ] Curva en S (la aceleración sube y baja poco a poco), solo si 800 constante todavía se ve brusco. Costaría ~25 % más de tiempo.
- [ ] Hacer la calibración con bloques, no solo con el programa de Python.
- [ ] Un bloque para encadenar maniobras (`then continue`) sin que se pare entre recta y recta.
- [ ] Comparar el robot con los SPIKE gastados con las mismas pruebas de aceptación.

### Reglas del trabajo
- Responder en español.
- **No hacer commit ni push.** Solo sugerir el mensaje del commit, sin línea de coautor.
- Antes de lanzar una prueba que mueve el robot, explicar la ruta y el espacio que necesita.
- Antes de calibrar o medir: limpiar las ruedas.
- **Cada cambio a `pybricks_xrp.py` lleva `__version__` nuevo** (fecha `AAAA.MM.DD`, letra si hay dos el mismo día). `test_version.py` falla si se olvida.

---

## Cómo probar

Desde `pybricks_xrp/simulacion` (solo hace falta Python 3):

```bash
python3 test_pybricks_xrp.py      # librería, motores, base, giroscopio
python3 test_programa_bloques.py  # el Python que generan los bloques
python3 test_ejemplos_docs.py     # los ejemplos de la documentación
python3 test_calibrar.py          # la calibración completa, con robots de medidas conocidas
python3 test_version.py           # que la librería cambió de __version__ si cambió el archivo
```

Todas deben terminar en `ALL OK`.

Para ver la documentación: `python3 -m http.server 8080 --bind 127.0.0.1` dentro de `XRPCode`, y abrir <http://127.0.0.1:8080/docs/index.html>.

---

## Registro por día

### 2026-12-14
- Servidor local del editor arrancado (`python3 -m http.server 8080 --bind 127.0.0.1`).
- Preparada `prueba_distancia_recta.py`; la prueba en el robot queda pendiente.
- Se empieza a planear el rediseño de la interfaz con tres mockups; se eligió una mezcla (ver Pendientes).
- **Interfaz renovada (primera versión):** barra superior compacta, barra lateral (archivos con Cmd/Ctrl+B, nuevo, subir, consola, documentación), tema automático/claro/oscuro, interruptor Bloques | Python con vista de solo lectura y **Crear copia en Python**, zoom con pellizco. Indicador de pilas: solo "Pilas ✓ / Sin pilas" (lectura de `BOARD_VIN_MEASURE`, el mismo umbral que XRPLib); el voltaje necesita calibrarse con multímetro. Probado en el navegador sin robot.
- **Interfaz, segunda pasada (coherencia):** marca "XRP Pybricks" en vez del sticker, pestañas de 32 px, editor de Python con el fondo de la interfaz (temas tomorrow / tomorrow_night), consola con la misma letra que el editor, bordes, menús, ventanas y barras de desplazamiento del mismo estilo. Botón **Aa**: un solo tamaño de texto (10 a 26 px) para código, consola, archivos y vista Python; también Cmd/Ctrl +/− con el cursor en el código.
- **Ventana "Conectar el XRP" rehecha** (index.html `#connect-modal`, `repl.js` `showConnectOptions`): estilo nuevo, en español, con botón Cancelar. Falta probarla conectando el robot de verdad (USB y Bluetooth).
- **Seguidor raro en el robot (resuelto, confirmado por el usuario):** `line follower` tenía `left = line_right`, `right = line_left`; los bloques light sensor ya ponen line_left en `Side.RIGHT` (su sensor está montado al revés), así que era un doble cruce. Correcto: `left = line_left`, `right = line_right`.
- **Porcentaje de pilas:** el indicador muestra `Pilas ≈NN %`; clic para elegir tipo (AA alcalinas por defecto, NiMH, 2×18650) y calibrar con multímetro (quita el ≈). Se actualiza al conectar y al pulsar RUN. Factor 14 V/65536 sin verificar: falta comparar con un multímetro.
- **Sensor de color TCS34725 (en curso):** el usuario tiene el módulo de Adafruit (7 pines, 3–5 V, con LED blanco) y el MATRIX Color V3 (4 pines: GND, 5V, SCL, SDA). Según SparkFun: Qwiic 0 = I2C0 (GPIO4 datos, GPIO5 reloj); Qwiic 1 = I2C1 (GPIO38/39), compartido con el giroscopio. Los dos sensores usan la dirección `0x29`: uno en cada Qwiic. Creado `examples/escanear_i2c.py`. **Probado en el robot (17 dic):** el sensor del Qwiic 0 responde en `0x29` con identidad `0x4D` (no `0x44`); es válida, Adafruit acepta 0x44, 0x4D y 0x10. La librería de MATRIX solo acepta 0x44. Falta saber con qué módulo fue la prueba. Antes de conectar el MATRIX hay que medir con el multímetro a qué voltaje trabajan sus SDA/SCL. Pendiente: clase `ColorSensor`, bloques y calibración.
- **Clase `ColorSensor` (librería 2026.12.18a):** `ColorSensor(bus=0|1, gain, integration, white, black)` con `raw()`, `rgb()`, `reflection()`, `hsv()`, `color()`, `detectable_colors()`, `calibrate_white/black()`. Valores de fábrica = blanco medido a 1 cm. Acepta las identidades 0x44, 0x4D y 0x10. `Color.BLACK` nuevo. Probada con I2C simulado (`simulacion/test_color.py`) y en el robot (Qwiic 0): azul → AZUL. Librería subida al robot por USB (idéntica, verificada por hash). Falta: probar rojo, verde, amarillo y blanco/negro con la clase, ejemplo de calibración, bloques y documentación.
- **Sensor orientado hacia adelante (18 dic):** una ronda guiada con el LED midió lo mismo (c=8-9) para blanco, negro, rojo y azul: el sensor no veía los objetos (distancia o luz). Creado `examples/probar_color.py` (interactivo, con `input()`) para que el usuario lo corra desde el editor. Falta su resultado.
- **Nombre del proyecto (18 dic):** pasa a llamarse **SideCore** (repositorio de GitHub: `SideCore-IDE`; la carpeta local sigue llamándose `XRPCode`) (empresa: Sidewit; kit por decidir, candidato SideBot). Cambiado en título de la página, marca del editor, banner del Shell, READMEs, docs y changelog. NO cambia: la librería `pybricks_xrp`, el nombre del repositorio de GitHub (lo renombra el usuario) ni los avisos de licencia/créditos de XRPCode (GPL 3). Pendiente: comprobar disponibilidad del nombre (dominio, GitHub, marca) y revisar licencias para uso comercial.
- **Bloques del sensor de color (18 dic):** `pyb_setup_color` (bus Qwiic, ganancia, integración, blanco y negro r/g/b/c; todo 0 = sin calibrar), `pyb_color_color`, `pyb_color_is`, `pyb_color_reflection`, `pyb_color_hsv`; `black` en la lista de colores; docs en setup, sensors, api y hardware. Probados en el navegador (código generado y aspecto). Falta probar un programa de bloques en el robot real.
- **Stop colgado tras reset + conectar por cable + Subir (18 dic):** probado por USB que el robot SÍ responde a Ctrl+C con un programa `run_with_button` en el REPL raw (KeyboardInterrupt + EOT, el editor lo vería). El fallo está del lado del editor (la parada no termina). Mitigación: en `pybStopArmed` un temporizador de 12 s suelta el programa (Ctrl+C + modo normal), libera la app y cierra "Stopping XRP...". Causa raíz sin reproducir. Además `ver_color.py` ya no atrapa Ctrl+C. Hallazgo: `main.py` del robot ejecuta `/prueba.blocks` al arrancar.
- **Herramienta USB desde el Mac:** `pybricks_xrp/herramientas/xrp_usb.py` corre código en el robot por `/dev/cu.usbmodem*` (REPL raw, solo biblioteca estándar). El puerto lo puede usar un solo programa: hay que cerrar la pestaña del editor. Probada el 18 dic. Primera lectura del TCS3472x por I2C0 (ID 0x4D, 50 ms, ganancia 1x): C=6, R=3, G=2, B=1 apuntando a algo oscuro o lejano; falta probar con blanco y colores.
- **El código arrancaba solo al Subir (reportado por el usuario):** causa probable, un `.py` sin `run_with_button` en la pestaña activa (`prueba_linea.py`). Ahora la app pide confirmación antes. Probado en navegador; falta que el usuario confirme qué archivo era.
- **`Stopping XRP...` colgado al Subir por cable (reportado por el usuario):** el programa reactivado al conectar no cerraba la ventana al detenerlo. Ahora la cierra `pybStopArmed` en cable. Probado con robot simulado; falta en el robot. El firmware del robot es `v1.25.0-preview.beta06`: el aviso de MicroPython fue una mala lectura.
- **Cable: el botón no respondía tras conectar (reportado por el usuario):** la app interrumpe `main.py` al conectar. Ahora, por cable, lo vuelve a lanzar solo si el programa usa `run_with_button`. Probado con robot simulado; **falta en el robot**.
- **Aviso de MicroPython:** solo aparece con una 1.25.0 preliminar sin beta06; una versión definitiva o más nueva ya no ofrece "actualizar" (volvía atrás).
- **Color de las tareas:** `task` elige entre 10 colores; cada `call` toma color e icono de la tarea elegida. Probado en el navegador.
- **No reconectaba por cable tras usar Bluetooth (reportado por el usuario):** el Bluetooth seguía recordado (`BLE_DEVICE`) y la conexión por cable se abandonaba sin avisar. Ahora al pasar a cable se suelta (`dropBLE`); al desenchufar se limpian `RUN_BUSY`/`STOP`. Causa deducida del código; **falta confirmar en el robot**.
- **Bloque `until line`:** `drive until line` (sensor either/left/right, velocidad, then) → `until_line()`. Librería `2026.12.14e`. Probado en simulador; falta en el robot.
- **Fallo de play (reportado por el usuario):** subía la pestaña activa y, por Bluetooth, empezaba antes de terminar la reconexión (ventana `Stopping XRP...` colgada). Ahora play solo usa el programa subido y la app espera a que se cierre la ventana. Probado con robot simulado; **falta en el robot**.
- **Play sube si hubo cambios:** si el Python de la pestaña activa difiere del subido, play detiene, sube y arranca solo. Probado con robot simulado.
- **Play en la app y LED:** botón play/detener que manda `\x10` al programa (cuenta como el botón del XRP); el LED parpadea al recibir el programa, fijo = listo, apagado = corriendo. Librería `2026.12.14d`. Probado en simulador; **falta en el robot** (sobre todo la lectura del `\x10` por Bluetooth).
- **Botón Subir (antes RUN):** tras subir, la app queda libre (menús y archivos) y muestra Listo/Corriendo; Subir, guardar o borrar detienen solos el programa anterior (por Bluetooth reinicia el robot). Probado con robot simulado en el navegador; **falta probarlo en el robot**.
- **RUN y código viejo (resuelto, confirmado por el usuario):** RUN guarda siempre el `.blocks` que ejecuta e imprime qué archivo sube; con eso el robot espera el botón.
- **Botón del XRP:** los bloques generan `run_with_button(main, repeat=True)`: al terminar o dar error, el robot vuelve a esperar con el LED encendido. La barra muestra `Listo: pulsa el botón` / `Corriendo` (lee las líneas `[boton]`). Para editar hay que pulsar STOP. Falta probar en el robot, incluido encenderlo sin computadora.
- **Tareas:** `call` ahora es amarillo como `my task`; la tarea tiene selector de icono (16 dibujos propios, `PYB_TASK_ICONS`), el `call` muestra el de su tarea y sigue los cambios de nombre.
- **Seguir línea y mover sin parar:** `line follower` en set up (sensores, speed, gain, deadband → `line_settings`); el bloque drive en modo follow line solo pide por dónde (ambos lados / borde izq. / borde der.), distancia o forever, y then. Todos los modos (menos turn to) tienen `for` / `forever`. Librería `2026.12.14b`: `line_settings`, `follow`, `start_line`, `drive_arc`. Los bloques follow line antiguos se migran (valores a set up). Probado en simulador; **falta probarlo en el robot** (subir la librería nueva).
- **set up como cabecera** (igual que `program`): los dispositivos van apilados debajo, no encerrados. Colores normales. Su unión es de dos dientes cuadrados, como en Pybricks (`shapeFor` del renderizador para las conexiones `pyb_setup`). Los programas guardados con el formato antiguo (entrada `DEVICES`) se convierten al abrirlos (`pybMigrateSetupState`, envuelve `serialization.workspaces.load` y `blocks.append`).
- **Bloque drive: cambiar entre recta, recta con gyro, recta sin gyro y seguir línea** con el menú del bloque, conservando distancia, then y demás valores (`modalBlock.updateShape_` guarda los valores de las entradas con el mismo nombre). Los bloques `follow line` antiguos se convierten solos al abrir el archivo (`pybUpgradeOldBlocks`). Arreglado de paso: si una carga de bloques fallaba, los eventos de Blockly quedaban apagados y ya no se guardaba nada.
- **Textos grises en tema oscuro arreglados** (`pyb-ui.css`, cuarta pasada): menú de clic derecho de los bloques, campos de texto de los bloques, opciones deshabilitadas de los menús, botón Connect deshabilitado, barra Storage, ventanas de progreso (barra azul fina en vez de la verde) y de aviso (títulos, enlaces, OK/Cancel).
- **Paleta de bloques de tamaño fijo** (`js/pybricks_look.js`, `getFlyoutScale`): ya no sigue el zoom del área de trabajo; solo cambia con el botón **Aa** (14 px = tamaño normal).
- **Quitado el aviso "try out the next version of XRPCode"** (`js/main.js`, `needsV2Invite`): llevaba al editor oficial, sin los bloques Pybricks.
- **Interfaz, tercera pasada:** el botón **Aa** ahora agranda también la interfaz (menús, pestañas, cabecera, paleta de bloques), no solo el código. Iconos reconocibles en los menús File / View / Help, en RUN, detener, conectar, robot, pilas y librería (CSS `::before` con máscara, para que no se pierdan cuando el código cambia el texto del botón).
- **Versión de la librería:** `__version__ = "2026.12.14"` en `pybricks_xrp.py`. Al conectar, el editor lee la del robot (en `getVersionInfo`, `js/repl.js`) y, si falta o es vieja, ofrece subirla. Botón de estado junto a RUN y entrada en el menú File. Nueva prueba `test_version.py` con `version_lock.txt`. Probado con el robot por USB: funciona.

### 2026-12-11
- **Sensor de línea en bloques y en el robot:** ver la sección "Sensor de línea". Primero en simulación, luego en el robot real: el robot siguió la línea a 60 y 120 mm/s y pasó por el centro con los lados bien asignados.
- **Incidente:** el diagnóstico de `drive()` salió disparado hacia atrás (8 metros en 2 s) y se chocó. Causa: mis programas de prueba no configuraban los motores del usuario (encoder invertido, 2535 cuentas). `drive()` estaba bien. Ahora todos los programas de prueba llevan esa configuración.
- **Lados de los sensores:** XRPLib llama `RIGHT` al sensor que está a la izquierda del usuario en este robot. `calibrar_sensor_linea.py` lo detecta. También se bajó su límite de contraste: antes paraba con menos de 15 puntos de diferencia, ahora solo con menos de 8 y avisa con menos de 20.
- **Exceso de distancia a 330 mm/s:** el simulador reproducía el exceso (acumulación entre tramos y frenado tardío) y se corrigió; en el robot la base ya da 403 mm, pero la regla da 430 a 440. Sin resolver: ver Pendientes.
- **Calibración del robot:** etapa 1 más clara (contar vueltas, pitidos, giro lento) y pregunta del espacio libre explicada.
- Revisadas las preguntas del calibrador en el robot real, sin mover nada.
- Escrita esta bitácora.
- Pruebas en el robot pausadas hasta mañana.

### 2026-12-10
- Medido el encoder real (2535), la rueda (61,4), el eje (159) y el giroscopio (0,9955).
- Aceleraciones por separado y automáticas según el sentido.
- Encontrados y arreglados: congelamientos de memoria, pausas entre movimientos, resbalón al frenar hacia atrás, sensor de distancia con medida vieja.
- Descubierto que las ruedas sucias causaban el corrimiento de lado.
- Primer programa de calibración y página de documentación `precision.md`.

### 2026-12-09
- Primeras pruebas de ida y vuelta con regla y con el sensor de distancia.
- Aceleraciones asimétricas: de 83 mm a 5 mm de corrimiento.

### 2026-12-03
- Primera versión del fork: bloques, librería, simulador y documentación. Primera prueba en un XRP real: se mueve.
