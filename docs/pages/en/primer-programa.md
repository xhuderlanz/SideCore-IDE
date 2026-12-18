# Your first program

We are going to make the robot move forward 250 mm and turn 90° to the right.

## 1. Set up the robot {#1-configurar-el-robot}

In the **Set up** category, drag the big `set up` block. It already comes with the two wheel motors and the drive base inside:

@block pyb_setup

If you drag it from the palette, `left motor` (port A), `right motor` (port B) and `drive base` with a 60 mm wheel and a 155 mm axle track come ready.

## 2. Start the program {#2-empezar-el-programa}

Drag the `program` block and below it put two blocks from the **Drive base** category:

@block pyb_program

@block pyb_drive_move straight

@block pyb_drive_move turn

The numbers are the default values: `straight for 250 mm` and `turn by 90 °`. You change them by clicking the white oval.

## 3. See the code {#3-ver-el-codigo}

Press **Python** in the **Blocks | Python** switch at the top (or the `</>` button at the bottom right of the editor, which opens it next to the blocks). It is the Python the blocks generated, read-only; **Create Python copy** makes a separate editable `.py`:

@example primer_programa.py

With the default mode, the last line the editor generates is `run_with_button(main, repeat=True)` instead of `run_task(main())`.

## 4. Run {#4-ejecutar}

Connect the XRP, upload the library if you have not done it yet ([Installation](#/instalar)), save with **File ▸ Save to XRP** and press the **Run** button at the top. **Then press the robot's button to start** (the LED on the board stays on while it waits). Press it again to stop it and once more to repeat the program. When the program ends by itself, the editor shows **Run** again. You can also stop it with **Stop** in the editor.

## What each part does {#que-hace-cada-parte}

- `await`: waits for the movement to finish before going on. The movement blocks already add it.
- `then=Stop.HOLD` (the `then hold` menu): at the end, the robot **stays held** in its position. With `coast` it would be loose; with `brake`, braked.
- `run_task(main())`: runs the program **once** and takes care of stopping the motors when it ends or when someone presses the button. (The blocks generate `run_with_button(main, repeat=True)` by default, which also waits for the button to start and, if you stop it with the button, to repeat: see [Starting with the button](#/hub/empezar-detener-y-repetir-con-el-boton). The examples in this documentation use `run_task` to run once.)

## Next steps {#siguientes-pasos}

- A square: [Drive base](#/drivebase).
- Move an arm while driving: [Wait and multitask](#/wait-multitask).
