
/* ===== SOUND / PAUSE / QUIT TEST ===== */
let bad = 0;
const fail = m => { bad++; console.log('  FAIL ' + m); };

/* ---- 1. the sound toggle flips, reports, and persists ---- */
{
  sfx.setMuted(false);
  if (sfx.isMuted()) fail('setMuted(false) did not unmute');
  const a = sfx.toggleMute();
  if (!a || !sfx.isMuted()) fail('toggle did not mute');
  const b = sfx.toggleMute();
  if (b || sfx.isMuted()) fail('toggle did not unmute again');
  console.log('mute toggles both ways');

  /* it must work before any audio graph exists — nothing is built until the
     first sound plays, so the flag has to stand on its own */
  sfx.setMuted(true);
  if (!sfx.isMuted()) fail('cannot mute before the audio graph is built');
  else console.log('mute works before the audio context exists');
  sfx.setMuted(false);
}

/* ---- 2. the preference survives a reload ---- */
{
  state.muted = true; saveProgress();
  state.muted = false;
  loadProgress();
  if (state.muted !== true) fail('mute preference did not persist');
  else console.log('mute preference survives a reload');
  state.muted = false; saveProgress();
}

/* ---- 3. the UI reflects the state ---- */
{
  sfx.setMuted(false); syncSoundUI();
  const onTxt = ui.soundBtn.textContent;
  if (!/SOUND/.test(onTxt)) fail('sound button does not read as on: ' + onTxt);
  if (ui.soundBtn.classList.contains('off')) fail('button dimmed while sound is on');
  sfx.setMuted(true); syncSoundUI();
  const offTxt = ui.soundBtn.textContent;
  if (offTxt === onTxt) fail('the button looks the same muted and unmuted');
  if (!ui.soundBtn.classList.contains('off')) fail('button not dimmed while muted');
  if (!/OFF/.test(ui.pauseSoundBtn.textContent)) fail('pause-screen sound button out of sync');
  console.log(`button reads "${onTxt}" / "${offTxt}", pause screen agrees`);
  sfx.setMuted(false); syncSoundUI();
}

/* ---- 4. pause freezes the world ---- */
{
  started = true; paused = false;
  ui.paused.classList.add('hide');
  setPaused(true);
  if (!paused) fail('setPaused(true) did not pause');
  if (ui.paused.classList.contains('hide')) fail('pause overlay not shown');
  else console.log('pause overlay shown');

  /* nothing that advances the world may move while paused */
  const guest = crowd.find(c => !c.isCop && !c.removed && c.ghost <= 0);
  const before = { x: guest.x, z: guest.z, play: playMs };
  for (let i = 0; i < 120; i++) frame(performance.now() + i * 16);
  if (guest.x !== before.x || guest.z !== before.z) fail('the crowd kept moving while paused');
  else console.log('crowd frozen while paused');
  if (playMs !== before.play) fail('the playtime limiter kept ticking while paused');
  else console.log('playtime limiter frozen while paused');

  setPaused(false);
  if (paused) fail('could not unpause');
  else console.log('resumes cleanly');
}

/* ---- 5. pausing is a no-op before you have entered ---- */
{
  started = false; paused = false;
  setPaused(true);
  if (paused) fail('paused while not even in the building');
  else console.log('cannot pause from the front door');
  started = true;
}

/* ---- 6. quit saves, leaves, and does not hand out a second starting float ---- */
{
  started = true; paused = false;
  state.credits = 123; state.tickets = 456;
  const bootEl = document.getElementById('boot');
  bootEl.classList.add('hide');
  quitToMenu();
  if (started) fail('still running after quit');
  if (bootEl.classList.contains('hide')) fail('did not return to the front door');
  else console.log('quit returns you to the front door');
  if (!ui.hud.classList.contains('hide')) fail('HUD left up after quitting');
  /* the balance must be exactly as you left it */
  state.credits = 0; state.tickets = 0;
  loadProgress();
  if (state.credits !== 123 || state.tickets !== 456)
    fail(`quit did not save the balance (got ${state.credits}/${state.tickets})`);
  else console.log('quit saved the balance (123 credits / 456 tickets)');
  /* the starting float is one-off, guarded by everEntered */
  if (typeof everEntered === 'undefined') fail('no guard against re-granting the float');
  else console.log('re-entry is guarded by everEntered = ' + everEntered);
}

/* ---- 7. the lockout is not something you can quit out of ---- */
{
  started = true; grassLocked = true;
  const bootEl = document.getElementById('boot');
  bootEl.classList.add('hide');
  quitToMenu();
  if (!started) fail('quitting escaped the touch-grass lockout');
  else console.log('quit refuses to bypass the lockout');
  grassLocked = false; started = true;
}

console.log(bad ? ('\n>>> ' + bad + ' UX FAILURES') : '\n>>> SOUND / PAUSE / QUIT OK');
