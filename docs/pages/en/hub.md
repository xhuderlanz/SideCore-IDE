# Hub: light, sound and button

In Pybricks the "hub" is the brain of the robot. On the XRP it is the robot's board, and the library calls it `hub` (`hub = XRPHub()`, created by itself). These blocks use the board's LED, buzzer and button.

## Light {#luz}

@block pyb_hub_light

```python
hub.light.on(Color.GREEN)
hub.light.off()
```

Colors: `red`, `orange`, `yellow`, `green`, `cyan`, `blue`, `violet`, `magenta`, `white` and `none` (off). The library tries to set the color on the board's RGB LED; if it cannot, it turns on the normal LED with any color other than `none`. This has not been tested on a real XRP.

## Sound {#sonido}

@block pyb_hub_beep

```python
await hub.speaker.beep(500, 100)    # 500 Hz for 100 ms
```

The beep **waits** to finish (like `wait`). It uses the buzzer on the XRP board.

## Stop button {#boton-de-parada}

@block pyb_hub_stop_button

```python
hub.system.set_stop_button(Button.CENTER)   # the XRP button stops the program (default)
hub.system.set_stop_button(None)            # the button does not stop the program
```

With `none` the button **stops stopping the program**. Use it only if your program needs that button for something else; remember that then you can only stop it with **Stop** in the editor.

## Starting, stopping and repeating with the button {#empezar-detener-y-repetir-con-el-boton}

The XRP has a single user button. **By default all block programs use it**:

1. You press **Upload** in the editor (or turn the robot on, if you already saved the program) and the robot **waits**. The board LED **blinks fast** (program received) and then stays **solid** (ready).
2. **Press the robot's button**: the program starts.
3. **Press it again**: the program stops and the motors are left loose.
4. **Press it once more**: the program runs again from the beginning.
5. When the program **ends by itself**, the robot goes back to waiting: the LED turns on and the button runs it again.

| Board LED | Means |
|---|---|
| blinks fast for a moment | program received (when uploading or powering on) |
| solid | ready: press the button |
| off | the program is running |

In the editor, the **play / stop** button (next to **Upload**) does the same as the robot's button. Also, if you changed the program you uploaded, **play** uploads it first and then starts it. Play always works with that program, even if you have another tab open; to change program use **Upload**. The robot's button always runs what is already uploaded. When you connect by cable, the app leaves that program waiting for the button again. A Python program without `run_with_button` starts as soon as it is uploaded; the app asks for confirmation first.

With the robot connected, the editor bar shows **Ready: press the button** or **Running** (**Listo: pulsa el botón** / **Corriendo**). After uploading, the editor is free: you can keep editing. When you press **Upload** (or save) the app stops the previous program by itself; over Bluetooth that restarts the robot and takes a few seconds. While it runs, the stop button also appears.

After the first **Upload** the program stays saved on the robot: just turn it on and press the button, without a computer. If you stopped it from the editor, turn the robot off and on or press **Upload** again.

```python
run_with_button(main, repeat=True)
```

Each run starts with the drive base distance and angle at 0 and the gyroscope heading at 0. The motor angles and the global variables are **not** reset. If the program gives an error, it is printed in the Shell and the robot goes back to waiting for the button. The `stop program` block ends everything.

In Python, without `repeat=True`, `run_with_button` ends when the program ends by itself or gives an error.

To go back to the single-run mode (the program runs when you press **Upload** and the button only stops it), add the `run program` block to `set up` ([Set up and program](#/setup/modo-de-ejecucion)).

### Waiting for the button inside the program {#esperar-el-boton-dentro-del-programa}

If you need to wait for a press in the middle of the program, use this block:

@block pyb_hub_wait_button

```python
await hub.buttons.wait_for_press()
```

It waits for the robot's button to be **pressed and released**, and then the program goes on. With the default mode it is no longer needed to start, but it is useful to pause at a point. With `run_task` (`once` mode), put this block at the start of `program` so the robot waits for the button:

@example iniciar_con_boton.py

- **While the program waits for the button, that button does not stop it.** As soon as it goes on, the button works to stop again.
- If the button was already pressed when it reaches this block, it waits for it to be released and for a new press.
- **Do not use `wait until` with `button is pressed` to start**: that same press would also stop the program. Use this block.

> **Not tested**: it was tested in simulation. To start without a cable, XRPCode leaves the robot configured to run the last program you uploaded with **Upload** when you turn it on (according to the editor code); it has not been checked on this robot. Competition rules, such as WRO, ask for their own start and stop button: check that year's.

## Stopping the program {#detener-el-programa}

@block pyb_stop_program

```python
raise SystemExit
```

It ends the program at that point and stops the motors.

## Printing and commenting {#imprimir-y-comentar}

@block pyb_print

@block pyb_comment

```python
print("Hello, Pybricks!")
# Describe your program.
```

`print` writes to the editor's **Shell** panel. With the `>` and `<` arrows at the end of the block you add or remove texts and values (for example, a text and a sensor reading): they come out on the same line, separated by a space, like `print("color", color_sensor.color())`. The comment does nothing: it is there to explain the program.

## Python only {#solo-en-python}

```python
hub.battery.voltage()    # battery voltage in mV
```
