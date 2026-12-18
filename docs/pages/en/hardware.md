# The XRP robot

## Motor ports {#puertos-de-motor}

The XRP has **four motor connectors with encoder**. In the blocks and in Python they are called `A`, `B`, `C` and `D`:

| Port | XRP connector | In XRPLib |
|---|---|---|
| `Port.A` | Left motor | motor 1 |
| `Port.B` | Right motor | motor 2 |
| `Port.C` | Motor 3 | motor 3 |
| `Port.D` | Motor 4 | motor 4 |

The drive base normally uses `A` and `B` (the wheel motors). `C` and `D` are for mechanisms: arms, grippers, rollers.

> **Important**: the robot **cannot tell** what is plugged in. A motor connector delivers power for a DC motor with an encoder; a servo connector delivers a PWM signal. If you plug a servo into a motor port it does not work and you can damage it, and a motor in a servo port will not turn. What decides is the physical connector and the class you use in the program.

## Servos {#servos}

The XRP also has **servo connectors** (up to four; the beta version only has two). They are different outputs, with other pins.

They are used with `Servo(Port.S1)` and the **Servos** category of the blocks ([Motors](#/motors/servos)). A servo does not measure its position: it only receives the angle it must go to. In the WRO Elementary category, servos count as motors.

## Sensors {#sensores}

| Sensor | In the blocks | In Python | Notes |
|---|---|---|---|
| Distance (ultrasound) | `distance sensor` | `UltrasonicSensor()` | Returns millimeters |
| Line (reflectance) | `light sensor` | `LightSensor(Side.LEFT, black=…, white=…)` | 0 = black, 100 = white; left and right (the board has no center sensor). Calibrate it with `calibrar_sensor_linea.py` |
| Color (TCS34725) | `color sensor` | `ColorSensor(bus=0, gain=1, integration=50, white=…, black=…)` | Over Qwiic. Adafruit 1334 or MATRIX Color V3. Calibrate it with `probar_color.py` |
| Gyroscope (IMU) | `get heading` | `hub.imu.heading()` | Built into the robot |
| User button | `button is pressed` | `hub.buttons.pressed()` | It is also the stop button |
| LED | `light on` | `hub.light.on(Color.RED)` | |
| Buzzer | `beep at … for …` | `await hub.speaker.beep(500, 100)` | |

## The button and the program {#el-boton-y-el-programa}

By default, programs made with blocks use **the XRP button for everything**: pressing it **starts** the program, pressing it again **stops** it, and another press **runs it again** from the beginning; when the program ends by itself, it ends for good ([Hub](#/hub/empezar-detener-y-repetir-con-el-boton)). With `run_task()` (single-run programs), **pressing the button stops the program**, just like the center button of a Pybricks hub: all the tasks are cancelled and the motors are left loose. The button is ignored until you release it after starting the program. To wait for the button in the middle of the program, use the `wait for button press` block ([Hub](#/hub/esperar-el-boton-dentro-del-programa)): while it waits, that button does not stop it.

> **Careful**: if you compete in WRO, check in that year's rules how your robot's start and stop button must be. This project does not guarantee that it complies.

## Other motors (for example TT with encoder) {#otros-motores-por-ejemplo-tt-con-encoder}

You can connect motors that are not the XRP ones, but **they are not interchangeable without adjustments**. Compare the manufacturers' data (the XRP figures come from the SparkFun motor datasheet and the Yahboom ones from its specification table):

| | XRP motor (SparkFun) | Yahboom TT with encoder |
|---|---|---|
| Gear ratio | 1:48.75 | 1:45 per the datasheet; **1:48.75 measured** |
| No-load speed at 6 V | 240 rpm | 355 rpm |
| Torque | 1 kg·cm (stall) | 1.2 kg·cm (rated) |
| Stall current | 0.7 A | 1.4 A |
| Encoder counts per revolution | **585** | **2535** measured (13 pulses × 4 × 48.75); the datasheet would give 2340 |
| Connector | 6-pin JST-SH (to be confirmed) | 6-pin PH2.0 |

What usually fails, from most to least likely:

1. **Different counts per revolution.** XRPLib assumes 585 counts per revolution. With about 2535, the robot thinks the wheel turns **four times more** than it really does: it stops at a quarter of the distance or of the turn. In the library it is fixed with `Motor(Port.C, counts_per_rev=2535)`. The real number is measured, not assumed: use the program below and then [check it with 10 revolutions](#/hardware/comprobar-con-10-vueltas).
2. **Encoder with the direction reversed.** If the counts go down when the motor turns forward, the control corrects the wrong way and the motor **runs away at full speed**. It is fixed with `Motor(Port.C, reverse_encoder=True)`. (`Direction.COUNTERCLOCKWISE` reverses the motor **and** the encoder at the same time, and does not fix this case.)
3. **Wiring.** Both motors have six wires, but the connectors are different and the risk is in **where pin 1 falls**. Manufacturer data:

   | Pin | Yahboom (PH2.0-6P, its page) | XRP motor (encoder board sheet) | XRP board *Motor R* connector (measured) |
   |---|---|---|---|
   | 1 | Encoder ground | G: encoder ground | GND |
   | 2 | Encoder phase A | H1: signal A | IO25 (encoder B of *Motor R*) |
   | 3 | Encoder phase B | H2: signal B | IO24 (encoder A of *Motor R*) |
   | 4 | Encoder power | V: encoder power (3.3 V or 5 V depending on the microcontroller) | 3V3 |
   | 5 | Motor + | M+ | MR− |
   | 6 | Motor − | M− | MR+ |

   The last column was measured by a person following the board traces to the connector; the GPIO names (IO24 = encoder A and IO25 = encoder B of *Motor R*) come from the SparkFun pin table. The other three connectors were not measured.

   **What it means.** Ground on pin 1 and power on pin 4 match on all three, and the 3.3 V of the XRP is within the range of the Yahboom encoder (3.3 to 5 V). On pins 2, 3, 5 and 6 the names appear crossed (A/B and +/−), but that only reverses the direction of turning and of counting, just like with the official motor. A **pin-to-pin** adapter (1 to 1, 2 to 2, ...) is electrically compatible. What changes is the counts per revolution and, possibly, the counting direction (points 1 and 2 above).

   A pin-to-pin adapter works **only if pin 1 ends up at the same end on both connectors**. If the connector is reversed, the encoder power falls on the motor and the other way around (1↔6, 2↔5, 3↔4), and the encoder or the board can be damaged. The SparkFun documentation calls the six-pin connectors *Motor L, Motor R, Motor 3 and Motor 4* and does not say which end is pin 1: confirm it on the board labels or in the schematic in the [SparkFun repository](https://github.com/sparkfun/SparkFun_XRP_Controller), and check the adapter with a multimeter (continuity) **before** applying power. The most direct test is `probar_encoder.py`: if the motor turns but the counts stay at 0, the problem is the encoder wiring.
4. **More current.** The Yahboom motor draws twice as much when it stalls. With AA batteries, a start or a stall can lower the voltage and restart the board. If the Shell shows the MicroPython start message in the middle of a test, that is the sign.
5. **Maximum speed not calibrated.** The Yahboom motor is faster (355 rpm ≈ 2130 °/s) than the library's estimate of 1000 °/s. After fixing the above, measure `max_speed` with `calibrate()` ([Calibrating the robot](#/calibrar)).

### Measuring the encoder {#medir-el-encoder}

@example probar_encoder.py

With the counts per revolution and the direction it measures, set up the motor:

- **With blocks:** in `set up`, after the motor block, add **`motor … encoder … counts/turn`** ([Set up and program](#/setup/encoder-de-otro-motor)).
- **In Python:** `tt = Motor(Port.C, counts_per_rev=2535, reverse_encoder=True)`, or after creating it, `tt.set_encoder(2535, True)`.

The program also measures the **approximate speed** (counts per second): with effort 0.5 a 355 rpm motor with 2535 counts per revolution gives about 7500 counts/s, while with 585 counts per revolution it would be about 1700. It is a more reliable check than turning the wheel by hand, which varies a lot from one test to the next.

With `REVERSA` in the test program, use the **reversed** encoder (`counts down` or `reverse_encoder=True`). If with that the robot goes **backwards**, also change the direction of the motor (`with forward: counterclockwise`): the encoder direction and the motor direction are fixed separately.

### Check with 10 revolutions {#comprobar-con-10-vueltas}

Turning a single revolution by hand gives an approximate number. To refine it, lift the robot, put a mark on the wheel at the top (at 12 o'clock) and ask for 10 revolutions:

```python
await left_motor.run_angle(180, 3600)
```

- If the mark **comes back to 12** after 10 revolutions, the number is right.
- If not, count the real revolutions: `correct counts = counts set × 10 ÷ real revolutions`. Example measured on a robot with Yahboom motors: with 2340 the wheel turned about 9.24 revolutions, and 2340 × 10 ÷ 9.24 ≈ 2534.

**A sign that the counts are wrong:** to get exact straight lines you have to put a diameter in `wheel` that is very different from the one you measure with the ruler. On that robot 56.7 mm was needed with a 61 to 62 mm tire; with the right counts 61.4 mm is enough. If you correct the counts, also correct `wheel`: the two numbers go together.

## Batteries {#baterias}

Data from the SparkFun documentation for the current XRP Controller:

| Item | Value |
|---|---|
| Power connector input (barrel jack) | **4.8 V minimum recommended, 11 V safe maximum** |
| Standard pack | 4 AA batteries, **up to 6 V** |
| Lithium batteries (LiPo, Li-ion, 18650) | **Not mentioned** in that documentation |
| Connector size and polarity | Not stated |
| Connector fuse | It exists (`BYP` jumper), but its value is not stated |
| `LOW VOLT` light | It is not a low-battery indicator: it comes on when the 5 V regulator does not have enough voltage |

### Two 18650 batteries in series {#dos-baterias-18650-en-serie}

Two cells in series give **7.4 V nominal, 8.4 V full and about 6 V almost empty** (at 3 V per cell). That range fits inside what the board accepts (4.8 to 11 V). But it is not a configuration SparkFun documents, so you have to take care of these things:

- **Polarity and connector.** The documentation does not state the connector size or which is the positive center. A reversed polarity can damage the board: **check with a multimeter** and use a cable with the right connector.
- **Deep discharge.** The board **does not cut** the consumption when a lithium cell is discharged too much, and the `LOW VOLT` light does not warn you. Use **cells with protection** (or a battery holder with a protection circuit) and do not drain them completely.
- **Charging.** Charge them with a charger suitable for Li-ion, not inside the robot.
- **Motors.** The official XRP motors are 4.5 to 9 V, and the Yahboom TT ones are 6 V (recommended 5 to 13 V). At 8.4 V they work, but **they go faster and get hotter** than at 6 V.
- **WRO 2026.** The rules limit the battery to 14 V and 6000 mAh (two 3000 mAh 18650 in series stay within 14 V and 3000 mAh), but check what that year's rules say about the battery type.

### Voltage compensation in the library {#compensacion-de-voltaje-en-la-libreria}

So that the robot behaves the same at 8.4 V as at 6 V, `pybricks_xrp` **limits the effort** when the program starts: it measures the battery and, if it is above 6 V, reduces the maximum effort in that proportion (at 8.4 V, to 71 %). With 4 AA batteries nothing changes, except 6 % less if they are freshly installed (about 6.4 V). The button mode prints the measured voltage and the percentage in the Shell.

```python
import pybricks_xrp
pybricks_xrp.MOTOR_VOLTAGE = None      # turns the compensation off
pybricks_xrp.MOTOR_VOLTAGE = 7.0       # or allows the equivalent of 7 V
```

> **Not tested**: this compensation was tested only in simulation, without a robot with two 18650. After changing the battery, **measure again** the maximum speed with `calibrate()` ([Calibrating the robot](#/calibrar)).

## Robot dimensions {#dimensiones-del-robot}

For the drive base you need the wheel diameter and the distance between the wheels. On the standard XRP they are **60 mm** and **155 mm** (the values the block comes with). If you change the wheels or build another robot, measure them again; see [Calibrating the robot](#/calibrar).
