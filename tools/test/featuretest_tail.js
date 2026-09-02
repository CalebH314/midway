
/* ===== HAIR / LIGHTING / VIEW TOGGLE TEST ===== */
let bad = 0;
const fail = m => { bad++; console.log('  FAIL ' + m); };
const meshes = o => { let n = 0; o.traverse(c => { if (c.isMesh) n++; }); return n; };

/* ---- 1. everybody has real hair, and not all the same cut ---- */
{
  if (!CROWD.cuts || CROWD.cuts.length < 4) fail('not enough hairstyles');
  else console.log(CROWD.cuts.length + ' hairstyles: ' + CROWD.cuts.join(', '));
  const built = CROWD.cuts.map(cut => {
    const g = makePerson({ skin: 0xe0b48c, shirt: 0xff2f8e, pants: 0x2a2f45,
                           hair: 0x3a2410, hair_style: cut, eye: 0x2a4a6a, lip: 0xc4626a });
    return { cut, n: meshes(g.userData.head) };
  });
  built.forEach(b => console.log(`  ${b.cut.padEnd(9)} head is ${b.n} meshes`));
  /* two cuts can share a mesh count and still look nothing alike, so compare the
     actual geometry: where every piece sits and how it is scaled */
  const sig = cut => {
    const g = makePerson({ skin: 0xe0b48c, shirt: 0xff2f8e, pants: 0x2a2f45,
                           hair: 0x3a2410, hair_style: cut, eye: 0x2a4a6a, lip: 0xc4626a });
    const parts = [];
    g.userData.head.traverse(c => {
      if (c.isMesh) parts.push([c.position.x, c.position.y, c.position.z,
                                c.scale.x, c.scale.y, c.scale.z].map(v => v.toFixed(3)).join(','));
    });
    return parts.sort().join('|');
  };
  const sigs = new Map(CROWD.cuts.map(c => [c, sig(c)]));
  const uniq = new Set(sigs.values());
  if (uniq.size !== CROWD.cuts.length)
    fail(`only ${uniq.size} of ${CROWD.cuts.length} cuts are geometrically distinct`);
  else console.log(`all ${uniq.size} cuts are geometrically distinct`);
  /* the old head was 5 meshes (neck, skull, one hair blob, two eyes) */
  if (Math.min(...built.map(b => b.n)) < 10)
    fail('some heads are still as bare as the old single-sphere version');
  else console.log('every head is at least 10 meshes (was 5)');
}

/* ---- 2. the crowd actually uses the variety ---- */
{
  const seen = new Set();
  for (let i = 0; i < 200; i++) seen.add(pick(CROWD.cuts));
  if (seen.size < CROWD.cuts.length) fail('some cuts never get picked');
  if (!CROWD.eye || !CROWD.lip) fail('no eye/lip colours to vary faces with');
  else console.log(CROWD.eye.length + ' eye colours, ' + CROWD.lip.length +
                   ' lip colours, ' + CROWD.hair.length + ' hair colours');
  if (crowd.length < 10) fail('crowd did not build');
  else console.log(crowd.length + ' people on the floor, all built without error');
}

/* ---- 3. the room got brighter, but not blown out ---- */
{
  if (!(ambient.intensity > .2)) fail('ambient still too dark: ' + ambient.intensity);
  if (ambient.intensity > .6) fail('ambient blown out: ' + ambient.intensity);
  console.log(`ambient ${ambient.intensity}, exposure ${renderer.toneMappingExposure}, ` +
              `${midwayLights.length} house lights at ${midwayLights[0].intensity}`);
  if (!(renderer.toneMappingExposure > 1.1)) fail('exposure not raised');
}

/* ---- 4. the view toggle flips, persists, and builds a body ---- */
{
  setView('first');
  if (player.view !== 'first') fail('could not set first person');
  if (player.bodyMesh && player.bodyMesh.visible) fail('body showing in first person');
  toggleView();
  if (player.view !== 'third') fail('toggle did not reach third person');
  else console.log('toggles to third person');
  /* drive a frame so the body gets built and placed */
  player.mode = 'walk'; player.pos.set(0, 0, 0); player.yaw = 0; player.pitch = 0;
  updatePlayer(1/60);
  if (!player.bodyMesh) fail('no player body was built for third person');
  else console.log('player body is ' + meshes(player.bodyMesh) + ' meshes');
  if (!player.bodyMesh.visible) fail('player body not visible in third person');
  /* the camera must actually be behind the player, not on top of them */
  const back = Math.hypot(camera.position.x - player.pos.x, camera.position.z - player.pos.z);
  console.log('camera sits ' + back.toFixed(2) + 'm behind the player');
  if (back < .6) fail('third-person camera is not pulled back');
  if (camera.position.y <= player.pos.y + .5) fail('third-person camera is too low');

  toggleView();
  updatePlayer(1/60);
  if (player.view !== 'first') fail('toggle did not return to first person');
  if (player.bodyMesh.visible) fail('body still visible after returning to first person');
  else console.log('body hides again in first person');
  /* first person puts the camera at eye height, on the player */
  const off = Math.hypot(camera.position.x - player.pos.x, camera.position.z - player.pos.z);
  if (off > .05) fail('first-person camera is not on the player');
  else console.log('first-person camera sits on the player at eye height');
}

/* ---- 5. the view preference persists ---- */
{
  setView('third'); saveProgress();
  state.view = 'first'; loadProgress();
  if (state.view !== 'third') fail('view preference did not persist');
  else console.log('view preference survives a reload');
  setView('first');
}

/* ---- 6. the boom pulls in rather than clipping through the room ---- */
{
  setView('third');
  const wall = solids.find(s => !s.top && (s.x1 - s.x0) > 30);
  if (!wall) console.log('  (no long wall found to test against)');
  else {
    /* stand right against the north wall looking at it */
    player.mode = 'walk';
    player.pos.set(0, 0, wall.z1 + .6); player.yaw = Math.PI; player.pitch = 0;
    updatePlayer(1/60);
    const inside = camBlocked(camera.position.x, camera.position.y, camera.position.z);
    if (inside) fail('the third-person camera ended up inside the wall');
    else console.log('boom pulls in when backed against a wall');
  }
  setView('first');
}

console.log(bad ? ('\n>>> ' + bad + ' FEATURE FAILURES') : '\n>>> HAIR / LIGHTS / VIEW OK');
