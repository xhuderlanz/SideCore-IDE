# Sensors

Sensors are declared in [`set up`](#/setup) (except the gyroscope and the button, which belong to the robot itself). After that their reading blocks are used wherever a number or a yes/no is needed.

## Distance {#distancia}

@block pyb_distance

```python
distance_sensor.distance()    # millimeters
```

It uses the XRP ultrasonic sensor. If it sees nothing, it returns the XRPLib maximum; do not use it as an exact measurement near the sensor's limit.

## Reflected light (line) {#luz-reflejada-linea}

@block pyb_reflection

```python
left_sensor.reflection()    # 0 = black ... 100 = white
```

It measures how much light comes back from the floor. The scale is the Pybricks one: **100 is white and 0 is black** (XRPLib gives the opposite; the library inverts it).

With two sensors, the difference between the left and the right one is used to follow a line ([example below](#/sensors/ejemplo-seguidor-de-linea)), or you can use the [`follow line`](#/drivebase/follow-line) block which does it for you.

The XRP board has **two** line sensors, one on each side (there is no center one).

### Calibrating the line sensors {#calibrar-los-sensores-de-linea}

Every sensor reads differently, and so does every mat. Without calibrating, a 50 on the left sensor may be the edge of the line and on the right one it may be pure white, and the robot drifts to one side.

The `calibrar_sensor_linea.py` program (in the examples) measures, **with the robot still**, what each sensor reads on your white and on your black. It also **finds out which is your left one and which your right one**: you cover your left one with black (looking at the robot from behind, toward where it drives) and the program sees which XRPLib sensor went down. If in your build XRPLib calls `RIGHT` the one on your left, it warns you and gives you the sides already swapped. At the end it gives you `black`, `white` and the side (`on`) for each one, which you put in the `light sensor` block of [`set up`](#/setup/sensor-de-luz-linea), and lets you see the readings already corrected.

Do it on the same floor and with the same light where you are going to compete.

@example calibrar_sensor_linea.py

## Color sensor {#sensor-de-color}

@block pyb_color_color

@block pyb_color_is

@block pyb_color_reflection

@block pyb_color_hsv

```python
color_sensor.color()          # Color.RED, Color.BLUE, Color.WHITE, Color.BLACK... (Color.NONE if not recognized)
color_sensor.color() == Color.RED
color_sensor.reflection()     # 0 (your black) ... 100 (your white)
color_sensor.hsv()[0]         # hue 0-359; [1] saturation; [2] brightness
color_sensor.rgb()[0]         # red 0-100; [1] green; [2] blue
tuple(round(x) for x in color_sensor.hsv())   # all three together: (352, 62, 43)
```

It works like in Pybricks: `color()` returns a color you can compare with the `sees` block or use in `wait until`:

```python
while not (color_sensor.color() == Color.BLUE):
    await wait(10)
```

It is declared in [`set up`](#/setup/sensor-de-color). **Always calibrate** with the sensor already mounted, at the distance you are going to measure and with the same gain: the light that comes back drops with the square of the distance and the factory values are for 1 cm looking down.

### Calibrating and testing the color sensor {#calibrar-y-probar-el-sensor-de-color}

`probar_color.py` asks you, in the Shell, for one object after another (white, black, red, blue), measures each one and says whether it recognizes it, first with the factory values and then with your white and your black. At the end it gives you the `ColorSensor(...)` line ready to paste into your program (or into the numbers of the `color sensor` block). The robot does not move.

@example probar_color.py

`ver_color.py` writes to the Shell, live, what the sensor sees (the color, the readings and the percentages).

@example ver_color.py

## Gyroscope: heading {#giroscopio-rumbo}

@block pyb_hub_heading

@block pyb_hub_reset_heading

```python
hub.imu.heading()          # degrees; goes up when turning right
hub.imu.reset_heading(0)
```

The heading is **continuous**: going from 359° to 360° does not go back to 0. It is independent of the angle of the [drive base](#/drivebase), which has its own `reset`.

> **Not tested**: the gyroscope direction (`HEADING_SIGN` in the library) has to be checked on your robot. If the heading goes down when you turn right, see [Calibrating the robot](#/calibrar).

## Robot button {#boton-del-robot}

@block pyb_hub_button

```python
Button.CENTER in hub.buttons.pressed()
```

It is `true` while the XRP button is pressed. Remember that **that same button stops the program** ([The XRP robot](#/hardware)). To wait for a press, better use the `wait for button press` block ([Hub](#/hub/esperar-el-boton-dentro-del-programa)), which does not stop the program.

## Stopwatch {#cronometro}

@block pyb_watch_time

@block pyb_watch_do

```python
watch.time()      # milliseconds since it was created or reset
watch.pause()
watch.resume()
watch.reset()
```

## Example: line follower {#ejemplo-seguidor-de-linea}

@example seguir_linea.py

## Example: follow a line for a distance {#ejemplo-seguir-una-linea-una-distancia}

@example seguir_linea_distancia.py

## Example: drive up to an obstacle {#ejemplo-avanzar-hasta-un-obstaculo}

@example hasta_obstaculo.py

## Example: gyroscope and stopwatch {#ejemplo-giroscopio-y-cronometro}

@example gyro_y_cronometro.py
