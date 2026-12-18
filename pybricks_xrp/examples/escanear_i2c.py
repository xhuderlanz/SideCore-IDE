# Busca que dispositivos I2C responden en los dos conectores Qwiic del XRP.
# Usa solo MicroPython (machine), no pybricks_xrp. NO PROBADO en un robot real.
#
# Conecta el sensor al conector Qwiic (3,3 V; debe estar encendida la luz SYS de la placa) y corre el programa.
# Segun el manual de SparkFun:
#   Qwiic 0 = bus I2C 0  (GPIO4 datos, GPIO5 reloj)
#   Qwiic 1 = bus I2C 1  (GPIO38 datos, GPIO39 reloj). Este bus ya lo usa el giroscopio del robot.
from machine import I2C, Pin

BUSES = (
    ("Qwiic 0", 0, 5, 4),       # nombre, bus, pin del reloj (SCL), pin de datos (SDA)
    ("Qwiic 1", 1, 39, 38),
)

# lo que se conoce: direccion -> (nombre, registro de identidad, valores validos)
# El TCS3472x tiene varias versiones con la misma direccion: la libreria de Adafruit acepta 0x44, 0x4D y 0x10.
CONOCIDOS = {
    0x29: ("sensor de color TCS3472x", 0x12, (0x44, 0x4D, 0x10)),
    0x6B: ("giroscopio del XRP (LSM6DSO)", 0x0F, (0x6C,)),
}

for nombre, bus, scl, sda in BUSES:
    print("\n%s (bus %d, SCL=GPIO%d, SDA=GPIO%d)" % (nombre, bus, scl, sda))
    try:
        i2c = I2C(bus, scl=Pin(scl), sda=Pin(sda), freq=100000)
        direcciones = i2c.scan()
    except Exception as e:
        print("   No se pudo abrir el bus:", e)
        continue
    if not direcciones:
        print("   No responde nada. Revisa el cable, que el robot este encendido y que SDA/SCL no esten cruzados.")
    for d in direcciones:
        texto = "   0x%02X" % d
        if d in CONOCIDOS:
            que, reg, validos = CONOCIDOS[d]
            try:
                ident = i2c.readfrom_mem(d, reg | (0x80 if d == 0x29 else 0), 1)[0]
                texto += "  %s" % que
                texto += "  (identidad 0x%02X: %s)" % (ident, "correcta" if ident in validos else "no es una de las esperadas")
            except Exception as e:
                texto += "  %s, pero no contesta a la identidad (%s)" % (que, e)
        else:
            texto += "  dispositivo desconocido"
        print(texto)

print("\nListo. El sensor de color debe aparecer como 0x29; si aparece en el bus que no esperabas, usa ese.")
