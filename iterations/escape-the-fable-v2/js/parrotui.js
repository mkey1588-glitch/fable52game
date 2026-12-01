// Talking to the parrot: a little conversation, and a bell song to ring back before it gives up its secret.
import { el, sfx, note, symbolSVG } from './ui.js';
import { RNG, hashStr } from './rng.js';
import { t, getLang, locTheme, locSymbolName } from './i18n.js';

const BELLS = [
  { name: 'red', col: '#c8473c', f: 523 },
  { name: 'teal', col: '#2f8f9c', f: 659 },
  { name: 'gold', col: '#d9a21b', f: 784 },
  { name: 'green', col: '#4d8a3c', f: 988 },
];
const PORTRAIT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" width="120" height="150"><path d="M60 8C28 8 16 34 16 62V132H104V62C104 34 92 8 60 8Z" fill="none" stroke="#b8923a" stroke-width="3"/><path d="M16 132H104M38 12V132M60 8V132M82 12V132" stroke="#b8923a" stroke-width="2" opacity=".55"/><g class="bird"><path d="M50 128L46 96C40 78 44 58 60 54C78 58 82 80 74 98L70 128Z" fill="#d23a2a"/><path d="M48 96C42 84 44 70 52 64L56 104Z" fill="#e2b93b"/><path d="M72 98C80 86 78 70 70 64L66 106Z" fill="#2b62b8"/><circle cx="60" cy="46" r="17" fill="#d23a2a"/><ellipse cx="66" cy="44" rx="9" ry="7" fill="#f3ecd8"/><circle cx="67" cy="43" r="3" fill="#1b1b1d"/><path d="M74 40C86 42 86 54 76 58C78 52 76 48 72 48Z" fill="#2b2622"/><path d="M52 128L50 146M66 128L68 146" stroke="#2b62b8" stroke-width="6"/></g><path d="M22 104H98" stroke="#6e4a2c" stroke-width="5" stroke-linecap="round"/></svg>`;

