// Names for the people of AD 320. Slaves and the poor go by a single name, very often Greek; freeborn people
// and freedmen by a family name and a personal one (Aurelius above all since the grant of citizenship of 212,
// with the first name it was granted under where the family still uses it: M. Aurelius, T. Flavius, P. Aelius ...);
// the old houses string several family names together. Pure.
const GREEK_M = ['Eutyches', 'Onesimus', 'Hermes', 'Trophimus', 'Zosimus', 'Callistus', 'Epaphroditus', 'Agathopus', 'Nicephorus', 'Philetus', 'Eros', 'Chrysanthus',
  'Hermogenes', 'Alexander', 'Dionysius', 'Stephanus', 'Hyginus', 'Abascantus', 'Euhodus', 'Phoebus', 'Narcissus', 'Symphorus', 'Elpidephorus', 'Cyriacus'];
const LATIN_M = ['Felix', 'Primus', 'Faustus', 'Fortunatus', 'Vitalis', 'Ianuarius', 'Hilarus', 'Restitutus', 'Successus', 'Saturninus', 'Crescens', 'Donatus', 'Iustus',
  'Secundus', 'Sabinus', 'Urbanus', 'Communis', 'Florus', 'Castus', 'Leo', 'Ursus', 'Lupus', 'Quartus', 'Gaudentius'];
const GREEK_F = ['Tyche', 'Eutychia', 'Zosime', 'Chreste', 'Nice', 'Irene', 'Agape', 'Thallusa', 'Helpis', 'Doris', 'Eutychis', 'Syntyche', 'Chrysis', 'Hedone',
  'Philumene', 'Calliste', 'Euphrosyne', 'Tryphaena', 'Melitine', 'Soteris', 'Rhodope', 'Cyrilla'];
const LATIN_F = ['Prima', 'Fortunata', 'Felicula', 'Secunda', 'Successa', 'Victoria', 'Ianuaria', 'Restituta', 'Faustina', 'Vitalis', 'Marcella', 'Sabina', 'Urbana',
  'Iusta', 'Casta', 'Lea', 'Ursa', 'Felicitas', 'Severa', 'Maxima', 'Valentina', 'Crescentina'];
// family names with the first name they carry, weighted towards the imperial ones
const NOMINA = [['Aurelius', 'M.', 26], ['Flavius', 'T.', 9], ['Valerius', 'C.', 8], ['Iulius', 'C.', 8], ['Claudius', 'Ti.', 6], ['Aelius', 'P.', 6], ['Ulpius', 'M.', 4], ['Septimius', 'L.', 4],
  ['Antonius', 'M.', 3], ['Cornelius', 'L.', 3], ['Domitius', 'Cn.', 2], ['Caecilius', 'Q.', 2], ['Pomponius', 'T.', 2], ['Marius', 'C.', 2], ['Petronius', 'P.', 2], ['Statilius', 'T.', 1],
  ['Iunius', 'D.', 1], ['Furius', 'L.', 1], ['Naevius', 'Sex.', 1], ['Vettius', 'A.', 1]];
const COGN_M = ['Victor', 'Felix', 'Maximus', 'Severus', 'Rufinus', 'Marcellinus', 'Constantius', 'Valentinus', 'Proculus', 'Sabinus', 'Florentius', 'Vincentius', 'Crescentius',
  'Iovinus', 'Paulinus', 'Bassus', 'Priscus', 'Martinus', 'Silvanus', 'Maximinus', 'Valens', 'Honoratus', 'Clemens', 'Iulianus', 'Marcianus', 'Germanus', 'Romanus', 'Eusebius', 'Leontius'];
const COGN_F = ['Marcellina', 'Severa', 'Maxima', 'Victorina', 'Sabina', 'Rufina', 'Paulina', 'Procula', 'Prisca', 'Florentia', 'Valentina', 'Constantia', 'Faustina', 'Iusta',
  'Castula', 'Honorata', 'Marciana', 'Romana', 'Eusebia', 'Leontia', 'Iuliana', 'Clementina', 'Veneria', 'Sozusa'];
// the great houses of the fourth-century city and their surnames
const GENTES = ['Anicius', 'Ceionius', 'Rufius', 'Aradius', 'Acilius', 'Vettius', 'Caecina', 'Petronius', 'Ovinius', 'Nummius', 'Memmius', 'Turcius', 'Maecius', 'Egnatius', 'Virius', 'Fabius'];
const COGN_N = ['Albinus', 'Paulinus', 'Rufinus', 'Severus', 'Sabinus', 'Iulianus', 'Probianus', 'Gallicanus', 'Bassus', 'Tuscus', 'Apronianus', 'Placidus', 'Lollianus', 'Faustus',
  'Nepotianus', 'Volusianus', 'Catullinus', 'Tertullus'];
// soldiers of the urban cohorts and the watch: imperial family names, plain surnames, many from the Danube
const COGN_S = ['Valens', 'Victor', 'Maximus', 'Vitalis', 'Mucianus', 'Dizo', 'Bitus', 'Sextus', 'Firmus', 'Ingenuus', 'Martialis', 'Dassius', 'Surus', 'Marcus'];

const fem = (n) => n.replace(/us$/, 'a');
function nomen(r) { let t = 0; for (const n of NOMINA) t += n[2]; let v = r.f() * t; for (const n of NOMINA) { v -= n[2]; if (v <= 0) return n; } return NOMINA[0]; }

// sex: 'm' | 'f'; rank: 0 slave, 1 poor or freed, 2 citizen of some standing, 3 great house, 4 soldier; child: a boy or girl
export function makeName(r, sex, rank, child) {
  const f = sex === 'f';
  if (rank <= 0) return r.pick(r.chance(0.62) ? (f ? GREEK_F : GREEK_M) : (f ? LATIN_F : LATIN_M));
  if (child) return r.pick(f ? COGN_F : COGN_M);
  if (rank === 1) {                                     // a single name in the street; one in three gives the family name as well
    const one = r.pick(r.chance(0.4) ? (f ? GREEK_F : GREEK_M) : (f ? LATIN_F : LATIN_M));
    return r.chance(0.34) ? (f ? fem(nomen(r)[0]) : nomen(r)[0]) + ' ' + one : one;
  }
  if (rank === 4) return r.pick(['Aurelius', 'Flavius', 'Valerius', 'Aurelius']) + ' ' + r.pick(COGN_S);
  if (rank >= 3) { const a = r.pick(GENTES); let b = r.pick(GENTES); if (b === a) b = 'Valerius'; return f ? fem(a) + ' ' + fem(r.pick(COGN_N)) : a + ' ' + b + ' ' + r.pick(COGN_N); }
  const n = nomen(r);
  if (f) return fem(n[0]) + ' ' + r.pick(COGN_F);
  return (r.chance(0.3) ? n[1] + ' ' : '') + n[0] + ' ' + r.pick(COGN_M);
}
