# Licenses and credits

> **Important**: this page summarizes the licenses that were reviewed in the project files. **It is not legal advice.** If you are going to distribute the fork, confirm the conditions with the full licenses.

## This fork (SideCore) {#este-fork-sidecore}

**SideCore**, by Sidewit, is a **derivative work of XRPCode**, which is licensed under the **GNU GPL version 3** (`LICENSE` file). For that reason the changes in this fork (the Pybricks look, the blocks, the Python panel and this documentation) are distributed under the **GPL 3**, the same as `pybricks_xrp.py`, which also uses XRPLib, also GPL 3.

If you share the fork, the GPL 3 requires you to hand over the source code and keep the same license.

## Components it uses {#componentes-que-usa}

| Component | License | What for |
|---|---|---|
| [XRPCode](https://github.com/Open-STEM/XRPCode) (Open-STEM) | GPL 3 | The editor the fork is built on |
| [XRP_MicroPython / XRPLib](https://github.com/Open-STEM/XRP_MicroPython) | GPL 3 | The robot library, on which `pybricks_xrp` runs |
| [Blockly](https://developers.google.com/blockly) | Apache 2.0 | The blocks |
| [marked](https://github.com/markedjs/marked) | MIT | Showing this documentation |

## About Pybricks {#sobre-pybricks}

- This project **does not use Pybricks code**. `pybricks_xrp.py` is our own implementation that copies the **names** and the **behavior described in its [public documentation](https://docs.pybricks.com)**.
- The text of that documentation and the Pybricks code are MIT licensed, but **the images of its blocks are "all rights reserved"** and **were not copied**. They were used only to measure sizes, corners and colors. The block icons are our own drawings.
- The Pybricks block editor is a paid feature of that project; **this fork does not replace it or copy it**.

## Trademarks {#marcas}

Pybricks, LEGO, SPIKE, XRP, Open-STEM, FIRST, WRO and the other names belong to their owners. This project is **not affiliated with or endorsed by** any of them.

## How to contribute {#como-contribuir}

If you find an error in the library or in the documentation, the most useful thing is a **test report on a real robot**: which robot, which program, what you expected and what happened, with the numbers from the [acceptance tests](#/calibrar).
