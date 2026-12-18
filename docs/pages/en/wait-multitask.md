# Wait and multitask

**Multitask** is what lets you do two things at once: drive while an arm moves, follow a line while a gripper closes, etc. It works the same as in Pybricks.

## Wait {#esperar}

@block pyb_wait

```python
await wait(1000)    # 1000 ms
```

@block pyb_wait_until

```python
while not (distance_sensor.distance() < 150):
    await wait(10)
```

`wait until` waits for the condition to be true. While it waits, **the other tasks keep going**.

@block pyb_wait_forever

```python
while True:
    await wait(1000)
```

It stays here forever. It is useful at the end of a task that must not end.

## Repeat forever {#repetir-para-siempre}

@block pyb_forever

```python
while True:
    ...
```

It repeats its blocks without ending. Inside the loop the editor adds an automatic `await wait(0)` so the other tasks can run (see below, [how it works](#/wait-multitask/como-funciona)).

## multitask {#multitask}

@block pyb_multitask

```python
async def _task_1():
    await drive_base.straight(300)
    await drive_base.turn(90)

async def _task_2():
    await move_arm()

await multitask(_task_1(), _task_2(), race=False)
```

It runs several branches **at the same time**. The `+` and `−` buttons of the block add or remove branches (from 2 to 6). The menu chooses when it ends:

| Option | Python | It ends when… |
|---|---|---|
| `all` | `race=False` | **all** the branches end |
| `one` | `race=True` | **the first one** ends; the others are **cancelled** |

When a branch is cancelled, **the motors it was moving stop** (they are left loose). That way, "drive until you see an obstacle" is done with `one`: one branch drives, another waits for the obstacle.

> **Important**: inside a branch, the blocks run **one after another**, as always. What runs in parallel are the branches with each other. Do not put **two branches moving the same motor**: they fight over it.

## Custom tasks {#tareas-propias}

@block pyb_task

@block pyb_call

Every task has an **icon** (click the drawing on the left to choose it) and its `call` block shows the same one, to tell them apart at a glance. It also has a **color** (the circle next to the name): the `call` takes the color of the task it calls, and changes when you choose another in its menu. If you change the name of the task, its `call` blocks change with it.

A `my task` block is a **function**: a named group of blocks you can reuse. It is placed loose in the work area (not inside `program`), with its name and its blocks. With `call` you run it anywhere, also as a branch of a `multitask`.

```python
async def move_arm():
    await arm.run_angle(500, 180)
    await arm.run_angle(500, -180)

# ...
await move_arm()                                       # call
await multitask(drive_base.straight(400), move_arm())  # call inside multitask
```

### Example: arm while driving {#ejemplo-brazo-mientras-avanza}

@example multitask_brazo.py

## How it works {#como-funciona}

The whole program uses Python's `async` and `await`. This is **cooperative multitasking**: there are no threads. Every task runs until it reaches an `await` (a wait) and then gives the turn to the others. The robot seems to do everything at once because each turn lasts a fraction of a millisecond.

Two important rules:

1. **Never use `time.sleep()` or `sleep_ms()`**: they stop **everything**, including the motor control, and the robot is left without correcting. Always use `await wait(...)`.
2. **A loop in Python must have an `await` inside.** The `repeat`, `forever` and `repeat while/until` blocks already add `await wait(0)` by themselves. If you write a `while` by hand without `await`, the program freezes.

> **Careful**: if an `async` function is called without `await` and without `multitask`, it does not run, and you may not see any error. The blocks already do it right; the problem only appears when writing Python by hand.

### Variables inside tasks {#variables-dentro-de-tareas}

If a variable is used in `program` and in a task, the editor adds `global name` in each function so they share the same value.

### How "simultaneous" it is {#cuanto-a-la-vez-es}

The motor control runs every **10 ms**, shared among all the tasks. If a task takes a long time doing a heavy calculation without giving the turn, all the others wait. For a competition robot, when there are many tasks, measure whether the line following is still smooth ([Calibrating the robot](#/calibrar)).

## Example: tasks with travel {#ejemplo-tareas-con-carrera}

@example hasta_obstaculo.py
