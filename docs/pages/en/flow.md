# Control, logic and math

These are the usual Blockly blocks, with the Pybricks look. They produce normal Python.

## Repeat {#repetir}

@block controls_repeat_ext

```python
for count in range(10):
    await wait(0)
    ...
```

@block pyb_forever

@block controls_whileUntil {"fields":{"MODE":"WHILE"}}

@block controls_whileUntil {"fields":{"MODE":"UNTIL"}}

```python
while condition:
    ...
while not condition:
    ...
```

@block controls_for

```python
for count in range(1, 11):
    ...
```

@block controls_flow_statements

`break` leaves the loop and `continue` jumps to the next round.

> Every block loop adds an `await wait(0)` so it does not freeze the multitask: see [Wait and multitask](#/wait-multitask).

## Decide {#decidir}

@block controls_if

@block controls_if {"extraState":{"hasElse":true}}

```python
if distance.distance() < 150:
    ...
else:
    ...
```

> **Careful**: the `if/else` block is a little smaller than the Pybricks one, because it uses the Blockly gear to add `else if` and `else`, instead of the ⌃⌄ arrows.

## Logic {#logica}

@block logic_compare

@block logic_operation

@block logic_negate

@block logic_boolean

Compare numbers (`=`, `≠`, `<`, `≤`, `>`, `≥`), combine conditions (`and`, `or`), negate (`not`) and `true`/`false`.

## Math {#matematica}

@block math_number

@block math_arithmetic

@block math_single

@block math_round

@block math_random_int

@block math_constrain

`random_int` gives a random integer. `constrain` limits a number between a minimum and a maximum, useful to limit the correction of a line follower.

## Text and lists {#texto-y-listas}

@block text

@block text_join

@block lists_create_with

@block lists_getIndex

@block lists_setIndex

@block lists_length

## Variables {#variables}

The **Variables** category creates named variables. A variable stores a number, a text or a list.

> **Careful**: the library variables (`left_motor`…) do not appear in the variables menu; those are created in `set up`.
