"""
Comprueba que la libreria lleva un __version__ valido y que cambia cada vez que cambia el archivo.
El editor usa ese numero para saber si la libreria del robot esta vieja: si se cambia la libreria
sin cambiar el numero, el editor diria "al dia" con un archivo viejo en el robot.

    python3 test_version.py

version_lock.txt guarda la ultima version y la huella (sha256) del archivo sin su linea __version__.
- Archivo igual: PASS.
- Archivo cambiado y version nueva (mayor): PASS y actualiza version_lock.txt.
- Archivo cambiado y la misma version (o menor): FAIL.
"""
import hashlib
import os
import re
import sys

here = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.join(here, "..", "pybricks_xrp.py")
LOCK = os.path.join(here, "version_lock.txt")

ok = True


def check(name, cond, extra=""):
    global ok
    ok &= bool(cond)
    print(("PASS" if cond else "FAIL"), name, extra)


text = open(LIB, encoding="utf-8").read()
lines = text.split("\n")
idx = [i for i, l in enumerate(lines[:60]) if l.startswith("__version__")]
check("hay una linea __version__ en las primeras 60 (el robot solo lee esas)", len(idx) == 1)
version = None
if idx:
    m = re.match(r'^__version__\s*=\s*"([^"]+)"\s*$', lines[idx[0]])
    check('__version__ va entre comillas dobles (el editor busca "...")', m is not None, lines[idx[0]])
    if m:
        version = m.group(1)
        check("formato AAAA.MM.DD con letra opcional", re.match(r"^\d{4}\.\d{2}\.\d{2}[a-z]?$", version) is not None, version)

if version:
    resto = "\n".join(l for i, l in enumerate(lines) if i not in idx)
    huella = hashlib.sha256(resto.encode("utf-8")).hexdigest()
    if not os.path.exists(LOCK):
        open(LOCK, "w").write("%s %s\n" % (version, huella))
        print("INFO version_lock.txt creado con", version)
    else:
        v_lock, h_lock = open(LOCK).read().split()
        if huella == h_lock:
            check("libreria sin cambios desde la version " + v_lock, version == v_lock,
                  "" if version == v_lock else "(cambiaste solo el numero: vuelve a %s o deja el lock)" % v_lock)
        elif version > v_lock:
            open(LOCK, "w").write("%s %s\n" % (version, huella))
            check("libreria cambiada con version nueva", True, "%s -> %s (lock actualizado)" % (v_lock, version))
        else:
            check("libreria cambiada: hay que subir __version__ en pybricks_xrp.py", False,
                  "sigue en %s; pon la fecha de hoy (o la letra siguiente)" % version)

print("ALL OK" if ok else "HAY FALLOS")
sys.exit(0 if ok else 1)
