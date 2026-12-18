# Installation

To use a real XRP robot you need to prepare three things: **the firmware** of the robot (sometimes), **the editor** on your computer and **the library** on the robot. The steps on this page are the same as those in the repository [README](https://github.com/xhuderlanz/SideCore-IDE#use-it-with-a-real-xrp-step-by-step).

> **Note:** some editor buttons are labeled in Spanish. Where that happens, the Spanish label is shown in parentheses.

## What you need {#que-necesitas}

- An **XRP Controller** (RP2350; the firmware for the old RP2040 board is included, but the library has not been tested on it).
- A **data** USB cable and the robot's batteries.
- **Google Chrome or Microsoft Edge**: the editor connects to the robot with WebSerial. Brave also worked in the tests; Safari does not have it.
- **Python 3** on the computer, only to serve the editor locally. (Any other static web server works.)

## 1. Install MicroPython (only if the robot has other firmware) {#1-instalar-micropython-solo-si-el-robot-tiene-otro-firmware}

If the robot had other firmware, for example the **WPILib/FRC** one, the editor **does not see it**: **Connect via USB** only lists boards that identify themselves as the XRP with MicroPython. Install it by hand:

1. Connect the robot by USB. Hold down **BOOTSEL**, press and release **RESET**, and release **BOOTSEL**. A drive called `RP2350` appears (or `RPI-RP2` on the old board).
2. Drag the matching file from the repository onto that drive:
   - `RP2350` → `micropython/firmware2350.uf2`
   - `RPI-RP2` → `micropython/firmware2040.uf2`
3. The robot restarts by itself.

> **Careful**: installing the firmware erases everything that was saved on the robot, including the `pybricks_xrp.py` library. Repeat step 3 afterwards.

## 2. Open the editor and connect the robot {#2-abrir-el-editor-y-conectar-el-robot}

From the `SideCore-IDE` folder (the SideCore repository):

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open <http://127.0.0.1:8080/index.html>. This documentation is at <http://127.0.0.1:8080/docs/index.html>.

> **Careful**: always open the pages from the server. If you open `index.html` with a double click, the browser blocks the connection with the robot and the files do not load.

Then:

1. **Close all the other XRPCode tabs**, including the official `xrpcode.wpi.edu`. The serial port can only be opened by one page at a time; if another tab has it, *Connection FAILED* appears.
2. Press **CONNECT XRP ▸ CONNECT VIA USB** and choose the robot in the browser window.

   You only need to do it the first time. After that, the editor **connects by itself** when you plug in the cable or when you open the page with the robot already plugged in. The browser remembers the permission per address: if one day you open the editor with another one (for example `localhost` instead of `127.0.0.1`), you will have to choose the robot again. Only the tab you have in view connects by itself; even so, keep **a single editor tab** open.
3. If the editor warns that **the XRPLib files are out of date**, press **OK** and wait for the bar to reach 100 % (about a minute). Do not unplug the cable.

### The editor screen {#la-pantalla-del-editor}

- **Top left:** the **File**, **View** and **Help** menus. With a block program open, the **Blocks | Python** switch (**Bloques | Python**) appears: **Python** shows the code the blocks generate, read-only, and the **Create Python copy** button (**Crear copia en Python**) makes a separate `.py` file that can be edited (the blocks do not change).
- **Top right:** the connected robot, **Batteries ✓** or **No batteries** (**Pilas ✓** / **Sin pilas**, whether power reaches the motors), the library status, the theme button and **Upload** (**Subir**) / **■** (stop).
- **The theme** starts on automatic (your system's light or dark). The ◐ button switches between automatic, light and dark, and the editor remembers it. The blocks have the same colors in both.
- **The left bar:** shows or hides the robot's **files** (also with **Cmd/Ctrl+B**), creates a new program, uploads files to the robot, shows or hides the **console** and opens this documentation.
- **Text size:** the **Aa** button enlarges or shrinks the whole interface at once: menus, tabs, buttons, the block palette, the Python code, the console and the files (code from 10 to 26 px). The blocks in the work area are enlarged with the zoom; the palette of blocks to add always keeps the same size. With the cursor in the code or the console, **Cmd/Ctrl +** and **Cmd/Ctrl −** do the same.
- **Block zoom:** pinch with two fingers on the trackpad (or **Ctrl + mouse wheel**). Two fingers without pinching move the work area.

## 3. Upload the library to the robot {#3-subir-la-libreria-al-robot}

The library is a single file: [pybricks_xrp.py](../pybricks_xrp/pybricks_xrp.py). The editor uploads it for you:

- When you connect the robot, the editor compares the library version on the robot with its own. If it is missing or older, it asks **Upload the editor's one now?** (**¿Subir la del editor ahora?**): press **OK**.
- At the top right, next to **Upload**, a button shows the status: **Library ✓** (up to date), **Old library ↑** or **Library missing ↑** (**Librería ✓**, **Librería vieja ↑**, **Falta librería ↑**). One click uploads it to `/lib`.
- It is also in the **File ▸ Upload Pybricks library** menu (**Subir librería Pybricks**).

The version is the date of the last change to the library (for example `2026.12.14`) and is on the `__version__` line at the beginning of the file.

To upload it by hand, like any other file:

1. Menu **File ▸ Upload to XRP**.
2. Choose `pybricks_xrp.py`. (In the macOS file picker, **Cmd+Shift+G** lets you paste the path.)
3. When the editor asks for the destination folder, choose **`/lib`**. It must say `FINAL PATH: /lib/pybricks_xrp.py`.

> **Careful**: do not put it inside `/lib/XRPLib`. XRPCode deletes and rewrites that folder when it updates XRPLib, and it would take your file away.

## 4. Check that it works {#4-comprobar-que-funciona}

In the **Shell** panel (bottom) type:

```python
import asyncio
import pybricks_xrp
```

If no error appears, the library and `asyncio` are ready. `ImportError: no module named 'pybricks_xrp'` means the file is not in `/lib`.

## 5. Run a program {#5-ejecutar-un-programa}

1. **File ▸ New File ▸ Blockly**. You will see the Pybricks palette on the left. Build `set up` + `program` ([Your first program](#/primer-programa)).
2. **Turn the robot on**: batteries in and the power switch **on**. With USB only the board works but **the motors do not**; the editor warns you.
3. Put the robot on the floor with free space ahead.
4. **File ▸ Save to XRP** (or **Cmd/Ctrl+S**) and press **Upload**. To stop it, press the robot's button or **STOP** in the editor.

> **The default values are not those of your robot.** The library has been tested on a single real robot, and it worked well after calibrating it. Before trusting distances and turns, [calibrate yours](#/calibrar).

## Updating the library {#actualizar-la-libreria}

When `pybricks_xrp.py` changes, repeat step 3: the editor replaces the file on the robot.
