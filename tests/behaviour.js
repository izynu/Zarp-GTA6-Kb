(() => {
  const R = { checks: [], errors: [] };
  const ok = (name, cond, extra) => R.checks.push({ name, pass: !!cond, extra: extra === undefined ? null : extra });
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));

  try {
    // start from a clean slate so a previous run cannot leak in
    try { localStorage.removeItem("zarp-kb-v1"); } catch(e) {}
    // ---- structure ----
    const rows = qa('.row');
    ok('rows rendered', rows.length >= 20, rows.length);
    ok('sections rendered', qa('.section').length >= 6, qa('.section').length);
    ok('output textarea exists', !!q('#out'));

    // ---- defaults come from the shipped bindings.ini ----
    const out0 = q('#out').value;
    ok('output has MoveUp = W', /^MoveUp = W$/m.test(out0));
    ok('output has LT = Mouse2', /^LT = Mouse2$/m.test(out0));
    ok('output has SprintMode = tap', /^SprintMode = tap$/m.test(out0));
    ok('output has MenuMouse = 0', /^MenuMouse = 0$/m.test(out0));
    ok('output keeps header comment', out0.startsWith('# Mouse and keyboard as a pad'));

    // ---- add a key to MoveUp ----
    const moveRow = qa('.row').find(r => r.dataset.out === 'MoveUp');
    ok('MoveUp row present', !!moveRow);
    const addBtn = moveRow.querySelector('.add');
    addBtn.click();

    // listening placeholder shows
    ok('listening state shown', !!q('.key.listen'));

    // dispatch a keydown for 'T'
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true, cancelable: true }));
    ok('T added to MoveUp', /^MoveUp = W, T$/m.test(q('#out').value), (q('#out').value.match(/^MoveUp = .*$/m) || [])[0]);

    // ---- add a mouse button to RT ----
    const rtRow = qa('.row').find(r => r.dataset.out === 'RT');
    rtRow.querySelector('.add').click();
    document.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true }));
    ok('RT gained a duplicate-friendly entry', (q('#out').value.match(/^RT = .*$/m) || [''])[0].includes('Mouse1'));

    // ---- remove a key ----
    const rtRow2 = qa('.row').find(r => r.dataset.out === 'RT');
    const chips = rtRow2.querySelectorAll('.key:not(.unbound):not(.listen)');
    const before = chips.length;
    const removeBtn = rtRow2.querySelector('.key button');
    removeBtn.click();
    const rtRow3 = qa('.row').find(r => r.dataset.out === 'RT');
    const after = rtRow3.querySelectorAll('.key:not(.unbound):not(.listen)').length;
    ok('removing a key reduces count', after === before - 1, { before, after });

    // ---- clear ----
    const escRow = qa('.row').find(r => r.dataset.out === 'Menu');
    const clearBtn = Array.from(escRow.querySelectorAll('.btn')).find(b => b.textContent === 'Clear');
    clearBtn.click();
    ok('clear empties the action', /^Menu = $/m.test(q('#out').value));
    const emptyRow = qa('.row').find(r => r.dataset.out === 'Menu');
    ok('cleared action shows Not bound', !!emptyRow.querySelector('.key.unbound'));

    // ---- conflicts ----
    const wRow = qa('.row').find(r => r.dataset.out === 'MoveDown');
    wRow.querySelector('.add').click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', bubbles: true, cancelable: true }));
    const conflictText = q('#conflicts').textContent;
    ok('conflict warning appears', /bound twice/.test(conflictText), conflictText.slice(0, 80));

    // ---- add key, then Escape cancels ----
    const jRow = qa('.row').find(r => r.dataset.out === 'X');
    const beforeJ = q('#out').value;
    jRow.querySelector('.add').click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    ok('escape cancels listening', !q('.key.listen'));
    ok('escape changed nothing', q('#out').value === beforeJ);

    // ---- special keys normalise ----
    const dRow = qa('.row').find(r => r.dataset.out === 'View');
    dRow.querySelector('.add').click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    ok('ArrowLeft normalises to Left', /^View = V, Left$/m.test(q('#out').value), (q('#out').value.match(/^View = .*$/m)||[])[0]);

    // ---- settings ----
    q('#sensitivity').value = '0.060';
    q('#sensitivity').dispatchEvent(new Event('change', { bubbles: true }));
    ok('sensitivity writes through', /^Sensitivity = 0\.0?6$/m.test(q('#out').value), (q('#out').value.match(/^Sensitivity = .*$/m)||[])[0]);

    const mm = q('#menuMouse');
    mm.value = '1';
    mm.dispatchEvent(new Event('change', { bubbles: true }));
    ok('menu mouse writes through', /^MenuMouse = 1$/m.test(q('#out').value));

    // ---- persistence ----
    const stored = localStorage.getItem('zarp-kb-v1');
    ok('state persisted to localStorage', !!stored && stored.includes('MoveUp'));

    // ---- reset ----
    q('#reset').click();
    ok('reset restores MoveUp = W', /^MoveUp = W$/m.test(q('#out').value));
    ok('reset restores MenuMouse = 0', /^MenuMouse = 0$/m.test(q('#out').value));
    ok('reset restores Menu action', /^Menu = Esc$/m.test(q('#out').value));

    // ---- import ----
    // importIni is internal; exercise it through the same path the UI uses by
    // simulating the prompt then confirming the parsed output.
    const realPrompt = window.prompt;
    window.prompt = () => "MoveUp = Z\nSensitivity = 0.080\nBogus = X";
    q('#import').click();
    window.prompt = realPrompt;
    ok('import applies a known line', /^MoveUp = Z$/m.test(q('#out').value), (q('#out').value.match(/^MoveUp = .*$/m)||[])[0]);
    ok('import applies settings', /^Sensitivity = 0\.0?8$/m.test(q('#out').value), (q('#out').value.match(/^Sensitivity = .*$/m)||[])[0]);
    ok('import ignores unknown output', !/Bogus/.test(q('#out').value));

    // ---- output line count sanity ----
    const lines = q('#out').value.split('\n');
    ok('every action line is Output = ...', lines.filter(l => l && !l.startsWith('#')).every(l => /^[A-Za-z]+ = /.test(l)));

    // ---- engine contract: every output the engine knows is present ----
    const engineOutputs = ["A","B","X","Y","LB","RB","LS","RS","Menu","View","DpadUp","DpadDown","DpadLeft","DpadRight","LT","RT","MoveLeft","MoveRight","MoveDown","MoveUp","LookLeft","LookRight","LookDown","LookUp","Sprint"];
    const emitted = q('#out').value.split('\n').filter(l => /^[A-Za-z]+ = /.test(l)).map(l => l.split('=')[0].trim());
    const missing = engineOutputs.filter(k => !emitted.includes(k));
    ok('all engine outputs emitted', missing.length === 0, missing);

    // ---- a bad sensitivity is refused, not written ----
    q('#sensitivity').value = '0';
    q('#sensitivity').dispatchEvent(new Event('change', { bubbles: true }));
    ok('zero sensitivity refused', !/^Sensitivity = 0$/m.test(q('#out').value));
    q('#sensitivity').value = 'abc';
    q('#sensitivity').dispatchEvent(new Event('change', { bubbles: true }));
    ok('non-numeric sensitivity refused', !/Sensitivity = NaN/m.test(q('#out').value));

  } catch (e) {
    R.errors.push(e.message + '\n' + e.stack);
  }
  return R;
})()
