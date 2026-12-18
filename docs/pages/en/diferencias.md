# Differences from Pybricks and XRPLib

The Python looks like Pybricks, but **underneath it is something else**. These differences matter when you have to explain why the XRP does not behave exactly like a LEGO robot.

## With Pybricks {#con-pybricks}

| | Pybricks | This library |
|---|---|---|
| Where the control runs | In the hub firmware, in C, every 5 ms | In MicroPython on top of XRPLib, every 10 ms |
| Motors | LEGO motors with an absolute encoder and a known physical model | XRP motors with a relative encoder; their model is not known |
| Motor control | Trajectory + model + observer + PID | Trajectory + PID with feedforward (simpler) |
| Multitask | In the interpreter, with `async` | MicroPython `asyncio` (cooperative) |
| Position at start | The absolute encoder gives the real angle of the shaft | The angle starts at 0 when the `Motor` is created |
| `load()` | Torque in mNm | Percentage of power |
| `stalled()` | By torque and speed | By maximum power and almost zero speed |
| Color sensor and others | Yes | The color sensor works through a TCS34725 over Qwiic (not built into the XRP); other Pybricks sensors do not exist |
| Calibration | From the factory | You do it yourself ([Calibrating the robot](#/calibrar)) |

What **does not change** for the programmer: the names of the classes and functions, the order and meaning of the parameters, `then`/`wait`, positive turning to the right and the way `multitask` is used.

### What this means in practice {#lo-que-esto-significa-en-la-practica}

- **Do not expect the precision of a LEGO motor.** The XRP motors have no absolute encoder and their play and wear are those of any general-purpose gearmotor. What the library can give is a smooth trajectory and a repeatable control; the final precision depends on the robot.
- **There is no absolute encoder**: if you switch the robot off with the arm raised, on power-up the angle goes back to 0 and it does not know. Find the zero with `run_until_stalled`.

## With XRPLib {#con-xrplib}

XRPLib is the factory library of the XRP. **You can keep using it** on the same robot, even inside a block program, and for simple tasks it is simpler:

| | XRPLib | `pybricks_xrp` |
|---|---|---|
| Units | cm and effort (−1 to 1) | mm, °, °/s |
| Movement | `drivetrain.straight(20, 0.5)`: waits until it finishes | `await drive_base.straight(200)` |
| Doing two things at once | No | `multitask` |
| Controlled acceleration | No | Yes |
| `then` (hold, brake, release) | No | Yes |
| Servos | Yes | Yes |
| Blocking functions | Yes (`time.sleep`) | **Forbidden** (use `await wait`) |

> **Careful**: **do not mix the two ways on the same motors** in the same program. While `pybricks_xrp` controls a motor, XRPLib must not give it movement commands. The same goes for the servos.

## With the original XRPCode blocks {#con-los-bloques-originales-de-xrpcode}

The Pybricks palette **replaces** the original XRP palette in the editor. An old program made with the original blocks still generates its Python, but those blocks no longer appear in the palette to add them.
