# Python reference

Everything `pybricks_xrp` offers. It is imported with one line and brings all the names:

```python
from pybricks_xrp import *
```

Functions marked `async` are used with `await`. Arguments with `=` are optional.

## Constants {#constantes}

| Name | Values |
|---|---|
| `Port` | `A`, `B`, `C`, `D` (the 4 XRP motors) |
| `Direction` | `CLOCKWISE` (1), `COUNTERCLOCKWISE` (−1) |
| `Stop` | `COAST` (loose), `BRAKE` (braked), `HOLD` (held), `NONE` (no braking), `COAST_SMART` (same as `COAST`) |
| `Button` | `CENTER` |
| `Side` | `LEFT`, `RIGHT`, `MIDDLE` |
| `Color` | `NONE`, `RED`, `ORANGE`, `YELLOW`, `GREEN`, `CYAN`, `BLUE`, `VIOLET`, `MAGENTA`, `WHITE`, `BLACK` |

## `Motor(port, positive_direction=Direction.CLOCKWISE, gears=None, reset_angle=True, counts_per_rev=None, reverse_encoder=False)` {#motor-port-positive-direction-direction-clockwise-gears-none-reset-angle-true-counts-per-rev-none-reverse-encoder-false}

| Method | Description |
|---|---|
| `angle()` | Angle in °. |
| `speed()` | Speed in °/s (the Pybricks averaging window is ignored). |
| `load()` | Current effort, in % of power (not mNm). |
| `stalled()` | `True` if it is blocked. |
| `done()` | `True` when the maneuver finished. |
| `reset_angle(angle=0)` | Sets the current angle. |
| `stop()`, `brake()`, `hold()` | Release, brake, hold. |
| `dc(duty)` | Direct power, −100 to 100 %. |
| `run(speed)` | Turns without stopping at °/s (does not wait). |
| `async run_angle(speed, rotation_angle, then=Stop.HOLD, wait=True)` | Turns that angle. |
| `async run_target(speed, target_angle, then=Stop.HOLD, wait=True)` | Goes to an absolute angle. |
| `async run_time(speed, time, then=Stop.HOLD, wait=True)` | Turns for `time` ms. |
| `async run_until_stalled(speed, then=Stop.COAST, duty_limit=None)` | Turns until it blocks; returns the angle. |
| `track_target(target_angle)` | Follows an angle continuously. |
| `set_encoder(counts_per_rev=None, reverse=False)` | Configures the encoder of a motor that is not an XRP one (counts per revolution and counting direction). The angle goes back to 0. |
| `async calibrate()` | Measures the maximum speed at 100 % and leaves `control.max_speed` at 90 %. With the robot lifted. If the motor barely turns (< 100 °/s) it changes nothing. Returns the measured speed. |

`Motor.control` has:

| Method | Parameters | Default |
|---|---|---|
| `limits(speed=, acceleration=, torque=)` | °/s, °/s², % of power | 1000, 2000, 100 |
| `pid(kp=, ki=, kd=)` | gains | 0.012; 0.04; 0.0016 |
| `target_tolerances(speed=, position=)` | °/s, ° | 50, 3 |
| `stall_tolerances(speed=, time=)` | °/s, ms | 20, 200 |

Without arguments, each method returns the current values.

## `DriveBase(left_motor, right_motor, wheel_diameter, axle_track)` {#drivebase-left-motor-right-motor-wheel-diameter-axle-track}

| Method | Description |
|---|---|
| `async straight(distance, then=Stop.HOLD, wait=True)` | Moves forward `distance` mm. |
| `async turn(angle, then=Stop.HOLD, wait=True, absolute=False)` | Turns `angle` ° (right is positive); `absolute=True` turns to that heading. |
| `async arc(radius, angle=None, distance=None, then=Stop.HOLD, wait=True)` | Curve. Positive radius: to the right. Give `angle` **or** `distance`. |
| `async curve(radius, angle, then=Stop.HOLD, wait=True)` | Same as `arc(radius, angle=...)`. |
| `async move_by(dx, dy, then=Stop.HOLD)` | Goes to a point (mm): turns and drives. |
| `drive(speed, turn_rate)` | Moves without stopping at mm/s and °/s (does not wait). |
| `await until_line(speed=None, side=Side.MIDDLE, then=Stop.HOLD, threshold=50)` | Drives straight until it sees the line. |
| `drive_arc(radius, speed)` | Curve without stopping, radius in mm (positive: to the right). |
| `line_settings(left, right, speed=100, gain=0.8, deadband=8)` | Configures the line follower (in `set up`). |
| `await follow(distance=None, side=Side.MIDDLE, then=Stop.HOLD)` | Follows the line; without a distance, without stopping. `side`: `MIDDLE`, `LEFT` or `RIGHT` (edge). |
| `start_line(side=Side.MIDDLE)` | Follows the line without stopping; `stop()` stops it. |
| `stop()`, `brake()`, `hold()` | Release, brake, hold the base. |
| `distance()`, `angle()` | Distance (mm) and angle (°) since the last `reset`. |
| `state()` | `(distance, speed, angle, turn rate)`. |
| `reset(distance=0, angle=0)` | Sets values. **Stops the base.** |
| `settings(straight_speed=, straight_acceleration=, turn_rate=, turn_acceleration=, reverse_acceleration=)` | Speeds and accelerations; without arguments it returns the four. Each acceleration can be a number or `(start, brake)`. `reverse_acceleration` are the own values for going backwards. |
| `use_gyro(use_gyro)` | `True` uses the gyroscope. |
| `done()`, `stalled()` | Maneuver finished; wheels blocked. |

