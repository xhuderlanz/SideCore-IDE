# Muestra en el Shell, en vivo, lo que ve el sensor de color TCS34725. El robot no se mueve. NO PROBADO en un robot real.
# Subir y mirar el Shell; para parar, boton Stop. Necesita la libreria pybricks_xrp 2026.12.18a o mas nueva.
#
# Calibra con TU blanco y TU negro, con el sensor ya en su sitio (examples/probar_color.py te da estas dos lineas).
import time
from pybricks_xrp import ColorSensor, Color

BUS = 0                            # 0 = Qwiic 0, 1 = Qwiic 1
GAIN = 1                           # 1, 4, 16 o 60: la MISMA con la que mediste BLANCO y NEGRO
INTEGRACION = 50                   # ms por medida (2,4 a 614): la misma de la calibracion
BLANCO = (112, 93, 54, 253)        # (r, g, b, c) sobre tu blanco. None = valores de fabrica (sensor mirando hacia abajo a 1 cm)
NEGRO = (11, 7, 4, 21)             # (r, g, b, c) sobre tu negro
PERIODO_MS = 300                   # cada cuanto se escribe una linea

NOMBRES = {Color.RED: "ROJO", Color.ORANGE: "NARANJA", Color.YELLOW: "AMARILLO", Color.GREEN: "VERDE", Color.CYAN: "CIAN",
           Color.BLUE: "AZUL", Color.VIOLET: "VIOLETA", Color.MAGENTA: "MAGENTA", Color.WHITE: "BLANCO", Color.BLACK: "NEGRO",
           Color.NONE: "NINGUNO"}

sensor = ColorSensor(bus=BUS, gain=GAIN, integration=INTEGRACION, white=BLANCO, black=NEGRO)
print("Viendo colores (Stop para parar)\n")
print("%-9s %5s %5s %5s %6s   %4s %4s %4s   %4s %4s %4s" % ("COLOR", "r", "g", "b", "c", "R%", "G%", "B%", "tono", "sat", "refl"))
# Sin try/except: el boton Stop del editor detiene el programa con Ctrl+C, y el editor espera ese error para saber que paro.
# Si el programa lo atrapa (except KeyboardInterrupt), Stop se queda en "Stopping XRP..." sin terminar.
while True:
    r, g, b, c = sensor.raw()
    pr, pg, pb = sensor.rgb()
    h, s, v = sensor.hsv()
    print("%-9s %5d %5d %5d %6d   %4.0f %4.0f %4.0f   %4.0f %4.0f %4.0f" % (NOMBRES[sensor.color()], r, g, b, c, pr, pg, pb, h, s, sensor.reflection()))
    time.sleep_ms(PERIODO_MS)
