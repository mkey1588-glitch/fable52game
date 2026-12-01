// Text of the "About the reconstruction" dialog and the keyboard help.
// The list of anachronisms is replaced by the data set's own when it provides one (an array
// in the manifest, or anachronisms.json).
import { sourceList, visitorText } from './text.js';
import { el } from './util.js';

const DEFAULT_ABSENT = [
  { name: 'The Third Wall', date: 'begun 41–44 CE', note: 'Agrippa I began a wall round the northern suburb about a decade later. In the early 30s that ground lay outside the city.' },
  { name: 'The finished Temple', date: 'completed in the 60s CE', note: 'Herod began rebuilding about 20 BCE. Work on the enclosure went on until shortly before the revolt (Josephus, Antiquities 20.219); John 2:20 speaks of forty-six years of building.' },
  { name: 'The Via Dolorosa', date: 'medieval and later', note: 'The devotional route walked today took shape many centuries afterwards and starts from the Antonia, the traditional praetorium.' },
  { name: 'The Church of the Holy Sepulchre', date: 'dedicated 335 CE', note: 'Built under Constantine over the traditional sites of Golgotha and the tomb.' },
  { name: 'The Dome of the Rock and al-Aqsa Mosque', date: 'from 691/2 CE', note: 'Built on the Temple platform under the Umayyad caliphs.' },
  { name: 'The present walls and gates of the Old City', date: '1537–1541 CE', note: 'Ottoman, largely on a different line from the walls of the first century.' },
];

function pick(o, keys) {
  for (const k of keys) if (o && o[k] !== undefined && o[k] !== null && o[k] !== '') return String(o[k]);
  return '';
}

// Entries may carry a status; anything unmarked is taken as "did not exist".
// [status, heading, sentence beneath the heading]
const GROUPS = [
  ['did_not_exist', 'Not there in the early 30s CE', 'Much of what a visitor sees in Jerusalem today, and much of what pictures of the period show, came later or had already gone. None of the following stood in the early 30s CE, and none is in the model.'],
  ['different_then', 'Different from the familiar picture', 'These belong to the period, but not in the form in which they are usually imagined or seen today.'],
  ['uncertain', 'Uncertain for these years', 'Whether these existed in the early 30s CE, or in what state, is not settled.'],
  ['existed_often_omitted', 'There then, though often left out', 'These did exist and are easily forgotten in reconstructions.'],
];

function normalise(data) {
  const src = Array.isArray(data) ? data : (data && Array.isArray(data.anachronisms) ? data.anachronisms : null);
  return (src && src.length ? src : DEFAULT_ABSENT).map((item) => {
    if (typeof item === 'string') return { name: item, date: '', note: '', status: 'did_not_exist', sources: [] };
    const status = pick(item, ['status']).toLowerCase();
    return {
      name: visitorText(pick(item, ['name', 'item', 'label', 'title', 'what', 'feature', 'id'])).replace(/[.\s]+$/, ''),
      date: pick(item, ['date', 'built', 'when', 'dates', 'period']),
      // research notes are written for the modellers: instructions to them are taken out
      note: visitorText(pick(item, ['note', 'explanation', 'notes', 'why', 'reason', 'summary', 'description'])),
      status: GROUPS.some((g) => g[0] === status) ? status : 'did_not_exist',
      sources: sourceList(item.sources).filter((t) => !t.href).map((t) => t.text).slice(0, 3),
    };
  }).filter((i) => i.name);
}

function absentSection(data) {
  const items = normalise(data);
  const list = (group) => el('ul', null, items.filter((i) => i.status === group).map((i) => el('li', null,
    el('b', { text: i.name }), i.date ? el('span', { class: 'date', text: ` (${i.date})` }) : null,
    i.note ? `. ${i.note}` : '.',
    i.sources.length ? el('span', { class: 'small', text: ` ${i.sources.join('; ').replace(/[.\s]+$/, '')}.` }) : null)));
  const out = [];
  for (const [key, title, lead] of GROUPS) {
    if (!items.some((i) => i.status === key)) continue;
    out.push(el('h3', { text: title }), el('p', { text: lead }), list(key));
  }
  return out;
}

