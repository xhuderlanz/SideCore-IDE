# Set up and program

Every program has two parts, just like in Pybricks:

1. **`set up`**: declares what is on the robot (motors, base, sensors) and gives them a name.
2. **`program`**: the instructions, in order, under the block.

## set up {#set-up}

@block pyb_setup

Under `set up` the device blocks are stacked, just like the movements under `program`. The name you give them (for example `left motor`) then appears in the menus of the other blocks.

As in Pybricks, the connection of `set up` and its blocks is different: **two square teeth** instead of the rounded notch. That way you can see which blocks go there. If you put a movement or a wait under `set up`, the editor takes it out and warns you.

Programs saved when `set up` enclosed the blocks (like a loop) are converted by themselves to the new form when opened; they do the same.

> **Careful**: the names become Python variables: `left motor` becomes `left_motor`; capitals, accents and spaces are cleaned; and if the name is a reserved word of Python or of the library (`motor`, `wait`, `stop`…) a `_` is added at the end. Use short names that differ from each other.

### Motor {#motor}

@block pyb_setup_motor

```python
arm = Motor(Port.C, Direction.CLOCKWISE)
```

| Option | Meaning |
|---|---|
| `on` | Port `A`, `B`, `C` or `D` (see [The XRP robot](#/hardware)) |
| `with forward` | The turning direction that counts as **positive**. If the motor is mounted backwards, use `counterclockwise` |

### Encoder of another motor {#encoder-de-otro-motor}

@block pyb_setup_encoder

```python
right_motor.set_encoder(2535, True)    # 2535 counts per revolution, reversed encoder
```

Only for motors that **are not the XRP ones** (for example, a Yahboom TT). It goes in `set up`, **after** the block of the motor it refers to. The XRP motors do not need it (585 counts per revolution).

| Option | Meaning |
|---|---|
| `counts/turn` | Encoder counts per revolution of the output shaft (measured with `probar_encoder.py`; Yahboom: about 2535 measured, although the datasheet gives 2340) |
| `counts up` / `counts down (reversed)` | Choose `counts down` if, with positive power, the counts **go down** (the test program says `REVERSA`) |

If after this the robot goes **backwards**, change `with forward` of the motor to `counterclockwise`. More in [The XRP robot](#/hardware/otros-motores-por-ejemplo-tt-con-encoder).

### Acceleration forward and backward {#aceleracion-hacia-adelante-y-hacia-atras}

@block pyb_setup_drive_accel

```python
drive_base.settings(straight_acceleration=(800, 800), reverse_acceleration=(800, 800))
```

The robot uses only the values that apply according to the direction. It goes in `set up`, **after** the base block. Why and when to use it: [Drive base](#/drivebase/arrancar-y-frenar-por-separado).

### Gyroscope factor {#factor-del-giroscopio}

@block pyb_setup_gyro_scale

```python
hub.imu.set_scale(0.9955)    # 1 = no correction
```

It corrects the gyroscope when the robot falls short (factor below 1) or overshoots (above 1) when turning. It goes in `set up`. How to measure it: [Calibrating the robot](#/calibrar).

### Line follower {#seguidor-de-linea}

@block pyb_setup_line

```python
drive_base.line_settings(line_left, line_right, speed=100, gain=0.8, deadband=8)
```

It is set **once** in `set up`, after the light sensors and the base: which sensor is the left one and which the right one, and the values to tune it. After that the follow line blocks only ask where along and how far ([Drive base](#/drivebase/follow-line)).

- `speed`: speed when following the line.
- `gain`: how much it turns according to what the sensors see. If the robot moves in a **zigzag**, lower it (or lower `speed`); if it **leaves the line on curves**, raise it.
- `deadband`: a sensor that sees less black than this counts as white.

### Drive base {#base-de-traccion}

@block pyb_setup_drivebase

```python
drive_base = DriveBase(left_motor, right_motor, 60, 155)
```

| Option | Meaning |
|---|---|
| `left`, `right` | The two wheel motors |
| `wheel` | Wheel diameter in mm (standard XRP: 60) |
| `axle track` | Distance between the points where the wheels touch the ground, in mm (standard XRP: 155) |

On the XRP, XRPLib already reverses the left motor, so both base motors go in `clockwise`.

### Distance sensor {#sensor-de-distancia}

@block pyb_setup_distance

```python
distance_sensor = UltrasonicSensor()
```

### Light sensor (line) {#sensor-de-luz-linea}

@block pyb_setup_light

```python
left_sensor = LightSensor(Side.LEFT, black=14, white=87)
```

`on` chooses the side: `left` or `right` (the XRP board has no center sensor).

`black` and `white` are what **that sensor** reads on your black and on your white. With them, 0 is your line and 100 is your floor on both sensors, even if one reads differently from the other or the mat changes. You measure them with the `calibrar_sensor_linea.py` program ([Sensors](#/sensors/calibrar-los-sensores-de-linea)). If you leave 0 and 100, nothing is corrected.

### Color sensor {#sensor-de-color}

@block pyb_setup_color

```python
color_sensor = ColorSensor(bus=0, gain=16, integration=50,
                           white=(112, 93, 54, 253), black=(11, 7, 4, 21))
```

It is the TCS34725 sensor (the Adafruit 1334 or the MATRIX Color V3), connected over Qwiic. The values in the block are **the same** as those of `ColorSensor(...)` in Python.

- `on`: the connector. `Qwiic 0` is the one on IO5 (clock) and IO4 (data); `Qwiic 1` is the one on IO39 and IO38, which it shares with the gyroscope. If you have two sensors, put one on each connector (both have the same I2C address).
- `gain` and `integration`: sensitivity (1x, 4x, 16x, 60x) and milliseconds per measurement. With more gain it sees objects farther away: at 1 cm 1x is enough; at 2-3 cm try 16x.
- `white` and `black`: one box each, in the Python format `(r, g, b, c)`, for example `(634, 504, 300, 1389)`: what **that sensor** reads on your white and your black, with the sensor already in its place. You can paste there what `probar_color.py` gives you. You measure them with `probar_color.py` ([Sensors](#/sensors/sensor-de-color)). All 0 = not calibrated (factory values, valid only with the sensor looking down at 1 cm).

### Run mode {#modo-de-ejecucion}

@block pyb_setup_runmode

```python
run_with_button(main, repeat=True)    # default: the button starts, stops and repeats
run_task(main())         # "once, when RUN is pressed": runs once when you press Upload
```

Without this block, the program runs **with the XRP button**. Choose `once, when RUN is pressed` if you want the program to run only once when you press **Upload** in the editor, and the button only to stop it.

### Stopwatch {#cronometro}

@block pyb_setup_watch

```python
watch = StopWatch()
```

## program {#program}

@block pyb_program

It marks where the instructions start. In the generated Python everything that hangs from this block ends up inside `async def main():`, and at the end `run_with_button(main, repeat=True)` is added: the program **waits for the XRP button** (see [Starting with the button](#/hub/empezar-detener-y-repetir-con-el-boton)).

The robot (`hub = XRPHub()`) is created by itself; there is no block for that.

## Loose blocks {#bloques-sueltos}

Blocks that do not hang from `program` or from a custom task **do not run**. If you do not see the robot move, check that they are attached.

## Programs without `set up` {#programas-sin-set-up}

If the work area has neither `set up` nor `program`, the editor generates the Python of the loose blocks as XRPCode did before (mode compatible with the original XRP blocks).
