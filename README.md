# Zarp GTA6 Keybinds

A keybinding editor for Zarp GTA6, in the GTA V style. Assign keys to movement, aim, fire, driving,
sprinting, cover and the rest, add or remove keys per action, and export a `bindings.ini` the engine
reads.

**Live editor:** https://izynu.github.io/Zarp-GTA6-KB/

<img src="docs/media/editor.jpg" alt="The Zarp GTA6 Keybinds editor: actions with their keys, and the generated bindings.ini below" width="100%">

Part of the [Zarp GTA6](https://github.com/izynu/Zarp-GTA6) project by **Zynu** and **Shraddha**.

## What it does

The Zarp GTA6 engine drives the game as an Xbox pad and maps keyboard and mouse input onto that pad.
The mapping lives in `bin\bindings.ini`, one line per pad output:

```
Output = Key, Key
```

The editor covers the actions that file supports: movement and sprint, aim and fire, jump, reload,
crouch, cover, weapon wheel, the camera, the d-pad, pause, and the minigame look keys. Each action
takes any number of keys, so one action can carry a primary key and an alternative.

## Using it

1. Open the [editor](https://izynu.github.io/Zarp-GTA6-KB/).
2. Press **+ Add key** on an action and then press the key or mouse button you want. Press the `x`
   on a key to remove it, or **Clear** to empty an action.
3. Set the options at the bottom: sprint mode, mouse sensitivity, aim behaviour, vertical inversion
   and whether a click works in menus.
4. Press **Download** and put the file at `bin\bindings.ini` in your Zarp GTA6 folder. Or **Copy**
   the text and paste it in yourself.

Nothing you change leaves your browser. The editor keeps your bindings in local storage so they are
still there next time, and the file is generated on your machine.

You can also **Import** an existing `bindings.ini` to bring in keys you already set, including ones
you changed in the game through F10.

## Where the file goes

```
Zarp GTA6/
  bin/
    bindings.ini      <- put the downloaded file here
  options.ini         <- keyboard = on
```

The engine reads `bin\bindings.ini` when `keyboard = on` in `options.ini`. A line with a mistake is
skipped and the rest still work, so a wrong key cannot stop the game from starting.

## Key names the engine accepts

A letter, a digit, `Mouse1` to `Mouse5`, `WheelUp`, `WheelDown`, `Space`, `Shift`, `Ctrl`, `Alt`,
`Tab`, `Enter`, `Esc`, `Backspace`, `Left`, `Right`, `Up`, `Down`, `Delete`, `Insert`, `Home`,
`End`, `PageUp`, `PageDown`, or a `0x` hex code. One key per action entry; no chords.

## Not covered here

Weapon slots 1 to 9, the Caps Lock ability, Numpad flight keys, and H or X in a car are not
available, because the layer drives the game as a pad and a pad has no such buttons.

## Licence

GPL-3.0-or-later, to match Zarp GTA6. See `LICENSE`.

The editor contains no game files and is not affiliated with or endorsed by the game's publisher,
Microsoft, NVIDIA or AMD.
