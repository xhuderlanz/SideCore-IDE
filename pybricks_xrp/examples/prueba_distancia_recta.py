# Prueba de distancia en recta con drive(330, 0), sin sensores, frenando igual que follow_line.
# Sirve para saber si el exceso de 430 mm al seguir la linea viene de la recta o de los sensores.
# Marca el frente del robot, deja 60 cm libres, pulsa RUN y mide con regla al terminar.
from pybricks_xrp import *

hub = XRPHub()
left_motor = Motor(Port.A, Direction.CLOCKWISE)
right_motor = Motor(Port.B, Direction.CLOCKWISE)
left_motor.set_encoder(2535, True)
right_motor.set_encoder(2535, True)
left_motor.control.limits(speed=2400)
right_motor.control.limits(speed=2400)
drive_base = DriveBase(left_motor, right_motor, 61.4, 159)
drive_base.settings(straight_speed=2000, straight_acceleration=800, turn_rate=200, turn_acceleration=(1000, 400))


async def main():
    await wait(1000)
    inicio = drive_base.distance()
    v = 0
    while drive_base.distance() - inicio + v * 0.04 + v * v / 1600 < 400:
        drive_base.drive(330, 0)
        await wait(10)
        v = drive_base.state()[1]
    drive_base.drive(0, 0)
    print("Al empezar a frenar: %.0f mm" % (drive_base.distance() - inicio))
    await wait(1500)
    print("Quieto. El robot cuenta: %.0f mm" % (drive_base.distance() - inicio))
    drive_base.stop()


run_task(main())
