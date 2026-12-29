// The board you can flip, and a more useful button for people who aren't on Windows.
const $ = id => document.getElementById(id), form = $('picks'), board = $('board'), calm = matchMedia('(prefers-reduced-motion:reduce)');
const TELLS = {
  solder: ['Solder lines.', 'Every path is solder, laid along the underside. No wires needed.', 'under'],
  mixed: ['Solder and wire.', 'Short paths are solder. Two longer ones become a wire on top.', 'top'],
  top: ['Wires on top.', '8 wires on top, and 10 underneath where a part is in the way.', 'top'],
  under: ['Wires underneath.', '24 wires, soldered pin to pin. The parts side stays clean.', 'under'],
};
const src = (style, side) => `img/board-${style}-${side}.webp`; let turn = 0, seen = 'under';
async function show() {
  const { style, side } = Object.fromEntries(new FormData(form)), me = ++turn, [name, text] = TELLS[style], next = new Image(); next.src = src(style, side);
  $('tells').replaceChildren(Object.assign(document.createElement('strong'), { textContent: name }), ' ' + text);
  await next.decode().catch(() => {}); if (me !== turn) return;
  const flip = side !== seen && !calm.matches; seen = side;
  if (flip) { await board.animate({ transform: ['scaleX(1)', 'scaleX(.02)'] }, { duration: 130, easing: 'cubic-bezier(.4,0,1,1)' }).finished; if (me !== turn) return; }
  board.src = next.src; board.alt = `${side === 'top' ? 'Top' : 'Underside'} of a line follower board. ${name} ${text}`;
  if (flip) board.animate({ transform: ['scaleX(.02)', 'scaleX(1)'] }, { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' });
}
form.hidden = false; form.addEventListener('change', e => { if (e.target.name === 'style') form.elements.side.value = TELLS[e.target.value][2]; show(); });
addEventListener('load', () => { for (const s in TELLS) for (const f of ['top', 'under']) new Image().src = src(s, f); });

const agent = navigator.userAgent, windows = /Windows NT/.test(agent), mac = /Macintosh/.test(agent) && navigator.maxTouchPoints < 2;
if (!windows) {
  const get = $('download'), send = $('send'); send.hidden = false; get.hidden = true;
  $('facts').textContent = mac ? 'ZeroBee runs on Windows. The Mac version isn\'t ready yet.' : 'ZeroBee runs on Windows 10 and 11, so open this page on your computer to download it.';
  send.addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    if (navigator.share) { try { await navigator.share({ title: 'ZeroBee', url }); } catch { /* closed without sharing */ } return; }
    try { await navigator.clipboard.writeText(url); $('said').textContent = 'Link copied. Paste it in a message to yourself.'; } catch { $('said').textContent = `Copy this link: ${url}`; }
  });
}
