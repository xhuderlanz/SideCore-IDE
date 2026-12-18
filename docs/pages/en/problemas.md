# Troubleshooting

> **Note:** the messages the program prints in the Shell, and the comments in the example programs, are in Spanish. They are quoted as they appear, with a translation next to them.

## The program gives `ImportError` or `ModuleNotFoundError: pybricks_xrp` {#el-programa-da-importerror-o-modulenotfounderror-pybricks-xrp}

The library is not on the robot. Upload it to `/lib`: [Installation](#/instalar). Check it in the Shell with `import pybricks_xrp`.

## `import asyncio` fails {#import-asyncio-falla}

The MicroPython firmware of the XRP is old. Update it from the editor.

## `UnicodeError` when pressing Upload {#unicodeerror-al-pulsar-subir}

The editor used to upload files with one byte per character, and the blocks save symbols such as `°` and `²` at the end of the program. This fork already fixes it (`js/repl.js` uploads in UTF-8). If the file was already saved on the robot with the old version, it is still damaged: RUN only saves again the programs that have unsaved changes. Reload the page (Cmd+Shift+R), save the program again with **File ▸ Save** (or change any value in a block) and press RUN.

## `SyntaxError: 'await' outside function` {#syntaxerror-await-outside-function}

A movement or wait block ended up inside **`set up`**, which is at the top level of the program, where `await` cannot be used. Only motors, the drive base and sensors go in `set up`. Movements and waits, such as `wait for button press`, go **under `program`**. This fork already takes those blocks out of `set up` and ignores them when it generates the code; if you see the error, reload the editor (Cmd+Shift+R).

## `AttributeError: '_Buttons' object has no attribute 'wait_for_press'` (or similar) {#attributeerror-buttons-object-has-no-attribute-wait-for-press-o-parecido}

The robot has an **old** version of `pybricks_xrp.py`. Every time the library changes it has to be uploaded again: **File ▸ Upload to XRP**, folder `/lib` ([Installation](#/instalar)).

## I press Upload and the robot does nothing {#pulso-subir-y-el-robot-no-hace-nada}

That is normal with the default mode: the program **waits for the XRP button**. Press the robot's button (the LED on the board is on while it waits). If you prefer it to run when you press Upload, add the `run program` block to `set up` and choose `once, when RUN is pressed` ([Set up and program](#/setup/modo-de-ejecucion)).

## The robot's button does nothing {#el-boton-del-robot-no-hace-nada}

1. **Look at the Shell after pressing Upload.** With an up-to-date library, the program prints `[boton] Esperando el boton del XRP para empezar...` ("waiting for the XRP button to start"), then `Programa iniciado` ("program started") and `Programa detenido con el boton` ("program stopped with the button").
2. If instead you get `NameError: name 'run_with_button' isn't defined` or an `AttributeError`, the robot has an **old** version of `pybricks_xrp.py`: upload it again to `/lib` ([Installation](#/instalar)).
3. If it prints that it is waiting but the button does not respond, check that you press the **USER** button on the board (not **RESET** or **BOOTSEL**), and test the button reading. Stop the program with **Stop** in the editor and type in the Shell:

```python
from XRPLib.board import Board
import time
b = Board.get_default_board()
for i in range(50):
    print(b.is_button_pressed())
    time.sleep(0.2)
```

   While it runs, press the button: it must print `True` while you hold it down.

## The button starts and stops it, but the third press does nothing {#con-el-boton-empieza-y-detiene-pero-a-la-tercera-pulsacion-no-hace-nada}

Look at the Shell after stopping it: it must print `[boton] Esperando el boton del XRP para empezar...` and, when you press, `Programa iniciado (vez 2)` ("program started (time 2)"). If the second message appears but the robot does not move, look above for a `[control] error…` text or a traceback and paste it in a report. If neither message appears, the program has stopped completely: press Upload again.

## The robot takes 1 or 2 seconds to start moving {#el-robot-tarda-1-o-2-segundos-en-empezar-a-moverse}

- **The first time the gyroscope is used**, XRPLib creates it and **calibrates** it (about 1 second, with the robot still). It happens with `use gyro` or with the `get heading` and `reset heading` blocks. It is normal, it only happens once per power-up, and the robot must be still.
- Before this fix, the button mode also turned the gyroscope on at the start even if it was not used; now it does not touch it if the program does not use it. Upload the new library if your robot still takes a while when you press the button without using the gyroscope.
- Also, the button waits for you to **release** it (a few tenths of a second) before starting.

## There is a pause between one movement and the next {#hay-una-pausa-entre-un-movimiento-y-el-siguiente}

The library waits for the robot to **arrive** at the point before going on. If the motors are slower than planned, the plan ends and the robot keeps catching up for a moment. The most common cause is that the **maximum motor speed** (1000 °/s by default) is higher than the real one: measure it with `calibrate()` ([Calibrating the robot](#/calibrar)). To chain movements without stopping, use `then continue`. You can measure how long a movement takes with a stopwatch:

```python
reloj = StopWatch()
await drive_base.straight(300)
print("straight 300:", reloj.time(), "ms")    # at 200 mm/s it should be close to 1770 ms
```

## With 18650 batteries there are pauses in the turns and the LOW VOLT light comes on {#con-baterias-18650-hay-pausas-en-los-giros-y-se-enciende-la-luz-low-volt}

The `LOW VOLT` light is connected to the board's 5 V regulator and comes on when the input voltage drops below what the board needs ([Batteries](#/hardware/baterias)). If it comes on from time to time, **the voltage sags when the motors ask for current**, right when a turn starts, and the board or the motor driver is left without power for a moment: that is the pause.

- **Look at the voltage at rest.** Two full Li-ion cells give **8.2 to 8.4 V**. **6.8 V** is about 3.4 V per cell, that is, **almost empty**: charge them.
- **Low-current cells or cells with a protection circuit that cuts out:** cells with a protection circuit can cut out for a moment on current peaks. Try **high-discharge** cells (10 A or more), thick wires and good contacts in the battery holder.
- **Separation test:** repeat the turn with **4 new AA batteries**. If the pause disappears, it is the power supply. If it stays, it is the control.
- **Reduce the peaks:** lower `turn acceleration` (for example to 400 °/s²) and `turn speed` (for example to 100 °/s).
- **Measure with the `prueba_giros.py` program** with `USAR_GYRO = False`: if the pause is still there without the gyroscope, it is not the gyroscope.

## The robot moves or turns in jerks (in bursts) {#el-robot-avanza-o-gira-a-trompicones-en-rafagas}

It does not have a single cause. The most likely ones, and how to tell them apart:

1. **Voltage sag.** If the `LOW VOLT` light blinks, see above. With full batteries (8.2 to 8.4 V in two lithium cells, 6 V in 4 AA batteries) that problem goes away.
2. **Speed too low for the motor.** TT motors with plastic gearboxes move in jerks at **low power** (static friction and gear teeth). Try raising `drive speed` to 400–500 mm/s: if it is smoother, that was it.
3. **Maximum speed not calibrated.** With the wheel free, run `calibrar_velocidad.py` and set the values with `configure maximum speed` on each motor ([Calibrating the robot](#/calibrar)).
4. **Control timing or encoder noise.** To find out you have to measure: run the diagnostic program, which records every loop of the control.

@example diagnostico_control.py

Put the robot on the floor with 60 cm of free space. When it finishes it prints in the Shell the time between control loops, the speed and the effort of the left wheel at cruise, how many samples have the effort almost at zero (the pauses between bursts) and 30 samples in a row. Copy that text: it tells you whether the problem is in the control timing (long loops), in the encoder (speed that jumps) or in the motor (effort at zero and speed that oscillates).

> **Note about the first version of the comparison.** The speed was calculated between two consecutive control loops (14 ms) and the acceleration and braking ramps were included. Both things inflated the "variation" to 10 % in every configuration, so it could not tell them apart. The current version measures over windows of ~100 ms and only at cruise (the central 40 % of the movement), and it also prints the speed **peak** over the average. If you made the comparison before, repeat it.

### What the diagnostic showed on a robot with Yahboom TT motors {#que-mostro-el-diagnostico-en-un-robot-con-motores-tt-de-yahboom}

In a real measurement (two Yahboom TT, 300 mm/s, 7.8 V):

- The time between control loops was stable (14 ms, no loop longer than 20 ms): **it is not a timing problem**.
- The wheel speed varied by 13 % and the effort oscillated between −0.06 and 0.29 about 4 times per second. The effort **changed sign**: the control braked and accelerated in jerks.
- The feedforward (the effort expected for the requested speed) was 0.55 while the real effort needed was around 0.15. With the default maximum speed (1000 °/s) the control starts from a very high value and the correction constantly cancels it.

The causes that remain are a gain that is too high for these motors, the backlash of the plastic gears (when the effort reverses, the motor travels through the play and then "hits") and the 50 Hz PWM that XRPLib uses by default on the motors. To compare them on the robot:

@example probar_ganancias.py

The robot moves forward 500 mm and back 500 mm, alternating, with 4 configurations: the current one, one with a lower gain and the integral active while moving, the PWM at 1 kHz, and both at once. It prints one line per configuration with the **speed variation** (the lower, the smoother) and the **effort sign changes** (each one is a jolt). With the result you choose the configuration and set it with:

```python
motor.control.pid(kp=0.006, ki=0.04, kd=0.0004)
import pybricks_xrp
pybricks_xrp.INTEGRATE_MOVING = True    # the integral also acts while moving
pybricks_xrp.set_pwm_frequency(1000)    # 1 kHz PWM instead of 50 Hz
```

## The wheels spin fast when I lift the robot {#las-ruedas-giran-rapido-cuando-levanto-el-robot}

It is **normal with `then hold`**: when a movement ends, the robot tries to **keep its position and heading**. If you lift it or turn it with your hand, the wheels spin to correct it, and in the air they never manage to, so they keep spinning. Pybricks behaves the same. To avoid it: end the movement with `then coast` (the wheels are left loose), or **stop the program with the robot's button before lifting it**. The integral part of the control is limited so that, if the robot was held for a long time, it does not start at full power when you let go.

## Nothing moves {#no-se-mueve-nada}

- Are the blocks **attached to `program`**? Loose blocks do not run ([Set up and program](#/setup)).
- Is the XRP on with the **battery** in? With USB only, the motors get no power.
- Does your `set up` have the motors on the right ports (`A` left, `B` right)?
- Did you press the robot's button? The button **stops** the program: do not press it when starting.

## The robot goes backwards, or turns the wrong way {#el-robot-avanza-hacia-atras-o-gira-al-reves}

- **A motor is reversed**: switch `with forward` of that motor between `clockwise` and `counterclockwise` in `set up`.
- **The base turns left when it should turn right**: the direction of one of the motors is wrong.
- **The gyroscope goes up when turning left**: change `HEADING_SIGN` ([Calibrating the robot](#/calibrar)).

## The robot oscillates or vibrates when it stops {#el-robot-oscila-o-vibra-al-detenerse}

The control gains are too high for your motor. Lower `kp` to half ([Calibrating the robot](#/calibrar)).

## It turns in steps: it slows down in the middle of the turn and then goes on {#gira-a-pasos-baja-la-velocidad-a-mitad-del-giro-y-sigue}

Measured on an XRP with Yahboom TT motors, recording every control loop over Bluetooth (`diagnostico_ciclo.py`):

- **The control was slow.** Every loop took about 19 ms instead of 10: the calculation takes 8–10 ms on the XRP and then a full 10 ms was waited.
- **The robot got ahead.** When starting it takes a while to overcome friction, then it leaves fast and ends up about 5° ahead of what was requested. The control removes the force, the speed drops from ~205 to ~140 °/s, and it pushes again when the request catches up.

| Configuration (3 turns of 90° each) | Control loop | Speed drop in the middle of the turn |
|---|---|---|
| Before (`kd` 0.0008, fixed 10 ms wait) | ~19 ms | 33–40 % |
| Fixed rate (subtracts the calculation) | ~11 ms | 27–28 % |
| Fixed rate and `kd` 0.0016 | ~11 ms | 17–21 % |
| Fixed rate and `kd` 0.0024 | ~11 ms | 15–19 %, with more effort sign changes |

Since this version the control runs at a fixed rate and `kd` is 0.0016.

Also, if a control loop falls far behind (in one test, one took 175 ms), the trajectories are paused for that time (`LATE_S`, 50 ms). Before, the robot followed the trajectory with the clock and, after a pause, jumped at once to where it should already be: it stood still and then overshot.

## It buzzes while stopped and gives a jerk backwards before moving {#zumba-parado-y-da-un-tiron-hacia-atras-antes-de-moverse}

It happens with high-friction motors, such as the Yahboom TT. When a turn ends the robot overshoots a little (about 2°), and `then hold` tries to bring it back. With little force the motor does not move and **buzzes**; when the accumulated force overcomes the friction, the robot **jumps backwards**, sometimes right before the next movement.

Since this version, the stopped drive base does not correct errors smaller than `HOLD_TOLERANCE` wheel degrees (5 by default, about 2 mm or 1.5° of turn). In the simulation, the backward jump after each turn went down from about 1.5° to about 0.5°. The remaining error does not accumulate: the next movement starts from the requested angle, not the measured one.

```python
import pybricks_xrp
pybricks_xrp.HOLD_TOLERANCE = 0     # always correct, as before
```

> **Not tested** on the real robot when this was written.

## It moves less (or more) than requested {#avanza-menos-o-mas-de-lo-pedido}

Measure the wheel diameter and correct `wheel` in `set up` ([Calibrating the robot](#/calibrar)). The diameter that matters is the **effective** one: with 62 mm LEGO wheels and TT motors, a robot went 923 mm out of 1000 requested; with `wheel` at 56.8 mm (61.5 × 923 / 1000) it went the full 1000. Measure with 1000 mm and correct with that proportion.

## It turns less (or more) than requested {#gira-menos-o-mas-de-lo-pedido}

Correct `axle track`, or use the gyroscope (`use gyro`) so that slipping does not matter.

Even if you use the gyroscope, `axle track` has to be the **effective** one: the robot uses it to work out how to move the wheels, and the gyroscope only corrects afterwards. With wide LEGO wheels, a robot with 168 mm measured by ruler turned like one with 157 mm effective: in every 90° turn the encoders counted 6.4° less than the gyroscope, and the turn overshot and came back. `diagnostico_giros.py` shows that difference in the `enc-gyro` column: if it grows turn after turn, multiply `axle track` by (90 − difference per turn) / 90.

## The program freezes {#el-programa-se-congela}

Almost always there is a `time.sleep()` or a `while` without `await`. Use `await wait(...)`. The blocks already do it right; the problem shows up when writing Python by hand ([Wait and multitask](#/wait-multitask)).

## A movement does not happen and there is no error {#un-movimiento-no-ocurre-y-no-hay-error}

An `await` is missing in front of an `async` function: the function is created but never runs. (In desktop Python the warning "coroutine ... was never awaited" appears; on the robot you may see nothing.)

## The branches of `multitask` get in each other's way {#las-ramas-del-multitask-se-estorban}

Two branches are moving the **same motor**. Split the motors: one branch, one mechanism.

## It does not stop when I press the button {#no-se-detiene-al-pulsar-el-boton}

- Did you run `hub.system.set_stop_button(None)`? That turns the button off.
- Does the program **not use** `run_task()` or `run_with_button()`? Without one of the two there is no stop button.
- Use **Stop** in the editor.

## In the editor {#en-el-editor}

- **The icons or the zoom buttons come out empty**: it is a known Blockly problem without internet access; the fork already replaces them with its own buttons.
- **The Python panel is empty**: there are no `program` or `set up` blocks. Add them.
- **I cannot delete a block**: select it and press **Delete**, or drag it to the palette on the left. The Blockly trash can is not shown.
