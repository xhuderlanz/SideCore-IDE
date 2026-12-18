# Calibrating the robot

Every robot is different: the motor, the wheel, the weight and even the gyroscope change. This program finds the values **for your robot** step by step, with any robot that uses this board and has two wheels with encoders on ports A and B.

> **Note:** the Shell messages of the calibration program, and the comments in the example programs, are in Spanish. The steps below tell you what each question means.

> **Status:** the method is the one that was used by hand on a real robot. The whole program was tested in simulation, with three robots of known measurements, and it found the right values. **A complete calibration with it has not been done on a real robot yet.**

## Step-by-step calibration {#calibracion-paso-a-paso}

**Before you start:**

1. **Clean the wheels and the caster wheel.** When they are dirty the robot slips and everything goes wrong ([how much it changes](#/precision/7-las-ruedas-sucias), in Spanish).
2. Charge the battery.
3. Upload the current version of `pybricks_xrp.py` to `/lib` ([Installation](#/instalar), in Spanish).
4. Have a ruler, tape, a marker and a box to rest the robot on with its wheels in the air.
5. Use the **same surface** the robot will work on.

Open the program in the editor, press **Upload** and answer in the Shell: type the number and press Enter. Pressing Enter alone accepts the value in square brackets. Decimals can use a dot or a comma.

| What it asks for | Where it comes from |
|---|---|
| Factory counts per revolution | Encoder pulses × 4 × gear reduction. XRP motor: 585. Yahboom TT: 13 × 4 × 45 = 2340. If you do not know it, leave 585 |
| Wheel diameter | Ruler |
| Wheel width | Ruler. It is used to warn you if the calculated wheel separation makes no sense |
| Distance between wheels | Ruler, from center to center |
| Free space | From the front of the robot to the first obstacle, also looking to the sides; use the smallest one. With 1150 mm or more, the straight line of stage 2 is 1000 mm long and the diameter comes out more accurate |

### Stage 1: encoder (robot lifted) {#etapa-1-encoder-robot-levantado}

It checks which way each motor turns and which way its encoder counts. Then it turns each wheel 10 revolutions, **slowly and with beeps** (3 to start, one long one at the end). **You count out loud how many times the mark passes over the top**; it is the only piece of data the robot cannot measure. Before starting you put the mark on top by hand, and at the end you bring it to the top again by the shortest way: if you move it forward, add 1 to your count. If you could not count, answer 0 and it is repeated. The first time it is only 3 revolutions, in case the factory value is far off. At the end it measures the maximum speed: the wheels spin at full power.

**Result:** real counts, direction and maximum speed.

### Stage 2: forward and back {#etapa-2-adelante-y-atras}

1. A small turn, to check the direction of the gyroscope.
2. A long, slow straight line. You measure it with the ruler and the program corrects the wheel diameter. It repeats until the error is 2 mm or less.
3. Out and back, 10 times, in two ways: going out in one leg and coming back in two, and the other way around. This way it works out separately how much it overshoots going forward and going backward. If it slips, lower the acceleration (800, 600, 450, 300) and try again.

**Result:** real diameter and acceleration.

### Stage 3: turns {#etapa-3-giros}

Five turns to the right and five to the left, on the spot. After each one **you line the robot up by hand with the tape, without lifting it**, and the program compares what the gyroscope shows with the exact number of turns. You do not need a protractor.

**Result:** gyroscope factor and real distance between the wheels. It is normal for it to differ from the one you measured with the ruler.

### Stage 4: squares {#etapa-4-cuadrados}

Five squares to the right and five to the left. Nothing is adjusted here: it is the check. You measure how far it ended from the start and the program tells you whether it is very good, acceptable, or whether you need to repeat.

### When it finishes {#al-terminar}

The program prints your values, ready to copy. If you use blocks, put those same numbers in `set up`.

**You can do it over several days.** Every finished stage is saved on the robot, in `/calibracion.json`. To stop, press the robot's button while it moves. The next time you press Upload, it asks which stage you want to continue from.

**Calibrate again** if you change motors, wheels or the weight distribution. If the robot starts to fail without any change, clean the wheels before calibrating.

@example calibrar_robot.py

## Calibrating by hand {#calibrar-a-mano}

What follows is each adjustment on its own, in case you want to check just one or understand where it comes from.

### The direction of the gyroscope {#el-sentido-del-giroscopio}

Upload this program to the robot and run it:

@example probar_giroscopio.py

While it prints, **turn the robot by hand to the right**. The heading must **go up**. If it goes down, change the sign at the start of your program:

```python
import pybricks_xrp
pybricks_xrp.HEADING_SIGN = 1     # the default is -1
```

(You can also edit `HEADING_SIGN` inside `pybricks_xrp.py`.) Turn the robot one full revolution by hand: the heading should end near 360. If it is very different, calibrate the gyroscope with XRPLib (`IMU.get_default_imu().calibrate()`, with the robot still) and test again.

### Measuring the wheels and the axle {#medir-las-ruedas-y-el-eje}

60 mm and 155 mm are the standard XRP values. Check them on your robot:

**Wheel diameter.** Run `straight(1000)` and measure with a ruler how far it really went:

```text
new diameter = current diameter × (measured distance ÷ 1000)
```

Example: it went 950 mm → `60 × 0.95 = 57 mm`.

**Distance between wheels (axle track).** Run `turn(360)` (without the gyroscope: set `use gyro` to `no gyro`) and see how much it really turned:

```text
new axle track = current axle track × (360 ÷ real turn)
```

Example: it turned 370° → `155 × 360 ÷ 370 ≈ 151 mm`. If it turns too little, the real axle is longer than declared.

Repeat until they match. Adjust it in the `drive base` block of `set up`.

### The maximum speed of each motor {#la-velocidad-maxima-de-cada-motor}

The control needs to know the real maximum speed of each motor. The default value (1000 °/s) is an **estimate**. **Lift the robot** (the wheels spin in the air at full power) and run:

@example calibrar_velocidad.py

`calibrate()` measures the speed at 100 % power and leaves `max_speed` at **90 %** of that value, so the control has some margin. If the motor barely turns (under 100 °/s: unplugged or blocked), it does **not** change `max_speed` and returns that low value: check the cable. Write the values down and put them at the start of your program with the `configure maximum speed` block, or in Python with `motor.control.limits(speed=...)`.

### Tuning the control (gains) {#afinar-el-control-ganancias}

The gains that come built in are a starting point:

| Gain | Starting value | What it does |
|---|---|---|
| `kp` | 0.012 | Corrects the position error |
| `ki` | 0.04 | Corrects the error that remains at rest (because of friction) |
| `kd` | 0.0016 | Brakes so it does not overshoot |

Steps for a mechanism motor:

1. Move the arm with `run_target(300, 90)` several times and see whether it **overshoots and oscillates** or **falls short**.
2. If it oscillates: lower `kp` (for example to half) or raise `kd`.
3. If it falls short or takes a long time to arrive: raise `kp` a little or raise `ki`.
4. Change one gain at a time, with `motor.control.pid(kp=..., ki=..., kd=...)`.

The drive base uses the same gains as the two wheel motors.

### Acceptance tests {#pruebas-de-aceptacion}

To know whether the robot is good (or to compare it with your worn-out SPIKE), always measure the same things:

| Test | How | What to look at |
|---|---|---|
| Repeatability | [Out and back ×10](#/calibrar/prueba-de-ida-y-vuelta) | How far the robot moved from the starting point |
| Straight line | `straight(1000)` 5 times, from the same point | Spread of the final position |
| Square | 4 × (`straight(300)` + `turn(90)`) | Distance between the start and the end point |
| Arm | `run_target(300, 90)` and `run_target(300, 0)` ×10 | Whether it comes back to the same angle (`angle()`) |

Write down the numbers of each test **with the same robot, the same surface and the same battery**, and compare them with those of your SPIKE.

## The square does not close (it does not return to the starting point) {#el-cuadrado-no-cierra-no-vuelve-al-punto-de-partida}

A square repeated several times accumulates the errors. These tests separate the cause. Do them in order, **with the same surface and battery**.

> **A calculation to get a sense of scale**: if the gyroscope has a scale error of **1 %**, every "90°" turn is 90.9°, and a 25 cm square repeated 4 times (16 turns) ends about **4 cm** from the starting point. With 2 % it is about 9 cm. It is a geometric calculation, not a measurement of your robot.

### 1. Clean the wheels and lower the acceleration {#1-limpia-las-ruedas-y-baja-la-aceleracion}

What makes the wheels slip is starting and braking hard, more than the speed. Clean the wheels, set the same acceleration for starting and braking (for example 800 mm/s²) and measure the square again before going on. If it still slips, try less.

### 2. Turn test {#2-prueba-de-giros}

The robot makes **16 turns of 90° on the same spot**: that is 4 full revolutions (1440°).

@example prueba_giros.py

Mark the starting direction with tape. When it finishes, measure with a protractor how many degrees it **went over (+)** or **fell short (−)**, which we will call `δ`.

- **With the gyroscope** (`USAR_GYRO = True`): if `δ` is not almost zero, correct the gyroscope scale:

```text
GYRO_SCALE = (1440 + δ) ÷ 1440
```

  Example: it went over by 10° → `1.007`; it fell short by 8° → `0.994`. With blocks, put it in `set up`:

@block pyb_setup_gyro_scale

  In Python, at the start of the program:

```python
hub.imu.set_scale(1.007)
```

  If you already had a factor set, multiply it by the new one.

  Repeat the test until `δ` is small.
- **Without the gyroscope** (`USAR_GYRO = False`): the turn depends on the distance between the wheels. Correct it like this:

```text
new axle track = current axle track × 1440 ÷ (1440 + δ)
```

### 3. Straight-line test {#3-prueba-de-recta}

@example prueba_recta.py

Measure with a ruler the real distance `d` and how far it drifted to one side.

- If `d` is not 1000 mm: `new diameter = current diameter × d ÷ 1000`.
- If it always drifts to the same side with the gyroscope on, report it: it should correct it.

### 4. Test the square again {#4-vuelve-a-probar-el-cuadrado}

With clean wheels and the gyroscope scale and measurements corrected, repeat the square. Compare the closing error with the earlier one.

## Round-trip test {#prueba-de-ida-y-vuelta}

@example repetir_ida_y_vuelta.py

## Measuring slip with the distance sensor {#medir-el-deslizamiento-con-el-sensor-de-distancia}

The encoders only tell how much the wheels **turned**. If they slip a little when starting or braking (a few percent, which you cannot see by eye), the robot thinks it returned to the starting point and on the floor it did not. This program uses the **distance sensor against a wall** as a ruler: it tries several accelerations one after another and tells you up to which one the robot does not slip.

Put the robot facing a flat wall (or a big board), perpendicular to it and about 600–700 mm away, with a clear path, and run the program without touching anything.

@example diagnostico_deslizamiento.py

- **ida / vuelta** (out / back): how many mm more (+) or less (-) it really moved, compared with what was asked.
- **neto** (net): how much closer to the wall it ended per cycle. With an acceleration that does not slip it should be almost 0.
- **ruido** (noise): how much the sensor readings vary. If `neto` is not several times larger than the noise, that measurement is not reliable.
- Raise `ACELS` until `neto` stops being small: the last value that stayed within tolerance is your limit. Change `VEL` to try another speed.

## Battery {#bateria}

With a low battery the motors lose strength and the robot moves less. Calibrate and compete with a charged battery, and test the straight line again if you change it.