// st persists on the game: { round, done }.  secret = { symbol, line } or null.  onLearn() is called once.
export function parrotUI(theme, propId, st, secret, onLearn) {
  const P = locTheme(theme).parrot;
  const rng = new RNG(hashStr('song' + propId + theme.id));
  const song = Array.from({ length: 5 }, () => rng.int(0, 3));
  const rounds = [3, 4, 5];
  st.round = st.round || 0;
  let input = [], playing = false, chat = 0, alive = true;

  const root = el('div', { class: 'lockui parrot', tabindex: 0, autofocus: true });
  const bubble = el('div', { class: 'bubble' });
  const say = (text, squawk = true) => { bubble.textContent = text; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); if (squawk) sfx('squawk'); };
  const bells = BELLS.map((b, i) => el('button', { class: 'bell', style: `--c:${b.col}`, title: `${b.name} (${i + 1})`, onclick: () => ring(i) }, el('span', {}), String(i + 1)));
  const dots = el('div', { class: 'songdots' });
  const status = el('p', { class: 'msg' });
  const paint = () => {
    const n = rounds[Math.min(st.round, rounds.length - 1)];
    dots.replaceChildren(...Array.from({ length: st.done ? 0 : n }, (_, i) => el('i', { class: i < input.length ? 'on' : '' })));
    listen.hidden = !secret || st.done;
    bellRow.classList.toggle('off', !secret || !!st.done);
  };
  const flash = (i, ms = 380) => { note(BELLS[i].f, ms / 1000); bells[i].classList.add('lit'); setTimeout(() => bells[i].classList.remove('lit'), ms - 90); };
  const play = () => {
    if (playing || st.done || !secret) return;
    playing = true; input = []; paint();
    const n = rounds[st.round];
    status.textContent = t('parrot.singing', { name: P.name, n });
    song.slice(0, n).forEach((b, k) => setTimeout(() => { if (alive && root.isConnected) flash(b); }, 500 + k * 560));
    setTimeout(() => { playing = false; status.textContent = t('parrot.yourTurn'); }, 600 + n * 560);
  };
  function ring(i) {
    if (playing || st.done || !secret) { if (!playing) flash(i, 260); return; }
    const n = rounds[st.round];
    flash(i, 260);
    if (song[input.length] !== i) {
      input = []; paint(); sfx('wrong');
      say(getLang() === 'zh' ? `嘎！错了，错了！听${P.name}唱！` : `Awk! Wrong, wrong! Listen to ${P.name}!`);
      status.textContent = t('parrot.wrong');
      return;
    }
    input.push(i); paint();
    if (input.length < n) return;
    input = [];
    if (++st.round < rounds.length) {
      const praise = getLang() === 'zh'
        ? [`嘎！不错！再来一遍，更长了！`, `聪明的人类！最后一遍！`][st.round - 1] || '嘎！'
        : ['Awk! Good! Again, longer!', 'Clever human! One more!'][st.round - 1] || 'Awk!';
      say(praise);
      status.textContent = t('parrot.longer');
      paint();
      setTimeout(play, 1400);
      return;
    }
    st.done = true; paint(); sfx('unlock');
    say(secret.line.replace(/^["“]|["”]$/g, ''));
    const symName = locSymbolName(secret.symbol).toLowerCase();
    status.replaceChildren(
      getLang() === 'zh'
        ? el('span', {}, `${P.name}告诉了你它的秘密。秘密带有 `, el('span', { svg: symbolSVG(secret.symbol, 18) }), ` ${symName} 印记，并已抄录到你的笔记本中。`)
        : el('span', {}, `${P.name} has told you its secret. It is marked with a `, el('span', { svg: symbolSVG(secret.symbol, 18) }), ` ${symName} and has been copied into your notebook.`)
    );
    onLearn();
  }
  const talk = (kind) => {
    if (kind === 'hello') {
      return say(getLang() === 'zh'
        ? (chat++ % 2 ? `嘎！${P.name}！漂亮的${P.name}！` : `你好！你好！${P.name}向你问好！`)
        : (chat++ % 2 ? `Awk! ${P.name}! Pretty ${P.name}!` : `Hello! Hello! ${P.name} says hello!`));
    }
    if (kind === 'chat') return say(P.lines[chat++ % P.lines.length]);
    if (st.done) return say(secret.line.replace(/^["“]|["”]$/g, ''));
    if (!secret) return say(getLang() === 'zh' ? `嘎！${P.name}什么也不知道！` : `Awk! ${P.name} knows nothing! Nothing!`);
    say(getLang() === 'zh' ? `秘密！秘密！先陪${P.name}对唱！嘎！` : `Secret! Secret! Sing with ${P.name} first! Awk!`);
    status.textContent = t('parrot.wantSing', { name: P.name });
  };
  const listen = el('button', { class: 'btn primary', onclick: play }, t('parrot.listen'));
  const bellRow = el('div', { class: 'bells' }, bells);
  root.addEventListener('keydown', (e) => {
    if (/^[1-4]$/.test(e.key)) ring(+e.key - 1); else if (e.key === 'l' || e.key === ' ') play(); else return;
    e.preventDefault(); e.stopPropagation();
  });
  const symName = secret ? locSymbolName(secret.symbol).toLowerCase() : '';
  root.append(
    el('div', { class: 'lock-head' }, secret ? el('span', { svg: symbolSVG(secret.symbol, 38) }) : null, el('div', {}, el('h2', {}, t('parrot.title', { name: P.name })), el('p', { class: 'sub' }, secret ? t('parrot.subSecret', { sym: symName }) : t('parrot.subChat')))),
    el('div', { class: 'parrotrow' }, el('div', { class: 'portrait', svg: PORTRAIT }), bubble),
    el('div', { class: 'row' }, el('button', { class: 'btn', onclick: () => talk('hello') }, t('parrot.sayHello')), el('button', { class: 'btn', onclick: () => talk('chat') }, t('parrot.chat')), el('button', { class: 'btn', onclick: () => talk('secret') }, t('parrot.askSecret'))),
    bellRow, dots, el('div', { class: 'row' }, listen), status, el('p', { class: 'keys' }, t('parrot.keys'))
  );
  bubble.textContent = st.done ? secret.line.replace(/^["“]|["”]$/g, '') : t('parrot.greeting');
  status.textContent = st.done ? t('parrot.statusDone', { name: P.name }) : secret ? t('parrot.statusReady') : t('parrot.statusChat', { name: P.name });
  paint();
  root.cleanup = () => { alive = false; };
  return root;
}
