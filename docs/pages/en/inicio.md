# SideCore

Pybricks-style blocks for the XRP robot.

This documentation is for **SideCore**, a **fork of XRPCode** (the web editor of the XRP robot) that adds:

- **Blocks that look and work like the Pybricks ones**: `set up`, `program`, `drive base drive straight`, `motor run at … by …`, `multitask until all done`, etc.
- **A Python library, `pybricks_xrp`**, that makes those blocks work on the XRP: motors with accelerating and braking trajectories, a drive base with an optional gyroscope, and `multitask`.
- **A Python view** (the **Blocks | Python** switch, or the `</>` button of the editor) to see the code the blocks generate, and an editable copy if you want one.
- **A renewed editor**: light or dark theme, a sidebar that hides files and console, and a warning when the library on the robot is old.

> **Tested on a single real robot.** On it, a run of 90 chained moves ended less than 4 mm from the start ([how we got there](#/precision)). Every robot needs its own values: before using it in a competition, follow the [calibration](#/calibrar) guide.

## How it works {#como-funciona}

```text
Blocks  →  "Pybricks-style" Python  →  pybricks_xrp.py  →  XRPLib  →  XRP motors and sensors
(editor)      (</> panel)             (in the robot's /lib)  (factory)
```

The names you see in the Python (`DriveBase`, `Motor`, `multitask`, `run_task`…) **do not exist on the factory XRP**: we wrote them in `pybricks_xrp.py`. That library uses XRPLib only for the basics (reading encoders, giving power to a motor, reading the gyroscope and the sensors) and does the motion control itself. The details are in [Differences from Pybricks and XRPLib](#/diferencias).

## Where to start {#por-donde-empezar}

1. [Installation](#/instalar): open the editor and upload the library to the robot (only once).
2. [The XRP robot](#/hardware): which connector is each port.
3. [Your first program](#/primer-programa): move forward and turn with blocks.
4. Then, the blocks by topic: [drive base](#/drivebase), [motors](#/motors), [sensors](#/sensors), [wait and multitask](#/wait-multitask).

## What is and is not included {#que-incluye-y-que-no}

| Included | Not included (yet) |
|---|---|
| Motors with encoder (4 ports) and servos | Reading the position of a servo |
| Drive base with and without the gyroscope | Bluetooth, remote control, light matrix |
| Distance sensor, line sensors and **color sensor** (TCS34725 or the MATRIX one, over Qwiic) | Blocks for `move_by` and the battery (Python only) |
| `multitask`, custom tasks, stopwatch | |
| XRP button as the stop button | |

The full list is in the [Python reference](#/api).
