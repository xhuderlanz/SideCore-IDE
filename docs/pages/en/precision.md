# What we fixed so the robot does not drift

This page tells, in order, the problems we found on a real robot, how each one was measured and how it was fixed. It is useful to understand why the library does what it does and to recognize the same problem on another robot. To calibrate yours, go straight to [Calibrating the robot](#/calibrar).

**The robot of the measurements:** XRP board, Yahboom TT motors, 61 to 62 mm wheels, 170 mm between wheel centers, two 18650 batteries, and the caster wheel and the battery **in front of** the motor wheels. On a mat like the WRO one.

**The reference test:** nine movements that return to the starting point (250, turn, 100, turn, −150, turn, −100, turn, −100), repeated **10 times in a row**. That is 90 movements without any external reference.

| Moment | Forward or back | Sideways |
|---|---|---|
| Braking at 1750 when going backwards | 117 mm back | 11 mm to the left |
| Everything at 800 mm/s² | 5 mm forward | 15 to 20 mm to the right |
| **Everything at 800 and clean wheels** | **less than 4 mm** | **less than 4 mm** |

Afterwards, in the robot's normal program, it ended about 3 mm back and 5 to the left.

## 1. The encoder counts were not the datasheet ones {#1-las-cuentas-del-encoder-no-eran-las-de-la-ficha}

**Symptom:** to get the straight lines right, a 56.7 mm wheel had to be set, although the ruler said 61 to 62.

**Cause:** the motor datasheet leads to 2340 counts per revolution, but the real motor gives about **2535**. With one number wrong, the other gets "fixed" by force.

**How it was measured:** a mark on the wheel and 10 revolutions. With 2340, the wheel turned about 9.24 revolutions. With 2535, the mark came back to 12 on both wheels.

**Fix:** `set_encoder(2535, True)` and a 61.4 mm wheel. If you need a diameter very different from the one you measure, suspect the counts.

## 2. The wheel separation that counts is not the ruler one {#2-la-separacion-entre-ruedas-que-cuenta-no-es-la-de-la-regla}

Measuring center to center gives 170 mm, but the robot turns as if it were **159**. It is normal for them not to match exactly, because the tire is wide and rubs when turning; on this robot we did not confirm the exact cause. That is why it is **measured by turning**: how much the wheels turned is compared with how much the robot really turned.

## 3. The gyroscope also has error {#3-el-giroscopio-tambien-tiene-error}

Asking for 24 turns of 90° left the robot a few degrees over or short. With a factor of **0.9955** (`hub.imu.set_scale`), it ended within 1° after 6 revolutions. It is a small error, but it adds up on every turn.

## 4. Jerks in the middle of a movement {#4-tirones-en-pleno-movimiento}

**Symptom:** sometimes the robot got stuck and then accelerated suddenly.

**Cause:** the program fills the memory with temporary data. About every 19 seconds, the automatic cleanup **froze the control for 0.19 seconds**, sometimes in the middle of a straight line. In the worst case the wheels ended up 49° out of place.

**Fix:** the library cleans the memory **between movements, with the robot still**. In 10 repetitions it went from 4 freezes while moving to none. At most you notice a short pause every 9 seconds.

## 5. Pauses between one movement and the next {#5-pausas-entre-un-movimiento-y-el-siguiente}

**Cause:** after every straight line, the program waited 0.12 to 0.20 seconds for the wheels to be exact.

**Fix:** when the wheels are less than 5° from the end, the program goes on. The new movement starts from where the previous one **should** have ended, so the error does not add up. The average wait went down to **0.035 seconds**. Turns do wait to be exact, because they take very little.

## 6. The robot slips when braking, and the wheels do not notice {#6-el-robot-resbala-al-frenar-y-las-ruedas-no-lo-notan}

The encoders count wheel revolutions. If the wheel stops and the robot keeps sliding, the program thinks everything went well. To see it you have to measure from outside, with the ruler or with the distance sensor.

| Going back 250 mm | Drift per repetition |
|---|---|
| Braking at 1750, in one leg | 2.9 mm |
| Braking at 1750, in two legs | **9.2 mm** |
| Braking at 800, in two legs | **0.2 mm** |

**Fix:** 800 mm/s² to start and brake, in both directions. Also, the robot reaches its maximum speed exactly halfway through the run and looks smooth.

**A trap that fooled us:** the test of going forward 250 and back 250 came out almost perfect with bad values, because the slip on the way out hid the one on the way back. That is why the calibration tests with the way out in one leg and the way back in two, and then the other way around.

## 7. Dirty wheels {#7-las-ruedas-sucias}

With the same values, cleaning the wheels reduced the sideways drift **from 15–20 mm to less than 4**. It is the cheapest improvement of all. Before cleaning them we tried braking even softer (500): it fixed the side, but with clean wheels it left the robot 16 mm back, so it was discarded.

**Clean the wheels and the caster wheel before calibrating and before each round.**

## 8. The distance sensor that repeated an old measurement {#8-el-sensor-de-distancia-que-repetia-una-medida-vieja}

**Symptom:** the sensor gave exactly 646 mm even though the robot was moving.

**Cause:** an XRPLib bug. After about 9 minutes without using the sensor, its internal clock wraps around and repeats the last measurement for several minutes.

**Fix:** the library detects the case and measures again. Checked on the robot: XRPLib said 646 and the real distance was 569.

## What is left to do {#que-queda-por-hacer}

- **Battery voltage:** with this version of XRPLib it cannot be read, so the voltage compensation does not act. Calibrate and compete with a charged battery.
- The measurements are from **a single robot** and, several of them, from a single run. On another robot the numbers will be different; the method is the same.
