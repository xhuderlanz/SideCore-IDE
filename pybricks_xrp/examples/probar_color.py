# Comprueba el sensor de color TCS34725 con varios objetos y dice si los reconoce. NO PROBADO en un robot real.
# Hace falta la libreria pybricks_xrp 2026.12.18a o mas nueva en el robot (boton "Libreria" del editor).
#
# Pon el sensor en su sitio y, en cada paso, el objeto frente a el, A LA MISMA DISTANCIA (1 cm si es el Adafruit).
# Pulsa RUN/Subir, y responde en el Shell con Enter cuando el objeto este puesto. El robot no se mueve.
import time
from pybricks_xrp import ColorSensor, Color

BUS = 0                                         # 0 = Qwiic 0, 1 = Qwiic 1
GAIN = 1                                        # 1, 4, 16 o 60: mas sensibilidad para objetos lejanos (usa la MISMA en ver_color.py)
INTEGRACION = 50                                # ms por medida (2,4 a 614): mas tiempo = mas luz, pero lecturas mas lentas
OBJETOS = ["blanco", "negro", "rojo", "azul"]   # el blanco y el negro primero: sirven para calibrar
MUESTRAS = 12

NOMBRES = {Color.RED: "rojo", Color.ORANGE: "naranja", Color.YELLOW: "amarillo", Color.GREEN: "verde", Color.CYAN: "cian",
           Color.BLUE: "azul", Color.VIOLET: "violeta", Color.MAGENTA: "magenta", Color.WHITE: "blanco", Color.BLACK: "negro",
           Color.NONE: "ninguno"}

sensor = ColorSensor(bus=BUS, gain=GAIN, integration=INTEGRACION)
datos = {}
print("\nPRUEBA DEL SENSOR DE COLOR (el robot no se mueve)\n")
for objeto in OBJETOS:
    input("Pon el %s frente al sensor y pulsa Enter: " % objeto.upper())
    filas = []
    for _ in range(MUESTRAS):
        filas.append(sensor.raw())
        time.sleep_ms(250)
    datos[objeto] = filas
    c = sum(f[3] for f in filas) / len(filas)
    print("   luz total (c) = %d" % c)
    if objeto == OBJETOS[0] and c < 100:        # el blanco debe dar mucha luz; el negro, poca
        print("   Llega muy poca luz: acerca el objeto (a 1 cm) y que el LED blanco del sensor lo alumbre. Repite el programa.")


def media(filas):
    return tuple(sum(f[i] for f in filas) / len(filas) for i in range(4))


def informe(titulo, s):
    print("\n--- %s ---" % titulo)
    bien = 0
    for objeto in OBJETOS:
        cuentas = {}
        for f in datos[objeto]:
            s.raw = lambda f=f: f              # clasifica una lectura que ya se midio
            nombre = NOMBRES[s.color()]
            cuentas[nombre] = cuentas.get(nombre, 0) + 1
        visto = max(cuentas, key=cuentas.get)
        s.raw = lambda f=datos[objeto][-1]: f
        h, sat, v = s.hsv()
        bien += visto == objeto
        print("%-8s ve %-8s %s  tono %3.0f  sat %3.0f  reflejo %3.0f" % (objeto, visto, "OK " if visto == objeto else "MAL", h, sat, s.reflection()))
    print("Aciertos: %d de %d" % (bien, len(OBJETOS)))


print("\n=== RESULTADO ===")
print("Lectura cruda media (r, g, b, c):")
for objeto in OBJETOS:
    print("   %-8s %s" % (objeto, tuple(round(x) for x in media(datos[objeto]))))

informe("con los valores de fabrica", ColorSensor(bus=BUS, gain=GAIN, integration=INTEGRACION))
blanco, negro = tuple(round(x) for x in media(datos["blanco"])), tuple(round(x) for x in media(datos["negro"]))
try:
    informe("calibrado con TU blanco y TU negro", ColorSensor(bus=BUS, gain=GAIN, integration=INTEGRACION, white=blanco, black=negro))
    print("\nPara usar esa calibracion en tu programa:")
    print("color_sensor = ColorSensor(bus=%d, gain=%d, integration=%s, white=%s, black=%s)" % (BUS, GAIN, INTEGRACION, blanco, negro))
except ValueError:
    print("\nEl blanco y el negro dieron lo mismo: el sensor no vio diferencia. Acerca los objetos y repite.")
