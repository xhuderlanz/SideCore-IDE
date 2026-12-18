# Motors

The **mechanism** motors (arm, gripper, roller) are used with the blocks on this page. They are declared in [`set up`](#/setup) with their port (`A` to `D`).

All motors use **degrees** (°) as the unit: angles in °, speeds in °/s. The XRP encoders measure the position, so the motor can go to an exact angle and hold it.

## Moving the motor {#mover-el-motor}

The `run at … ` block changes shape according to the menu. They all use a **speed** in °/s; with a **negative** speed the motor turns the other way.

### by (an angle) {#by-un-angulo}

@block pyb_motor_run angle

```python
await arm.run_angle(500, 360, then=Stop.HOLD)
```

It turns that angle **from where it is** and stops. With `360` it makes one revolution.

### towards (to an angle) {#towards-hasta-un-angulo}

@block pyb_motor_run target

```python
await arm.run_target(500, 90, then=Stop.HOLD)
```

It goes **to** the given absolute angle (taking the last `reset angle` as 0). The direction is chosen by itself depending on where the motor is, and the speed is always taken as positive. It does not go around "the other way": from 350° to 10° it goes back 340°.

### forever (without stopping) {#forever-sin-parar}

@block pyb_motor_run forever

```python
arm.run(500)     # without await: it keeps turning
```

It starts turning at that speed and **the program goes on**. You have to stop it with `stop`.

### for (a time) {#for-un-tiempo}

@block pyb_motor_run time

```python
await arm.run_time(500, 1000, then=Stop.HOLD)   # 1000 ms
```

### to end stop (until the stop) {#to-end-stop-hasta-el-tope}

@block pyb_motor_run stalled

```python
angle = await arm.run_until_stalled(200, then=Stop.COAST, duty_limit=50)
```

It turns until the motor **stalls** (hits a stop or a part) and then it stops. It returns the angle where it got stuck. `with power limit` lowers the maximum power (in %) so the mechanism is not forced. It is the way to **find the zero** of an arm: raise it to the stop and do `reset angle`.

### then {#then}

The same as in the [drive base](#/drivebase): `hold` holds the motor in its position, `brake` brakes it, `coast` leaves it loose and `continue` does not brake it.

## Stopping {#detener}

@block pyb_motor_stop

```python
arm.hold()     # hold
arm.brake()    # brake
arm.stop()     # release (coast)
```

## Direct power (without control) {#potencia-directa-sin-control}

@block pyb_motor_dc

```python
arm.dc(50)     # 50 % power, without encoder or speed control
```

## Measuring {#medir}

@block pyb_motor_reset_angle

@block pyb_motor_measure

```python
arm.angle()        # current angle (°)
arm.speed()        # speed (°/s)
arm.load()         # effort the motor is making (% of power)
arm.stalled()      # True if it is blocked
arm.done()         # True when the maneuver finished
arm.reset_angle(0)
```

> **Careful**: `load()` is not the Pybricks torque in mNm: it is the **percentage of power** the control is giving the motor. It is useful to detect effort, not to measure force.

## Configuring limits {#configurar-limites}

@block pyb_motor_configure speed

```python
arm.control.limits(speed=800, acceleration=2000, torque=60)
```

| Block option | Parameter | Default |
|---|---|---|
| `maximum speed` | `speed` (°/s) | 1000 |
| `acceleration` | `acceleration` (°/s²) | 2000 |
| `maximum power` | `torque` (% of power) | 100 |

> **Important**: the **1000 °/s is an estimate**, not a measurement of your motor. If it is higher than the real speed, the movements do not reach the requested speed and the control loses precision. Measure it with `await motor.calibrate()` (see [Calibrating the robot](#/calibrar)).

## Servos {#servos}

Servos go on the XRP **S1 to S4** connectors (the beta version only has S1 and S2), not the motor ones. Declare it in `set up`:

@block pyb_setup_servo

```python
gripper = Servo(Port.S1)
```

### Moving a servo {#mover-un-servo}

The servo blocks work like the motor ones: `towards`, `by`, `forever` and `for`, with `then`.

@block pyb_servo_run target

@block pyb_servo_run angle

@block pyb_servo_run forever

@block pyb_servo_run time

```python
await gripper.run_target(180, 90)                    # go to 90° at 180 °/s and stay there
await gripper.run_angle(180, -30, then=Stop.COAST)   # lower 30° and release it
gripper.run(60)                                      # move at 60 °/s; the program goes on
await gripper.run_time(-90, 500)                     # lower at 90 °/s for half a second
await gripper.run_target(0, 0)                       # 0 °/s: jumps at once
```

- `towards` goes **to** that angle; `by` turns that angle from the last one sent (negative: to the other side).
- `forever` (`run`) keeps moving **without waiting** until it reaches the limit (0 or 200°), or until a `stop` block or another movement.
- `for` (`run_time`) moves for that time. If it reaches the limit before, it stays there until the time passes.
- `then`:
  - **hold** or **brake**: on arrival it stays pushing at that angle. A servo has no passive brake, so both do the same.
  - **coast**: on arrival it releases it.
  - **continue**: the same as hold.
- Angles go from **0 to 200°**. Many servos only turn up to 180: test the ends carefully, because a servo pushing against its stop gets hot.
- With a speed, the servo moves smoothly, in 20 ms steps. With **0 °/s** it jumps at once, and the block waits for the time a common servo takes to arrive (about 400 °/s).
- The **first** movement of each servo jumps, because the servo does not say where it is, and it waits half a second. `by`, `forever` and `for` take it to 90° first. To avoid that jump use `it is now at` (below).

> **Careful**: a servo **does not measure its position**. `angle()` returns the last angle sent, not where it really is. If something blocks it, the program does not find out.

### Stopping, holding and releasing {#parar-sujetar-y-soltar}

@block pyb_servo_stop

@block pyb_servo_track

@block pyb_servo_reset_angle

@block pyb_servo_angle

```python
gripper.hold()            # stop and keep pushing (brake() does the same)
gripper.stop()            # release it: it stops pushing (coast)
gripper.track_target(45)  # jump to 45° instantly, without waiting (for a loop)
gripper.reset_angle(90)   # "it is now at 90°": does not move it; the next movement starts smoothly
gripper.angle()           # last angle sent
gripper.speed()           # °/s it is moving at now (0 if still)
gripper.done()            # True if it has finished moving
```

When the program ends or is stopped, the servos are left **loose**, like the motors. With [multitask](#/wait-multitask) you can move a servo while the robot drives. In Python `wait=False` also works. A `hold` or `stop` from another task cuts the movement that was being waited for.

## Python only {#solo-en-python}

```python
arm = Motor(Port.C, Direction.CLOCKWISE, gears=[12, 36])   # gears: 12 teeth drive one of 36
arm.control.pid(kp=0.012, ki=0.04, kd=0.0016)              # control gains
arm.control.target_tolerances(speed=50, position=3)        # when it counts as "arrived"
arm.control.stall_tolerances(speed=20, time=200)           # when it counts as "stuck"
await arm.calibrate()                                       # measures the maximum speed (lift the robot)
arm.track_target(90)                                        # follows an angle continuously
```

`gears` accepts a list of two numbers (`[driver, driven]`) or a list of pairs for several stages, and makes `angle()` and the speeds be measured at the **output shaft**.

## Example: arm and gripper {#ejemplo-brazo-y-pinza}

@example tareas_con_carrera.py
