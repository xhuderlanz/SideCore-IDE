"""
Pruebas de ColorSensor (sensor de color TCS34725) con un I2C simulado.  python3 test_color.py
Los numeros de blanco, negro, rojo y azul son los que dio un sensor real a 1 cm (17 y 18 de diciembre de 2026).
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import pybricks_xrp as pb  # noqa: E402
from pybricks_xrp import Color, ColorSensor  # noqa: E402

pb.TIME_SCALE = 1000
FALLOS = []


def check(nombre, ok, extra=""):
    print(("PASS " if ok else "FAIL ") + nombre + (" " + extra if extra else ""))
    if not ok:
        FALLOS.append(nombre)


class FakeI2C:
    """Un TCS3472x: identidad en 0x12, datos c, r, g, b (16 bits) desde 0x14."""

    def __init__(self, ident=0x4D, presente=True):
        self.ident, self.presente = ident, presente
        self.regs = {}
        self.leer(0, 0, 0, 0)

    def leer(self, r, g, b, c):
        for i, v in enumerate((c, r, g, b)):
            self.regs[0x14 + 2 * i] = v & 0xFF
            self.regs[0x15 + 2 * i] = v >> 8

    def readfrom_mem(self, addr, reg, n):
        if not self.presente:
            raise OSError(19)
        reg &= 0x1F
        if reg == 0x12:
            return bytes([self.ident])
        return bytes(self.regs.get(reg + i, 0) for i in range(n))

    def writeto_mem(self, addr, reg, data):
        if not self.presente:
            raise OSError(19)
        self.regs[reg & 0x1F] = data[0]


class FakeHW:
    def __init__(self, i2c):
        self._i2c = i2c
        self.pedidos = []

    def i2c(self, bus, scl=None, sda=None):
        self.pedidos.append((bus, scl, sda))
        return self._i2c

    def now_ms(self):
        return 0


def sensor(i2c=None, **kw):
    i2c = i2c or FakeI2C()
    pb.set_hardware(FakeHW(i2c))
    return ColorSensor(**kw), i2c


# lecturas reales (r, g, b, c) a 1 cm, ganancia 1x, 50 ms
BLANCO, NEGRO, ROJO, AZUL = (546, 475, 277, 1281), (20, 14, 9, 41), (236, 79, 56, 349), (101, 108, 85, 285)


def ve(i2c, lectura):
    r, g, b, c = lectura
    i2c.leer(r, g, b, c)


s, i2c = sensor()
for nombre, lectura, esperado in (("blanco", BLANCO, Color.WHITE), ("negro", NEGRO, Color.BLACK),
                                  ("rojo", ROJO, Color.RED), ("azul", AZUL, Color.BLUE)):
    ve(i2c, lectura)
    check("de fabrica: %s se reconoce" % nombre, s.color() == esperado, str(s.color()))

ve(i2c, BLANCO)
check("raw devuelve (r, g, b, c)", s.raw() == BLANCO, str(s.raw()))
check("reflection del blanco = 100", abs(s.reflection() - 100) < 0.5, "%.1f" % s.reflection())
ve(i2c, NEGRO)
check("reflection del negro es baja", s.reflection() < 5, "%.1f" % s.reflection())
ve(i2c, ROJO)
h, sat, v = s.hsv()
check("hsv del rojo: tono cerca de 350, saturado", (h > 340 or h < 10) and sat > 50, "h=%.0f s=%.0f v=%.0f" % (h, sat, v))
ve(i2c, AZUL)
h, sat, v = s.hsv()
check("hsv del azul: tono 200-250", 200 < h < 250, "h=%.0f" % h)
ve(i2c, BLANCO)
r, g, b = s.rgb()
check("rgb del blanco: los tres en 100", min(r, g, b) > 99, "%.0f %.0f %.0f" % (r, g, b))

# calibracion propia: un blanco mas azulado y mas luz
s, i2c = sensor(white=(800, 900, 700, 2500), black=(10, 10, 10, 40))
ve(i2c, (800, 900, 700, 2500))
check("calibrado: su blanco da 100 y WHITE", s.reflection() > 99 and s.color() == Color.WHITE)
ve(i2c, (10, 10, 10, 40))
check("calibrado: su negro da BLACK", s.color() == Color.BLACK)

# calibrar con lo que lee ahora
s, i2c = sensor()
ve(i2c, (700, 700, 700, 2200))
valor = s.calibrate_white()
check("calibrate_white devuelve lo medido y lo usa", valor == (700, 700, 700, 2200) and s.color() == Color.WHITE, str(valor))

# colores permitidos
s, i2c = sensor()
s.detectable_colors([Color.RED, Color.BLUE, Color.WHITE, Color.BLACK])
ve(i2c, ROJO)
check("detectable_colors: el rojo se sigue viendo", s.color() == Color.RED)
ve(i2c, (300, 280, 60, 700))      # amarillo
check("detectable_colors: el amarillo no esta permitido", s.color() in (Color.NONE, Color.RED), str(s.color()))
s.detectable_colors()
check("detectable_colors sin argumento: vuelve a ver amarillo", s.color() == Color.YELLOW, str(s.color()))

# ganancia: los valores de fabrica se escalan
s, i2c = sensor(gain=4)
ve(i2c, tuple(4 * x for x in BLANCO))
check("ganancia 4x: el blanco de fabrica sigue siendo 100", s.reflection() > 99, "%.1f" % s.reflection())

# bus 1 y pines propios
s, i2c = sensor(bus=1)
check("bus 1 se pide al hardware", pb._hw().pedidos[-1] == (1, None, None), str(pb._hw().pedidos[-1]))
s, i2c = sensor(scl=16, sda=17)
check("pines propios", pb._hw().pedidos[-1] == (0, 16, 17), str(pb._hw().pedidos[-1]))

# registros que se escriben al arrancar: 50 ms = 0xEB, ganancia 1x, encendido + medir
s, i2c = sensor()
check("arranque: tiempo 50 ms, ganancia 1x, PON+AEN", i2c.regs[0x01] == 0xEB and i2c.regs[0x0F] == 0x00 and i2c.regs[0x00] == 0x03,
      str((hex(i2c.regs[0x01]), hex(i2c.regs[0x0F]), hex(i2c.regs[0x00]))))

# las tres identidades validas, y errores claros
for ident in (0x44, 0x4D, 0x10):
    try:
        sensor(FakeI2C(ident=ident))
        ok = True
    except Exception:
        ok = False
    check("identidad 0x%02X aceptada" % ident, ok)
for nombre, i2c_malo in (("otra identidad", FakeI2C(ident=0x6C)), ("sin sensor", FakeI2C(presente=False))):
    try:
        sensor(i2c_malo)
        msg = None
    except OSError as e:
        msg = str(e)
    check("%s: error claro" % nombre, msg is not None and "Qwiic" in msg, str(msg)[:60])
for malo in ({"gain": 3}, {"integration": 1}, {"white": (5, 5, 5, 5), "black": (5, 5, 5, 5)}):
    try:
        sensor(**malo)
        ok = False
    except ValueError:
        ok = True
    check("valor invalido %s: error" % list(malo)[0], ok)

print("\nALL OK" if not FALLOS else "\nFALLOS: %d" % len(FALLOS))
sys.exit(1 if FALLOS else 0)
