
/* ===== BUILD / PLAY-EVERY-MACHINE SMOKE TEST ===== */
console.log('BUILD OK · machines:', machines.length, '· solids:', solids.length,
            '· crowd:', crowd.length);
started = true;
state.credits = 100000; state.tickets = 5000;
let failures = 0;
for (const m of machines) {
  try {
    state.credits = 100000;
    startGame(m);
    for (let f = 0; f < 240; f++) {
      mouse.dx = Math.sin(f*.3)*12; mouse.dy = Math.cos(f*.21)*9;
      mouse.down = (f % 40) < 22; mouse.clicked = f % 40 === 0; mouse.released = f % 40 === 22;
      keys.KeyW = f%17<9; keys.KeyA = f%23<7; keys.KeyD = f%29<6; keys.KeyS = f%31<5;
      keys.Space_p = f%55===0;
      if (f % 37 === 0) { keys.Digit1_p = true; keys.Digit3_p = true; keys.Enter_p = true; }
      m.update(1/60, m);
      keys.Digit1_p = keys.Digit3_p = keys.Enter_p = false;
      updatePlayer(1/60);
    }
    if (m.finish && !m.done) m.finish(m);
    for (let f = 0; f < 30; f++) m.update(1/60, m);
    exitGame();
  } catch (e) {
    failures++;
    console.log('  FAIL ' + m.name + ' -> ' + e.message);
    console.log('       ' + (e.stack || '').split('\n')[1]);
  }
}
try {
  for (let i = 0; i < 4000; i++) {
    player.pos.set(Math.sin(i*.37)*36, 0, Math.cos(i*.29)*24);
    player.yaw = i * .1; keys.KeyW = true;
    updatePlayer(1/60); updateInteract();
    if (!isFinite(player.pos.x) || !isFinite(player.pos.z)) throw new Error('NaN position at ' + i);
  }
} catch (e) { failures++; console.log('  FAIL collision -> ' + e.message); }
try { updateAmbient(1/60); updateCrowd(1/60); updateOrdnance(1/60); updateGhosts(1/60);
      updatePolice(1/60); updateApproaches(1/60); }
catch (e) { failures++; console.log('  FAIL world tick -> ' + e.message); }
console.log(failures ? ('\n>>> ' + failures + ' FAILURE(S)') : '\n>>> ALL GREEN');