const METHOD = `
<h2 id="about-method">Evidence and method</h2>
<p>This model shows Jerusalem in a spring of the early 30s CE. The year of the crucifixion is not known for certain; 30 and 33 CE are the dates most often proposed, and the city looked the same in both.</p>
<p>It draws on four kinds of evidence, which do not carry equal weight.</p>
<ul>
<li><b>The ground.</b> The hills and valleys follow the modern terrain, adjusted where excavation shows how much lower the ancient surface lay.</li>
<li><b>Excavated remains.</b> The retaining walls of the Temple platform, the steps and gates on its south side, the Pool of Siloam, the wealthy houses of the Upper City and stretches of the city walls survive and can be measured.</li>
<li><b>Ancient writers.</b> Josephus, who knew the city before its destruction in 70 CE, describes the walls, the Temple and Herod's palace in the <cite>Jewish War</cite> (book 5) and the <cite>Antiquities</cite> (book 15). The Mishnah tractate <cite>Middot</cite>, set down around 200 CE, gives measurements for the Temple's inner courts. The Gospels and Acts mention places in passing.</li>
<li><b>Later tradition.</b> Several places connected with the trial and execution are identified only by Christian tradition recorded from the fourth century onwards.</li>
</ul>
<p>Every named place carries one of four labels.</p>
<dl class="levels">
<dt style="color:var(--attested)">Attested by remains</dt><dd>Surviving remains fix its place, and its form is rebuilt from what was found.</dd>
<dt style="color:var(--reconstructed)">Reconstructed from texts</dt><dd>Known from ancient writers: its place and form are rebuilt from their descriptions, from parallels and from partial remains.</dd>
<dt style="color:var(--traditional)">Traditional identification</dt><dd>Identified by later tradition; it cannot be confirmed from first-century evidence.</dd>
<dt style="color:var(--conjectural)">Conjectural</dt><dd>Its existence, position or form is a scholarly guess. Use “Show what is conjectural” in the Layers panel to tint these in the view.</dd>
</dl>
<p>The Layers panel can also draw lines that are not part of the model: other reconstructions of a wall or a route, works that were built later, and routes fixed by later tradition. They are there for comparison and are switched off to begin with.</p>
<p>Ordinary houses, people, tents and trees are generic filling. They show the character and density of the city, not particular buildings or individuals. The ground beyond the edge of the modelled area is schematic: it continues the terrain into the haze and is not a survey of the surrounding hills.</p>
<p>The lighting follows the sun for Jerusalem's latitude in early spring; the night scenes assume the full moon of Passover. The “Darkness” setting shows the darkness that Mark, Matthew and Luke report from the sixth to the ninth hour as a dust-laden murk. That is one natural reading among several and is offered as an optional view, not as an explanation. Times of day given in the tour are estimates: the Gospels name only a few hours.</p>`;

const DEBATES = `
<h2 id="about-debates">Major debates</h2>
<h3>Where was the praetorium?</h3>
<p>The Gospels say Jesus was taken to Pilate at the praetorium, the governor's headquarters (Mark 15:16; John 18:28). Two places are possible. Herod's palace on the western hill was the grandest residence in the city, and governors are recorded as using it: Philo places Pilate there (<cite>Embassy to Gaius</cite> 299–305), and Josephus describes a later governor, Florus, lodging at the palace and setting up his tribunal in front of it (<cite>Jewish War</cite> 2.301). Most historians therefore place the hearing there. A medieval tradition places it at the Antonia fortress beside the Temple, where the Via Dolorosa begins; the Roman pavement shown to visitors there is now dated to the second century. The tour follows the palace; the Antonia is listed in the Places panel as the traditional alternative.</p>
<h3>Golgotha and the tomb</h3>
<p>The Gospels put the execution outside the city, near the city and where people passed by, with a garden and a newly cut tomb close by (Mark 15:20–22, 29; John 19:17–20, 41). The site inside the Church of the Holy Sepulchre was a disused quarry in the first century, with tombs of that period cut into its sides, and on most reconstructions of the Second Wall it lay outside the city of the early 30s. The identification is first documented in the fourth century, when Constantine's church was built. It fits the evidence and cannot be proved. The Garden Tomb north of the Old City, proposed in the nineteenth century, is generally dated to the Iron Age and so was not a new tomb in the first century.</p>
<h3>The line of the Second Wall</h3>
<p>Josephus says the Second Wall began at the Gennath Gate in the First Wall, enclosed the northern quarter and ended at the Antonia (<cite>Jewish War</cite> 5.146). Neither the gate nor any stretch of the wall has been securely identified (a gate found by Nahman Avigad in the Jewish Quarter has been proposed as the Gennath Gate), so its course is inferred from his description and from the lie of the land. The question matters because the traditional Golgotha has to fall outside it. The model draws a line that leaves the quarry outside, as most reconstructions do, and treats the wall's course as conjectural.</p>
<h3>Where did the council meet?</h3>
<p>The Mishnah places the great Sanhedrin in the Chamber of Hewn Stone within the Temple (<cite>Middot</cite> 5:4; <cite>Sanhedrin</cite> 11:2). Josephus mentions a council chamber near the Xystus, by the western side of the Temple enclosure (<cite>Jewish War</cite> 5.144), and a rabbinic tradition holds that the court left the Chamber of Hewn Stone forty years before the Temple was destroyed. Mark and Matthew set a night hearing at the high priest's house and a further consultation at dawn (Mark 14:53–65; 15:1); Luke has the council meet only at daybreak (Luke 22:66). The house of Caiaphas has not been found; the places shown to visitors on the south-western hill are traditional.</p>`;

