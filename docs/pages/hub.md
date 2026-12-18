# Hub: luz, sonido y botón

En Pybricks el "hub" es el cerebro del robot. En el XRP es la placa del robot, y la librería la llama `hub` (`hub = XRPHub()`, se crea sola). Estos bloques usan el LED, el zumbador y el botón de la placa.

## Luz

@block pyb_hub_light

```python
hub.light.on(Color.GREEN)
hub.light.off()
```

Colores: `red`, `orange`, `yellow`, `green`, `cyan`, `blue`, `violet`, `magenta`, `white` y `none` (apagado). La librería intenta poner el color en el LED RGB de la placa; si no se puede, enciende el LED normal con cualquier color distinto de `none`. Esto no se ha probado en un XRP real.

## Sonido

@block pyb_hub_beep

```python
await hub.speaker.beep(500, 100)    # 500 Hz durante 100 ms
```

El pitido **espera** a terminar (como `wait`). Usa el zumbador de la placa del XRP.

## Botón de parada

@block pyb_hub_stop_button

```python
hub.system.set_stop_button(Button.CENTER)   # el botón del XRP detiene el programa (por defecto)
hub.system.set_stop_button(None)            # el botón no detiene el programa
```

Con `none` el botón **deja de detener el programa**. Úsalo solo si tu programa necesita ese botón para otra cosa; recuerda que entonces solo podrás detenerlo con **Stop** en el editor.

## Empezar, detener y repetir con el botón

El XRP tiene un solo botón de usuario. **Por defecto lo usan todos los programas de bloques**:

1. Pulsas **Subir** en el editor (o enciendes el robot, si ya guardaste el programa) y el robot **espera**. El LED de la placa **parpadea rápido** (programa recibido) y luego queda **fijo** (listo).
2. **Pulsa el botón** del robot: el programa empieza.
3. **Púlsalo otra vez**: el programa se detiene y los motores quedan sueltos.
4. **Púlsalo de nuevo**: el programa se ejecuta otra vez desde el principio.
5. Cuando el programa **termina solo**, el robot vuelve a esperar: el LED se enciende y el botón lo ejecuta otra vez.

| LED de la placa | Significa |
|---|---|
| parpadea rápido un momento | programa recibido (al subirlo o al encender) |
| fijo | listo: pulsa el botón |
| apagado | el programa está corriendo |

En el editor, el botón **play / detener** (junto a **Subir**) hace lo mismo que el botón del robot. Además, si cambiaste el programa que subiste, **play** lo sube primero y luego lo inicia. Play siempre trabaja con ese programa, aunque tengas otra pestaña abierta; para cambiar de programa usa **Subir**. El botón del robot siempre ejecuta lo que ya está subido. Al conectar por cable, la app vuelve a dejar ese programa esperando el botón. Un programa de Python sin `run_with_button` empieza en cuanto se sube; la app pide confirmación antes.

Con el robot conectado, la barra del editor muestra **Listo: pulsa el botón** o **Corriendo**. Después de subir, el editor queda libre: puedes seguir editando. Al pulsar **Subir** (o al guardar) la app detiene sola el programa anterior; por Bluetooth eso reinicia el robot y tarda unos segundos. Mientras corre, aparece también el botón de detener.

Después del primer **Subir** el programa queda guardado en el robot: basta encenderlo y pulsar el botón, sin computadora. Si lo detuviste desde el editor, apaga y enciende el robot o pulsa **Subir** otra vez.

```python
run_with_button(main, repeat=True)
```

Cada ejecución empieza con la distancia y el ángulo de la base de tracción en 0 y el rumbo del giroscopio en 0. Los ángulos de los motores y las variables globales **no** se reinician. Si el programa da un error, se imprime en el Shell y el robot vuelve a esperar el botón. El bloque `stop program` termina todo.

En Python, sin `repeat=True`, `run_with_button` termina cuando el programa termina solo o da un error.

Para volver al modo de una sola ejecución (el programa corre al pulsar **Subir** y el botón solo lo detiene), agrega en `set up` el bloque `run program` ([Set up y program](#/setup/modo-de-ejecucion)).

### Esperar el botón dentro del programa

Si necesitas esperar una pulsación en medio del programa, usa este bloque:

@block pyb_hub_wait_button

```python
await hub.buttons.wait_for_press()
```

Espera a que se **pulse y se suelte** el botón del robot, y entonces el programa sigue. Con el modo por defecto ya no hace falta para empezar, pero sirve para pausar en un punto. Con `run_task` (modo `once`), pon este bloque al principio de `program` para que el robot espere el botón:

@example iniciar_con_boton.py

- **Mientras el programa espera el botón, ese botón no lo detiene.** En cuanto sigue, el botón vuelve a servir para detener.
- Si el botón ya estaba pulsado cuando llega a este bloque, espera a que lo suelten y a una pulsación nueva.
- **No uses `wait until` con `button is pressed` para empezar**: esa misma pulsación también detendría el programa. Usa este bloque.

> **No probado**: se probó en simulación. Para arrancar sin cable, XRPCode deja el robot configurado para ejecutar el último programa que subiste con **Subir** cuando lo enciendes (según el código del editor); no se ha comprobado en este robot. Los reglamentos de las competencias, como WRO, piden su propio botón de inicio y parada: revisa el del año.

## Detener el programa

@block pyb_stop_program

```python
raise SystemExit
```

Termina el programa en ese punto y detiene los motores.

## Imprimir y comentar

@block pyb_print

@block pyb_comment

```python
print("Hello, Pybricks!")
# Describe your program.
```

`print` escribe en el panel **Shell** del editor. Con las flechas `>` y `<` del final del bloque agregas o quitas textos y valores (por ejemplo, un texto y una lectura del sensor): salen en la misma línea, separados por un espacio, como `print("color", color_sensor.color())`. El comentario no hace nada: sirve para explicar el programa.

## Solo en Python

```python
hub.battery.voltage()    # voltaje de la batería en mV
```
