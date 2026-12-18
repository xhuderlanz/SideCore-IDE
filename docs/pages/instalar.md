# Instalación

Para usar un robot XRP real hay que preparar tres cosas: **el firmware** del robot (a veces), **el editor** en tu computador y **la librería** en el robot. Los pasos de esta página son los mismos que están en el [README](https://github.com/xhuderlanz/XRPCode#use-it-with-a-real-xrp-step-by-step) del repositorio.

## Qué necesitas

- Un **XRP Controller** (RP2350; el firmware de la placa antigua RP2040 viene incluido, pero la librería no se ha probado en ella).
- Un cable USB **de datos** y las baterías del robot.
- **Google Chrome o Microsoft Edge**: el editor se conecta al robot con WebSerial. Brave también funcionó en las pruebas; Safari no lo tiene.
- **Python 3** en el computador, solo para servir el editor en local. (Sirve cualquier otro servidor web estático.)

## 1. Instalar MicroPython (solo si el robot tiene otro firmware)

Si el robot tenía otro firmware, por ejemplo el de **WPILib/FRC**, el editor **no lo ve**: **Connect via USB** solo lista placas que se identifican como el XRP con MicroPython. Instálalo a mano:

1. Conecta el robot por USB. Mantén pulsado **BOOTSEL**, pulsa y suelta **RESET**, y suelta **BOOTSEL**. Aparece una unidad llamada `RP2350` (o `RPI-RP2` en la placa antigua).
2. Arrastra a esa unidad el archivo del repositorio que corresponde:
   - `RP2350` → `micropython/firmware2350.uf2`
   - `RPI-RP2` → `micropython/firmware2040.uf2`
3. El robot se reinicia solo.

> **Cuidado**: al instalar el firmware se borra todo lo que había guardado en el robot, incluida la librería `pybricks_xrp.py`. Repite el paso 3 después.

## 2. Abrir el editor y conectar el robot

Desde la carpeta `SideCore-IDE` (el repositorio de SideCore):

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Abre <http://127.0.0.1:8080/index.html>. Esta documentación está en <http://127.0.0.1:8080/docs/index.html>.

> **Ojo**: abre siempre las páginas desde el servidor. Si abres `index.html` con doble clic, el navegador bloquea la conexión con el robot y no cargan los archivos.

Luego:

1. **Cierra todas las demás pestañas de XRPCode**, incluida la oficial `xrpcode.wpi.edu`. El puerto serie solo lo puede abrir una página a la vez; si otra pestaña lo tiene, sale *Connection FAILED*.
2. Pulsa **CONNECT XRP ▸ CONNECT VIA USB** y elige el robot en la ventana del navegador.

   Solo hace falta la primera vez. Después, el editor **se conecta solo** cuando enchufas el cable o cuando abres la página con el robot ya enchufado. El navegador recuerda el permiso por dirección: si un día abres el editor con otra (por ejemplo `localhost` en vez de `127.0.0.1`), tendrás que elegir el robot otra vez. Se conecta solo la pestaña que tienes a la vista; aun así, deja **una sola pestaña** del editor abierta.
3. Si el editor avisa de que **los archivos de XRPLib están desactualizados**, pulsa **OK** y espera a que la barra llegue a 100 % (un minuto, más o menos). No desconectes el cable.

### La pantalla del editor

- **Arriba a la izquierda:** los menús **File**, **View** y **Help**. Con un programa de bloques abierto aparece el interruptor **Bloques | Python**: **Python** muestra el código que generan los bloques, de solo lectura, y el botón **Crear copia en Python** hace un archivo `.py` aparte que sí se puede editar (los bloques no cambian).
- **Arriba a la derecha:** el robot conectado, **Pilas ✓** o **Sin pilas** (si llega energía a los motores), el estado de la librería, el botón del tema y **Subir** / **■** (detener).
- **El tema** empieza en automático (el claro u oscuro de tu sistema). El botón ◐ cambia entre automático, claro y oscuro, y el editor lo recuerda. Los bloques tienen los mismos colores en los dos.
- **La barra de la izquierda:** muestra u oculta los **archivos** del robot (también con **Cmd/Ctrl+B**), crea un programa nuevo, sube archivos al robot, muestra u oculta la **consola** y abre esta documentación.
- **Tamaño del texto:** el botón **Aa** agranda o achica toda la interfaz a la vez: menús, pestañas, botones, la paleta de bloques, el código de Python, la consola y los archivos (el código de 10 a 26 px). Los bloques del área de trabajo se agrandan con el zoom; la paleta de bloques para agregar mantiene siempre el mismo tamaño. Con el cursor en el código o la consola, **Cmd/Ctrl +** y **Cmd/Ctrl −** hacen lo mismo.
- **Zoom de los bloques:** pellizca con dos dedos en el trackpad (o **Ctrl + rueda** del ratón). Dos dedos sin pellizcar mueven el área de trabajo.

## 3. Subir la librería al robot

La librería es un solo archivo: [pybricks_xrp.py](../pybricks_xrp/pybricks_xrp.py). El editor la sube por ti:

- Al conectar el robot, el editor compara la versión de la librería del robot con la suya. Si falta o es más vieja, pregunta **¿Subir la del editor ahora?**: pulsa **OK**.
- Arriba a la derecha, junto a **Subir**, un botón muestra el estado: **Librería ✓** (al día), **Librería vieja ↑** o **Falta librería ↑**. Un clic la sube a `/lib`.
- También está en el menú **File ▸ Subir librería Pybricks**.

La versión es la fecha del último cambio de la librería (por ejemplo `2026.12.14`) y está en la línea `__version__` al principio del archivo.

Para subirla a mano, como cualquier otro archivo:

1. Menú **File ▸ Upload to XRP**.
2. Elige `pybricks_xrp.py`. (En el selector de archivos de macOS, **Cmd+Shift+G** permite pegar la ruta.)
3. Cuando el editor pregunte la carpeta de destino, elige **`/lib`**. Debe decir `FINAL PATH: /lib/pybricks_xrp.py`.

> **Cuidado**: no la pongas dentro de `/lib/XRPLib`. XRPCode borra y reescribe esa carpeta cuando actualiza XRPLib, y se llevaría tu archivo.

## 4. Comprobar que funciona

En el panel **Shell** (abajo) escribe:

```python
import asyncio
import pybricks_xrp
```

Si no aparece ningún error, la librería y `asyncio` están listos. `ImportError: no module named 'pybricks_xrp'` significa que el archivo no está en `/lib`.

## 5. Ejecutar un programa

1. **File ▸ New File ▸ Blockly**. Verás la paleta de Pybricks a la izquierda. Arma `set up` + `program` ([Tu primer programa](#/primer-programa)).
2. **Enciende el robot**: baterías puestas y el interruptor de energía **encendido**. Solo con USB la placa funciona pero **los motores no**; el editor te avisa.
3. Pon el robot en el suelo con espacio libre por delante.
4. **File ▸ Save to XRP** (o **Cmd/Ctrl+S**) y pulsa **Subir**. Para detenerlo, pulsa el botón del robot o **STOP** en el editor.

> **Los valores por defecto no son los de tu robot.** La librería se ha probado en un solo robot real, y funcionó bien después de calibrarlo. Antes de fiarte de las distancias y los giros, [calibra el tuyo](#/calibrar).

## Actualizar la librería

Cuando cambie `pybricks_xrp.py`, repite el paso 3: el editor reemplaza el archivo del robot.