const SOURCES = `
<h2 id="about-sources">Sources</h2>
<h3>Ancient</h3>
<ul>
<li>Josephus, <cite>Jewish War</cite> 5.136–247 (the city, its walls, the Temple, the Antonia, the palace); <cite>Antiquities</cite> 15.380–425 (the rebuilding of the Temple).</li>
<li>Mishnah, tractate <cite>Middot</cite> (the Temple's courts and their measurements).</li>
<li>Philo, <cite>Embassy to Gaius</cite> 299–305 (Pilate in Herod's palace).</li>
<li>The Gospels of Matthew, Mark, Luke and John; the Acts of the Apostles.</li>
<li>Eusebius, <cite>Life of Constantine</cite> 3.25–40 (the building of the church at the tomb).</li>
</ul>
<h3>Modern</h3>
<ul>
<li>Nahman Avigad, <cite>Discovering Jerusalem</cite> (1983).</li>
<li>Dan Bahat, <cite>The Illustrated Atlas of Jerusalem</cite> (1990).</li>
<li>Raymond E. Brown, <cite>The Death of the Messiah</cite> (1994).</li>
<li>Hillel Geva (ed.), <cite>Ancient Jerusalem Revealed</cite> (1994).</li>
<li>Shimon Gibson and Joan E. Taylor, <cite>Beneath the Church of the Holy Sepulchre, Jerusalem</cite> (1994).</li>
<li>Lee I. Levine, <cite>Jerusalem: Portrait of the City in the Second Temple Period</cite> (2002).</li>
<li>Jodi Magness, <cite>The Archaeology of the Holy Land</cite> (2012).</li>
<li>Ehud Netzer, <cite>The Architecture of Herod, the Great Builder</cite> (2006).</li>
<li>Leen Ritmeyer, <cite>The Quest: Revealing the Temple Mount in Jerusalem</cite> (2006).</li>
</ul>
<p class="small">Each place in the Places panel lists the sources used for it.</p>`;

export function renderAbout(container, anachronisms, isFixture, partial = false) {
  container.innerHTML = METHOD + DEBATES;
  const absent = el('section', null,
    el('h2', { id: 'about-absent', text: 'Anachronisms and common misconceptions' }),
    el('p', { text: 'What the city of the early 30s CE did not yet have, what it had in another form, and what is often left out of pictures of it.' }),
    absentSection(anachronisms));
  container.append(absent);
  container.insertAdjacentHTML('beforeend', SOURCES);
  if (isFixture) {
    container.insertAdjacentHTML('afterbegin', '<p class="small" style="margin-bottom:14px">You are looking at preview data: a schematic placeholder, not the finished reconstruction.</p>');
  } else if (partial) {
    container.insertAdjacentHTML('afterbegin', '<p class="small" style="margin-bottom:14px">This is a work in progress: the terrain, the places and the tour are in place, but only part of the city has been built so far.</p>');
  }
}

// Each row: [keys, what]. A key written as '/' or 'or' is plain text between key caps.
const HELP = [
  ['Modes', [
    [['1'], 'Overview'], [['2'], 'Walk at street level'], [['3'], 'Free flight'],
  ]],
  ['Overview', [
    [['Drag'], 'Turn the view'], [['Right-drag'], 'Move across the ground'], [['Wheel'], 'Zoom towards the pointer'],
    [['Double-click'], 'Fly to that point'], [['W', 'A', 'S', 'D'], 'Move'], [['Q', 'E'], 'Turn'], [['+', '−'], 'Zoom'],
  ]],
  ['Walk', [
    [['Click'], 'Look with the mouse; Esc releases it'], [['W', 'A', 'S', 'D'], 'Walk'], [['↑', '↓'], 'Walk forward, back'],
    [['←', '→', 'or', 'Q', 'E'], 'Turn'], [['PgUp', 'PgDn'], 'Look up, down'], [['Shift'], 'Run'],
    [['R'], 'Unstick: move to open ground'],
  ]],
  ['Fly', [
    [['W', 'A', 'S', 'D'], 'Fly'], [['←', '→'], 'Turn'], [['PgUp', 'PgDn'], 'Look up, down'], [['Q', 'E'], 'Down, up'], [['Shift'], 'Faster'],
    [['Click'], 'Look with the mouse'],
  ]],
  ['The Final Week', [
    [['T'], 'Open the tour'], [['←', '→'], 'Previous, next stop (in Overview)'], [['Space'], 'Play or pause'],
  ]],
  ['View', [
    [['P'], 'Places'], [['L'], 'Layers'], [['B'], 'Show or hide labels'], [['C'], 'Tint what is conjectural'], [['M'], 'Show or hide the map'],
    [['[', ']'], 'Earlier, later in the day'], [['Home'], 'Back to the whole city'], [['N'], 'Face north (or press the compass)'],
    [['H', 'or', '?'], 'This help'], [['Esc'], 'Close a panel'],
  ]],
  ['Touch', [
    [['One finger'], 'Turn the view'], [['Two fingers'], 'Move and zoom'], [['Walk'], 'Left pad to walk; drag to look'],
    [['Overview button'], 'Pressed again: back to the whole city'],
  ]],
];

export function renderHelp(container) {
  const caps = (keys) => keys.flatMap((k, i) => [i ? ' ' : null, k === 'or' || k === '/' ? k : el('kbd', { text: k })]);
  container.replaceChildren(...HELP.map(([title, rows]) => el('section', null,
    el('h2', { text: title }),
    el('dl', null, rows.flatMap(([keys, what]) => [el('dt', null, caps(keys)), el('dd', { text: what })])))));
}