## Sensors {#sensores}

| Class | Method | Description |
|---|---|---|
| `UltrasonicSensor(port=None)` | `distance()` | Distance in mm. |
| `ColorSensor(bus=0, gain=1, integration=50, white=None, black=None, scl=None, sda=None)` | `color()`, `reflection()`, `rgb()`, `hsv()`, `raw()`, `detectable_colors(colors)`, `calibrate(white, black)`, `calibrate_white()`, `calibrate_black()` | TCS34725 color sensor over Qwiic (`bus` 0 = Qwiic 0, 1 = Qwiic 1). `color()` gives a `Color` (includes `Color.BLACK`; `Color.NONE` if it does not recognize it). `rgb()` and `reflection()` go from 0 to 100 with the calibration; `hsv()` gives (hue 0-359, saturation, brightness). `white` and `black` are `(r, g, b, c)`. |
| `LightSensor(side=Side.LEFT, black=0, white=100)` | `reflection()`, `raw()`, `calibrate(black, white)` | Reflected light: 0 (black) to 100 (white), corrected with what that sensor reads on your black and your white. `raw()` is the uncorrected reading. Only `Side.LEFT` and `Side.RIGHT`. |
| `StopWatch()` | `time()`, `pause()`, `resume()`, `reset()` | Stopwatch in ms. |

## `Servo(port)` {#servo-port}

`port`: `Port.S1` to `Port.S4`. Angles from 0 to 200°.

Movements accept `then=` (`Stop.HOLD`, `Stop.BRAKE` and `Stop.NONE` leave it held; `Stop.COAST` releases it on arrival) and `wait=`.

| Method | Description |
|---|---|
| `await run_target(speed, target_angle, then=Stop.HOLD, wait=True)` | Goes to the angle at `speed` °/s. With `speed=0` it jumps and waits according to `SERVO_SPEED`. |
| `await run_angle(speed, rotation_angle, then=Stop.HOLD, wait=True)` | Turns from the last angle sent. |
| `await run_time(speed, time, then=Stop.HOLD, wait=True)` | Moves at `speed` °/s (signed) for `time` ms; stops at the limits. |
| `run(speed)` | Moves at `speed` °/s without waiting, until the limit or another command. |
| `track_target(target_angle)` | Jumps to the angle instantly, without waiting. |
| `hold()` / `brake()` | Stops and keeps pushing at the current angle. |
| `stop()` | Releases it (no force). |
| `reset_angle(angle)` | Tells where the servo is, without moving it; the first movement starts smoothly. |
| `angle()` | Last angle sent (the servo does not measure its position). |
| `speed()` | °/s it is moving at now (0 if still). |
| `done()` | `True` if it is not moving. |

## `XRPHub()` {#xrphub}

| Attribute | Methods |
|---|---|
| `hub.imu` | `heading()` (continuous °, goes up to the right), `reset_heading(angle=0)`, `set_scale(factor)` (corrects the scale, at the start of the program) |
| `hub.buttons` | `pressed()` → set with `Button.CENTER` if pressed; `async wait_for_press()` waits for a press (and release) without the button stopping the program |
| `hub.light` | `on(color=Color.WHITE)`, `off()` |
| `hub.speaker` | `async beep(frequency=500, duration=100)` |
| `hub.battery` | `voltage()` in mV |
| `hub.system` | `set_stop_button(button)`; `None` turns off the stop button |

## Functions {#funciones}

| Function | Description |
|---|---|
| `async wait(time)` | Waits `time` ms **without blocking** the other tasks. |
| `async multitask(*tasks, race=False)` | Runs several tasks at once; returns the list of results. `race=True`: ends with the first one and cancels the rest. |
| `run_task(task)` | Runs the main program **once**, stops everything at the end and when the button is pressed. It cannot be nested. |
| `run_with_button(main, led=True)` | Program controlled with the XRP button: it **starts** when pressed, **stops** when pressed again and **runs again** with another press. When the program ends by itself, it ends too (with `repeat=True` it waits for the button again). `main` is the `async` function, without parentheses. See [Hub](#/hub/empezar-detener-y-repetir-con-el-boton). |
| `stop_program()` | Ends the program (`raise SystemExit`). |

## Module constants {#constantes-del-modulo}

| Name | Value | What for |
|---|---|---|
| `LOOP_MS` | 10 | Period of the motor control, in ms. |
| `XRP_COUNTS_PER_REV` | 585 | Counts per revolution that XRPLib assumes for the XRP motor. With `Motor(counts_per_rev=...)` it is corrected for other motors ([The XRP robot](#/hardware/otros-motores-por-ejemplo-tt-con-encoder)). |
| `HEADING_SIGN` | −1 | Gyroscope direction ([Calibrating](#/calibrar)). |
| `SERVO_SPEED` | 400 | °/s a servo is assumed to take when it jumps at once (to wait for it to arrive). |
| `GYRO_SCALE` | 1.0 | Multiplies the gyroscope heading to correct its scale error ([Calibrating](#/calibrar/el-cuadrado-no-cierra-no-vuelve-al-punto-de-partida)). |

## What is not there {#lo-que-no-esta}

- Bluetooth, remote control, light matrix, `Remote`, `Ble`.
- `maybe_async`, `run_task()` without arguments, `Motor.model`.
- Measuring the motor current. `load()` is the percentage of power, not the torque.
