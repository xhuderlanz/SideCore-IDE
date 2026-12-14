# Diagnostico del seguidor de linea: averigua cual sensor es el de tu izquierda, lo calibra y prueba a seguir la
# linea por los dos lados, por el borde izquierdo y por el borde derecho, anotando lo que ve y lo que decide.
#
# Pulsa RUN y sigue las instrucciones del Shell (Enter para cada paso). El boton del XRP detiene el robot.
# Al final queda todo en diagnostico_linea.txt (en el robot): copialo o copia lo del Shell.
# Los motores estan puestos para el XRP-bc2ec; con otros, cambia esas lineas.
import time
from pybricks_xrp import *

DISTANCIA, VELOCIDAD, GANANCIA, DEADBAND = 400, 100, 0.8, 8

hub = XRPHub()
left_motor = Motor(Port.A, Direction.CLOCKWISE)
right_motor = Motor(Port.B, Direction.CLOCKWISE)
left_motor.set_encoder(2535, True)
right_motor.set_encoder(2535, True)
left_motor.control.limits(speed=2400)
right_motor.control.limits(speed=2400)
drive_base = DriveBase(left_motor, right_motor, 61.4, 159)
drive_base.settings(straight_speed=2000, straight_acceleration=800, turn_rate=200, turn_acceleration=(1000, 400))

crudo = {Side.LEFT: LightSensor(Side.LEFT), Side.RIGHT: LightSensor(Side.RIGHT)}
NOMBRE = {Side.LEFT: "Side.LEFT", Side.RIGHT: "Side.RIGHT"}
informe = []


def di(texto):
    print(texto)
    informe.append(texto)


def lee():
    x = {Side.LEFT: [], Side.RIGHT: []}
    for _ in range(15):
        for lado in x:
            x[lado].append(crudo[lado].raw())
        time.sleep(0.02)
    return {lado: sorted(v)[len(v) // 2] for lado, v in x.items()}


di("\nDIAGNOSTICO DEL SEGUIDOR DE LINEA")
di("Izquierda y derecha son las TUYAS: mirando el robot desde atras, hacia donde avanza.")
input("1. Pon los DOS sensores sobre el BLANCO. Enter: ")
blanco = lee()
input("2. Pon SOLO el sensor de tu IZQUIERDA sobre el NEGRO. Enter: ")
v = lee()
izq = max(v, key=lambda lado: blanco[lado] - v[lado])
negro = {izq: v[izq]}
der = Side.RIGHT if izq == Side.LEFT else Side.LEFT
input("3. Pon SOLO el sensor de tu DERECHA sobre el NEGRO. Enter: ")
v = lee()
negro[der] = v[der]
for nombre, lado in (("izquierda", izq), ("derecha", der)):
    di("Sensor de tu %-9s = %-10s  negro %5.1f  blanco %5.1f" % (nombre, NOMBRE[lado], negro[lado], blanco[lado]))
if blanco[izq] - negro[izq] < 5 or blanco[der] - negro[der] < 5:
    di("Algun sensor casi no cambia entre negro y blanco (o tapaste dos veces el mismo). Repite el programa.")
    raise SystemExit

izquierdo = LightSensor(izq, black=negro[izq], white=blanco[izq])
derecho = LightSensor(der, black=negro[der], white=blanco[der])
drive_base.line_settings(izquierdo, derecho, speed=VELOCIDAD, gain=GANANCIA, deadband=DEADBAND)


def prueba(titulo, side):
    filas = []

    async def sigue():
        await drive_base.follow(DISTANCIA, side=side)

    async def anota():
        d0, a0 = drive_base.distance(), drive_base.angle()
        while True:
            l, r = izquierdo.reflection(), derecho.reflection()
            giro = drive_base._line_turn(side, izquierdo, derecho, GANANCIA, DEADBAND)
            filas.append((drive_base.distance() - d0, l, r, giro, drive_base.angle() - a0))
            await wait(200)

    async def todo():
        await multitask(sigue(), anota(), race=True)

    drive_base.use_gyro(True)
    run_task(todo())
    drive_base.stop()
    di("\n--- %s ---" % titulo)
    di("   mm   ve_izq  ve_der   giro pedido   rumbo     (0 = negro, 100 = blanco; giro + = derecha)")
    for d, l, r, giro, rumbo in filas:
        di("%5.0f   %6.0f  %6.0f   %+11.0f   %+5.0f" % (d, l, r, giro, rumbo))


for titulo, donde, side in (
        ("LOS DOS LADOS", "la linea ENTRE los dos sensores", Side.MIDDLE),
        ("BORDE IZQUIERDO", "el sensor de tu IZQUIERDA sobre el borde izquierdo de la linea (mitad negro)", Side.LEFT),
        ("BORDE DERECHO", "el sensor de tu DERECHA sobre el borde derecho de la linea (mitad negro)", Side.RIGHT)):
    input("\nPrueba %s: pon %s, apuntando a lo largo. Enter: " % (titulo, donde))
    prueba(titulo, side)

with open("diagnostico_linea.txt", "w") as f:
    f.write("\n".join(informe) + "\n")
di("\nListo. Guardado en diagnostico_linea.txt. Cuenta tambien que hizo el robot en cada prueba.")
