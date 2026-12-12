# Tests

The editor's behaviour, checked in a real browser through the Chrome DevTools
Protocol. No npm packages are needed.

```sh
cd docs
node ../tests/run.js "file://$(pwd)/index.html" ../tests/behaviour.js
```

`run.js` starts headless Chromium, opens the page, runs `behaviour.js` in it and
prints the results as JSON. Against the live site:

```sh
node tests/run.js https://izynu.github.io/Zarp-GTA6-KB/ tests/behaviour.js
```

The checks cover: the default bindings matching the engine's shipped file, adding
a key, adding a mouse button, removing a key, clearing an action, the duplicate-key
warning, cancelling with Escape, key-name normalisation for arrows and function
keys, the settings controls, persistence, reset, import, and that every output the
engine parses is emitted.
