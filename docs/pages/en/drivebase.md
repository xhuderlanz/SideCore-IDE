# Drive base

The drive base (`DriveBase`) moves both wheels at once to go straight, turn or make curves. You [declare it in `set up`](#/setup) with the wheel diameter and the distance between the wheels.

## Conventions {#convenciones}

- **Distances** in millimeters (mm); **angles** in degrees (°).
- **Positive turn = to the right** (clockwise seen from above), as in Pybricks.
- Speeds are in mm/s and °/s.

## Moving a distance or an angle {#moverse-una-distancia-o-un-angulo}

These blocks do a **maneuver**: they accelerate, keep a constant speed and brake. With the menu mode you choose the type of maneuver:

### straight {#straight}

@block pyb_drive_move straight

```python
await drive_base.straight(250, then=Stop.HOLD)
```

Moves forward `distance` mm. A negative distance goes backwards.

### straight with gyro / straight without gyro {#straight-with-gyro-straight-without-gyro}

@block pyb_drive_move straight_gyro

```python
drive_base.use_gyro(True)     # without gyro: use_gyro(False)
await drive_base.straight(250, then=Stop.HOLD)
```

The same straight line, but turning the [gyroscope](#/drivebase/giroscopio) on or off first. The gyro **stays that way** for the following movements, just like with the `use gyro` block.

> **Change the type of movement with one click.** In the block menu (`straight ▾`) you can switch between `straight`, `straight with gyro`, `straight without gyro` and `follow line` (with the gyro, `straight` uses whatever the `use gyro` block set; the other two turn it on or off) without losing the distance, the `then` or the other values. It is useful to try the same stretch in several ways and keep the one that works best.

### turn by / turn to {#turn-by-turn-to}

@block pyb_drive_move turn

@block pyb_drive_move turn_to

```python
await drive_base.turn(90, then=Stop.HOLD)                 # turn 90° from where it is
await drive_base.turn(90, then=Stop.HOLD, absolute=True)  # turn UNTIL pointing at 90°
```

`turn by` turns that angle from the current position. `turn to` turns to an **absolute heading**: 0° is where the robot was pointing when the program started (or since the last `reset`).

### curve (arc) {#curve-arco}

@block pyb_drive_move arc_deg

@block pyb_drive_move arc_mm

```python
await drive_base.arc(100, angle=90)       # curve of radius 100 mm that turns 90°
await drive_base.arc(100, distance=250)   # curve of radius 100 mm that covers 250 mm
```

A **positive radius** gives a curve to the right; a **negative** one, to the left. A negative angle or distance goes backwards. You have to give the angle **or** the distance, not both.

### then: what happens at the end {#then-que-pasa-al-terminar}

| Option | Python | Effect |
|---|---|---|
| `hold` | `Stop.HOLD` | The robot stays held in its position (the motors resist). This is the normal one. |
| `brake` | `Stop.BRAKE` | Brakes and stays with the motors shorted. |
| `coast` | `Stop.COAST` | The motors are left loose. |
| `continue` | `Stop.NONE` | **Does not brake**: the next maneuver starts at the speed it had. Useful to chain straight lines without stopping. |

### Chained movements, without pauses {#movimientos-seguidos-sin-pausas}

When a straight line ends with `hold`, the program moves on to the next movement as soon as the wheels are almost in place (less than 5°, about 3 mm). A turn does finish adjusting before going on, so as not to lose heading, but it takes very little. You do not need to set anything. The error does not accumulate, because each movement starts from the point where the previous one should have ended. If no other movement comes, the robot finishes adjusting by itself.

Between a straight line and a turn the robot does slow to zero speed: it has to, to turn on the spot. To join a straight line and a turn without stopping, use a curve (`arc`) or `then=Stop.NONE` between stretches that go in the same direction.

### wait: finish or go on {#wait-terminar-o-seguir}

The maneuver blocks wait for the movement to finish (`await`). In Python you can pass `wait=False` so the program goes on while the robot moves; with blocks, use [multitask](#/wait-multitask).

```python
await drive_base.straight(400, wait=False)   # goes on immediately
# ... other things ...
while not drive_base.done():
    await wait(10)
```

## Moving without stopping {#mover-sin-parar}

### start at … and … {#start-at-and}

@block pyb_drive_start

```python
drive_base.drive(100, 0)    # 100 mm/s straight, without turning
```

It starts moving with a **speed** (mm/s) and a **turn rate** (°/s), and **keeps going** until you stop it. It is the basis of a line follower. Note that it has no `await`.

### stop {#stop}

@block pyb_drive_stop

```python
drive_base.stop()    # coast: loose wheels
drive_base.brake()
drive_base.hold()
```

It stops the base: `coast` leaves the wheels loose, `brake` brakes them and `hold` keeps them in place.

### follow line {#follow-line}

@block pyb_drive_move line

```python
await drive_base.follow(300, side=Side.MIDDLE, then=Stop.HOLD)
```

It follows a black line with the values of the [`line follower`](#/setup/seguidor-de-linea) in `set up`. In the block you only choose:

- **Where:** `on both sides` (one sensor on each side of the line), `by left edge` or `by right edge` (by that edge, with the sensor on that side).
- **How far:** the distance, or `forever`.
- **then:** what to do on arrival, as in `straight`.

First [calibrate the sensors](#/sensors/calibrar-los-sensores-de-linea). A line about 20 mm wide with the sensors 20 mm from its center is a good starting measurement.

Programs saved with the old `follow line` block (with sensors and gain inside) are converted when opened: their values move to a `line follower` in `set up`. `follow_line(left, right, distance, ...)` still works in Python.

### until line {#until-line}

@block pyb_drive_move until_line

```python
await drive_base.until_line(100, side=Side.MIDDLE, then=Stop.HOLD)
```

It drives straight until a sensor sees the line and then stops. It needs the [`line follower`](#/setup/seguidor-de-linea) block in `set up`, which says which sensors they are.

- **sensor:** `either` (the first one to see it), `left` or `right`.
- **at:** speed in mm/s; negative, backwards. Start with 100: the faster, the more it overshoots the line.
- A reading below 50 counts as a line (0 black, 100 white), so the sensors must be [calibrated](#/sensors/calibrar-los-sensores-de-linea).
- If there is no line, it keeps going: it stops with the robot's button.

## Moving without stopping (`forever`) {#mover-sin-parar-forever}

The second menu of the `drive` block chooses between `for` (a distance or an angle) and **`forever`**: the robot starts moving and the program **goes on**. To stop it, afterwards put a `wait until` (a sensor) or a `wait` (time) and then `drive base stop`.

```python
drive_base.drive(200, 0)              # straight
while not (distance.distance() < 100):
    await wait(0)
drive_base.stop()

drive_base.start_line(Side.MIDDLE)    # follow the line without stopping
await wait(3000)
drive_base.stop()
```

| Mode | With `forever` |
|---|---|
| straight (with or without gyro) | `drive(speed, 0)`; negative speed: backwards |
| turn | `drive(0, degrees_per_second)`; negative: to the left |
| curve | `drive_arc(radius, speed)` |
| follow line | `start_line(side)` |

`turn to` goes to a fixed heading and has no `forever`.

## Gyroscope {#giroscopio}

@block pyb_drive_use_gyro

```python
drive_base.use_gyro(True)
```

With `gyro`, turns and straight lines use the robot's gyroscope as well as the encoders, and wheel slip and drift are corrected. With `no gyro` only the encoders are used.

> **Careful**: the gyroscope angle is calculated by adding up readings, so it can drift little by little, especially in long programs. Keep the robot still when the program starts. Also, the direction of the angle (whether it goes up when turning right) has to be checked on your robot: see [Calibrating the robot](#/calibrar).

## Measuring {#medir}

@block pyb_drive_measure

```python
drive_base.distance()    # mm
drive_base.angle()       # degrees
drive_base.state()       # (distance, speed, angle, turn rate)
drive_base.done()        # True when the maneuver finished
drive_base.stalled()     # True if a wheel is blocked
```

The `get` menu also gives `speed` and `turn rate` (read from `state()`).

### reset {#reset}

@block pyb_drive_reset

```python
drive_base.reset(0, 0)
```

It sets the distance and the angle to the given values. **It also stops the base**, as in Pybricks 3.6.

## Configuring speed and acceleration {#configurar-velocidad-y-aceleracion}

@block pyb_drive_configure straight_speed

@block pyb_drive_configure turn_rate

```python
drive_base.settings(straight_speed=200, straight_acceleration=750, turn_rate=150, turn_acceleration=750)
```

| Block option | Parameter | Default value |
|---|---|---|
| `drive speed` | `straight_speed` | 200 mm/s |
| `drive acceleration` | `straight_acceleration` | 750 mm/s² |
| `drive start + brake` | `straight_acceleration=(start, brake)` | 750 and 750 mm/s² |
| `turn speed` | `turn_rate` | 150 °/s |
| `turn acceleration` | `turn_acceleration` | 750 °/s² |
| `turn start + brake` | `turn_acceleration=(start, brake)` | 750 and 750 °/s² |

Without parameters it returns the four values. The real speed never goes above the maximum speed of the motors ([Motors](#/motors)).

### Starting and braking separately {#arrancar-y-frenar-por-separado}

It is configured **only once in `set up`**, with values for going forward and backward. After that the program uses the normal movement blocks and the robot picks the right ones by itself.

@block pyb_setup_drive_accel

```python
drive_base.settings(straight_acceleration=(800, 800), reverse_acceleration=(800, 800))
await drive_base.straight(250)     # starts at 800 and brakes at 800 mm/s²
await drive_base.straight(-250)    # starts at 800 and brakes at 800 mm/s²
```

Each pair is `(start, brake)`. A single number sets the same acceleration for both.

**Start with the four values equal.** That way the robot reaches its maximum speed exactly halfway through the run and moves smoothly in both directions. With 800 everywhere, a run of 9 movements repeated 10 times ended less than 4 mm from the start, forward and sideways (measured with a ruler).

> **Clean the wheels before calibrating and before each round.** On that same run, with the same values and unclean wheels, the robot ended 15 to 20 mm to one side. Dust takes away grip and the robot slips when braking. Clean the caster wheel too.

It is useful when the robot has less grip in one direction. If the caster wheel and the weight are **in front of** the drive wheels, when **braking forward** and **starting backward** the weight goes onto the caster wheel and the drive wheels grip less. Soften those two moments first, and measure the others before raising them: braking hard also makes it slip.

Measured on a robot with Yahboom motors (battery and caster wheel in front), with the distance sensor, in 250 mm out-and-back straight lines. In each case, the rest of the run was very smooth (300 mm/s²):

| What was tested | Drift per repetition |
|---|---|
| Out `(1750, 800)` | 0.6 mm |
| Back `(800, 1750)` in one leg | 2.9 mm |
| Back `(800, 1750)` in two legs (150 + 100) | **9.2 mm** |
| Back `(800, 800)` in two legs | **0.2 mm** |

An out-and-back of the same length can be misleading, because the errors of the two directions cancel out. Also test with the return split into two legs. More in [Calibrating](#/calibrar).

> **Careful**: if in `program` you use `configure drive acceleration` or `drive start + brake`, that value replaces the one from `set up` **in both directions** from that moment on.

## Python only {#solo-en-python}

```python
await drive_base.move_by(300, 100)    # go to (dx, dy) mm: turns that way and drives in a straight line
```

It is measured on the playing field: the X axis is where the robot was pointing at the start and the Y axis is 90° to the left.

## Example: a square {#ejemplo-un-cuadrado}

@example cuadrado.py
