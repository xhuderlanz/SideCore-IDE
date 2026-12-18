#!/usr/bin/env python3
"""Corre codigo MicroPython en el XRP por USB desde el Mac y muestra lo que imprime. Solo biblioteca estandar.

    python3 xrp_usb.py --codigo "print(1 + 1)"
    python3 xrp_usb.py --archivo ../examples/escanear_i2c.py [--tiempo 30]
    python3 xrp_usb.py --subir ../pybricks_xrp.py /lib/pybricks_xrp.py       # copia un archivo al robot

Usa el REPL "raw" de MicroPython (el mismo que usa el editor). Detiene el programa que tenga el robot.
El puerto USB solo lo puede usar UN programa a la vez: cierra la pestana del editor (o desconectalo) antes.
"""
import argparse, glob, os, select, sys, termios, time


def abrir(puerto):
    fd = os.open(puerto, os.O_RDWR | os.O_NOCTTY | os.O_NONBLOCK)
    attrs = termios.tcgetattr(fd)
    attrs[0] = attrs[1] = attrs[3] = 0                       # sin procesar nada: bytes tal cual
    attrs[2] = termios.CS8 | termios.CREAD | termios.CLOCAL
    attrs[4] = attrs[5] = termios.B115200
    attrs[6][termios.VMIN], attrs[6][termios.VTIME] = 0, 0
    termios.tcsetattr(fd, termios.TCSANOW, attrs)
    return fd


def leer(fd, hasta, tiempo, eco=None):
    """Lee hasta que aparezca `hasta` (bytes) o pase `tiempo` segundos."""
    datos = b""
    fin = time.time() + tiempo
    while time.time() < fin:
        if select.select([fd], [], [], 0.05)[0]:
            try:
                trozo = os.read(fd, 4096)
            except BlockingIOError:
                continue
            datos += trozo
            if eco:
                eco(trozo)
            if hasta in datos:
                return datos, True
    return datos, False


def ejecutar(puerto, codigo, tiempo):
    fd = abrir(puerto)
    try:
        os.write(fd, b"\r\x03\x03")                          # interrumpir lo que este corriendo
        time.sleep(0.3)
        leer(fd, b"\0", 0.5)                                  # vaciar
        os.write(fd, b"\r\x01")                               # REPL raw
        datos, ok = leer(fd, b"raw REPL; CTRL-B to exit\r\n>", 3)
        if not ok:
            sys.exit("No se pudo entrar al REPL del robot. Salio: %r" % datos[-200:])
        for i in range(0, len(codigo), 256):                   # en trozos, como el editor
            os.write(fd, codigo[i:i + 256])
            time.sleep(0.01)
        os.write(fd, b"\x04")
        datos, ok = leer(fd, b"OK", 3)
        if not ok:
            sys.exit("El robot no acepto el programa: %r" % datos[-200:])
        salida = bytearray()
        def eco(t):
            sys.stdout.write(t.split(b"\x04")[0].decode("utf-8", "replace"))
            sys.stdout.flush()
        resto, ok = leer(fd, b"\x04", tiempo, eco)             # fin de la salida normal
        if not ok:
            print("\n[xrp_usb] el programa sigue corriendo tras %s s; se detiene." % tiempo)
            os.write(fd, b"\x03\x03")
        else:
            errores, _ = leer(fd, b"\x04", 2)                   # segunda parte: errores
            err = errores.replace(b"\x04", b"").decode("utf-8", "replace").strip()
            if err:
                print("\n[xrp_usb] ERROR del robot:\n" + err)
        os.write(fd, b"\x02")                                  # salir del REPL raw
    finally:
        os.close(fd)


def subir(puerto, local, remoto, trozo=1500):
    """Copia un archivo al robot, por partes (el REPL no admite programas muy largos)."""
    datos = open(local, "rb").read()
    modo = "wb"
    for i in range(0, max(len(datos), 1), trozo):
        codigo = ("f = open(%r, %r)\nf.write(%r)\nf.close()\n" % (remoto, modo, datos[i:i + trozo])).encode()
        ejecutar(puerto, codigo, 10)
        modo = "ab"
    print("Subido %s (%d bytes) a %s" % (local, len(datos), remoto))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--codigo")
    g.add_argument("--archivo")
    g.add_argument("--subir", nargs=2, metavar=("LOCAL", "REMOTO"))
    p.add_argument("--puerto", default=(sorted(glob.glob("/dev/cu.usbmodem*")) or [None])[0])
    p.add_argument("--tiempo", type=float, default=20, help="segundos que se espera la salida (20)")
    a = p.parse_args()
    if not a.puerto:
        sys.exit("No hay ningun XRP por USB (no existe /dev/cu.usbmodem*).")
    if a.subir:
        subir(a.puerto, *a.subir)
    else:
        codigo = a.codigo.encode() if a.codigo else open(a.archivo, "rb").read()
        ejecutar(a.puerto, codigo, a.tiempo)
