// Headlines from the world of medicine, for the nerve endings at the edges of the pages. International, and ranked by
// standing: named leading journals, most cited first. Titles and links only, never abstracts. Shared by the helper on
// Vercel (api/world.js), the script that saves a copy (scripts/save-world.mjs) and the tests.

const TOP = ['N Engl J Med', 'Lancet', 'JAMA', 'BMJ', 'Nat Med', 'Nature', 'Science', 'Cell'];
const NEURO_J = ['Lancet Neurol', 'JAMA Neurol', 'Nat Rev Neurol', 'Brain', 'Neurology', 'Ann Neurol', 'J Neurol Neurosurg Psychiatry', 'Stroke', 'Epilepsia', 'Neuro Oncol'];
const SURGERY_J = ['J Neurosurg', 'J Neurosurg Spine', 'J Neurosurg Pediatr', 'Neurosurgery', 'Acta Neurochir (Wien)', 'Br J Neurosurg', 'World Neurosurg'];
const SCIENCE_J = ['Nat Neurosci', 'Neuron', 'Nat Biomed Eng', 'Nat Commun', 'Nat Hum Behav'];
const LEADING = [...TOP, ...NEURO_J, ...SCIENCE_J, 'J Neurosurg', 'Neurosurgery', 'Lancet Digit Health', 'Sci Robot', 'JAMA Netw Open', 'Circulation', 'Eur Heart J', 'J Clin Oncol', 'Lancet Oncol', 'Ann Surg', 'JAMA Surg', 'Br J Surg', 'Gut', 'Ann Intern Med'];
const NOTE_J = [...new Set([...LEADING, ...SURGERY_J, 'Sci Transl Med', 'Lancet Infect Dis', 'Clin Infect Dis', 'Eur J Neurol', 'J Neurol', 'Neurosurg Focus', 'Neurosurg Rev', 'Spine J', 'Eur Spine J'])];
// a phrase is matched whole; with a wildcard, which a quoted phrase cannot hold, every one of its words must be there
const term = x => !/[ -]/.test(x) ? 'TITLE:' + x : x.includes('*') ? '(' + x.split(/[ -]/).map(w => 'TITLE:' + w).join(' AND ') + ')' : `TITLE:"${x}"`;
const title = (...a) => '(' + a.map(term).join(' OR ') + ')';
const journals = a => '(' + a.map(j => `JOURNAL:"${j}"`).join(' OR ') + ')';
const BRAIN = title('brain', 'neuro*', 'stroke', 'epilepsy', 'glioma', 'glioblastoma', 'spinal', 'parkinson*', 'alzheimer*', 'dementia', 'multiple sclerosis', 'migraine');
const cited = (name, query, days = 365) => ({ name, query, days, sort: 'cited' });
const newest = (name, query, days) => ({ name, query, days, sort: 'new' });

export const LISTS = {
  landmark: cited('Landmark trials', 'PUB_TYPE:"Randomized Controlled Trial" AND ' + journals(TOP)),
  surgery: cited('The best of surgery', title('surgery', 'surgical', 'operative', 'resection', 'transplantation', 'laparoscopic', 'robotic', 'craniotomy', 'thrombectomy') + ' AND ' + journals(['N Engl J Med', 'Lancet', 'JAMA', 'BMJ', 'Nat Med', 'JAMA Surg', 'Ann Surg', 'Br J Surg', 'Lancet Oncol', 'J Neurosurg', 'Neurosurgery', 'Stroke'])),
  brain: cited('Brain and nerve', BRAIN + ' AND ' + journals([...TOP, ...NEURO_J, 'Nat Neurosci', 'Neuron', 'J Neurosurg', 'Neurosurgery'])),
  medicine: cited('Medicine this year', journals(['N Engl J Med', 'Lancet', 'JAMA', 'BMJ', 'Nat Med'])),
  tech: cited('Technology that could change care', title('robot*', 'implant*', 'wearable*', 'brain-computer interface', 'artificial intelligence', 'gene therapy', 'base editing', 'neuroprosthe*', 'bioprint*', 'organoid*', 'focused ultrasound', 'deep brain stimulation') + ' AND ' + journals(['Nat Biomed Eng', 'Sci Robot', 'Sci Transl Med', 'Nat Med', 'Nature', 'Science', 'Lancet Digit Health', 'NPJ Digit Med', 'N Engl J Med', 'Lancet', 'Nat Biotechnol'])),
  fresh: newest('New in the top journals', BRAIN + ' AND ' + journals([...TOP, 'Lancet Neurol', 'Nat Neurosci', 'Neuron', 'JAMA Neurol']), 45),
  guide: cited('Guidelines the world uses', '(PUB_TYPE:"Practice Guideline" OR PUB_TYPE:"Guideline" OR TITLE:guideline*) AND ' + journals([...LEADING, 'Intensive Care Med', 'Crit Care Med', 'Eur Stroke J', 'World J Emerg Surg', 'Diabetes Care'])),
  teach: cited('How doctors learn', title('medical student*', 'medical education', 'simulation', 'surgical training', 'clinical teaching', 'residents') + ' AND ' + journals(['BMC Med Educ', 'Med Educ', 'Med Teach', 'Acad Med', 'J Surg Educ', 'JAMA Netw Open'])),
  free: cited('Free to read reviews', 'PUB_TYPE:Review AND OPEN_ACCESS:Y AND ' + journals([...LEADING, 'Nat Rev Dis Primers', 'Signal Transduct Target Ther'])),
  science: cited('How the brain works', title('brain', 'neurons', 'cortex', 'cortical', 'hippocamp*', 'memory', 'glia', 'astrocyte*', 'consciousness') + ' AND ' + journals(['Nature', 'Science', 'Cell', 'Nat Neurosci', 'Neuron', 'Nat Hum Behav'])),
  life: cited('Music, sport and language', title('music', 'musicians', 'bilingual*', 'football', 'soccer', 'dance', 'cooking') + ' AND ' + title('brain', 'cognitive', 'cognition', 'neural', 'dementia', 'concussion', 'memory') + ' AND ' + journals([...LEADING, 'Br J Sports Med', 'Sci Rep', 'Neuropsychologia', 'Cereb Cortex', 'Cortex', 'Front Hum Neurosci'])),
  trials: { name: 'Trials recruiting now', kind: 'trials', query: '"brain-computer interface" OR "deep brain stimulation" OR "focused ultrasound" OR neuroprosthesis OR glioblastoma OR "spinal cord injury"' },
  laureates: { name: 'Nobel laureates', kind: 'laureates' },
  surgeons: { name: 'Great surgeons', kind: 'surgeons' },
};

// The home page has three gaps, each with its own pair; every other page has one pair, shared out down the page.
export const PAGES = {
  home: { left: ['landmark', 'tech', 'surgeons'], right: ['surgery', 'science', 'laureates'] },
  about: { left: ['medicine'], right: ['laureates'] },
  now: { left: ['tech'], right: ['trials'] },
  'clinical-experience': { left: ['surgery'], right: ['surgeons'] },
  research: { left: ['brain'], right: ['landmark'] },
  teaching: { left: ['guide'], right: ['teach'] },
  writing: { left: ['free'], right: ['science'] },
  life: { left: ['life'], right: ['laureates'] },
  collaborate: { left: ['trials'], right: ['fresh'] },
};

// Checked by hand on 22 December 2026 against each person's Wikipedia entry, which the name links to.
export const SURGEONS = [
  ['Christiaan Barnard', 'South Africa', 'Performed the first human-to-human heart transplant, in 1967', 'Christiaan_Barnard'],
  ['T. S. Kanaka', 'India', 'Asia’s first female neurosurgeon', 'T._S._Kanaka'],
  ['Gazi Yaşargil', 'Türkiye and Switzerland', 'The father of modern microneurosurgery', 'Gazi_Yaşargil'],
  ['René Favaloro', 'Argentina', 'Pioneered coronary bypass surgery', 'René_Favaloro'],
  ['Harvey Cushing', 'United States', 'The father of modern neurosurgery', 'Harvey_Cushing'],
  ['Wu Mengchao', 'China', 'The father of Chinese liver surgery', 'Wu_Mengchao'],
  ['Catherine Hamlin', 'Australia and Ethiopia', 'Co-founded the Addis Ababa Fistula Hospital', 'Catherine_Hamlin'],
  ['Magdi Yacoub', 'Egypt', 'A pioneer of heart valve surgery', 'Magdi_Yacoub'],
  ['Paul Tessier', 'France', 'The father of modern craniofacial surgery', 'Paul_Tessier'],
  ['Latunde Odeku', 'Nigeria', 'A pioneer of neurosurgery in Africa', 'Latunde_Odeku'],
  ['Thomas Starzl', 'United States', 'Performed the first human liver transplant, in 1963', 'Thomas_Starzl'],
  ['B. Ramamurthi', 'India', 'Often called the father of neurosurgery in India', 'B._Ramamurthi'],
  ['Alim Louis Benabid', 'France', 'Helped develop deep brain stimulation for Parkinson’s disease', 'Alim_Louis_Benabid'],
  ['Denis Mukwege', 'DR Congo', 'Gynaecologist who shared the Nobel Peace Prize in 2018', 'Denis_Mukwege'],
  ['Wilder Penfield', 'Canada', 'Mapped the functions of the human brain', 'Wilder_Penfield'],
  ['Euryclides Zerbini', 'Brazil', 'Performed Latin America’s first heart transplant, in 1968', 'Euryclides_de_Jesus_Zerbini'],
  ['Alexa Canady', 'United States', 'The first African American woman board-certified in neurosurgery', 'Alexa_Canady'],
  ['John Charnley', 'England', 'Pioneered the hip replacement', 'John_Charnley'],
].map(([t, meta, more, page]) => ({ t, meta, more, u: 'https://en.wikipedia.org/wiki/' + encodeURI(page) }));
// Laureates left out of an honour roll: a conviction for child abuse, racist statements, and membership of the Nazi party.
const LEFT_OUT = /Gajdusek|James (D\. )?Watson|Forssmann/;

const NOTES = {
  'arteriovenous': ['arteriovenous malformation*', 'cavernous malformation*', 'cavernoma', 'dural arteriovenous'],
  'brain-abscess': ['brain abscess', 'intracranial abscess', 'subdural empyema', 'cerebral abscess'],
  'brain-stem': ['brainstem', 'bell palsy', 'cranial nerve', 'trigeminal neuralgia'],
  'cervical': ['cervical myelopathy', 'cervical radiculopathy', 'cervical spondylotic', 'cervical disc'],
  'dementia': ['dementia', 'alzheimer*', 'lewy body'],
  'hydrocephalus': ['hydrocephalus', 'ventriculoperitoneal', 'csf shunt'],
  'spinal-tum': ['spinal tumor*', 'spinal metasta*', 'ependymoma', 'spinal cord tumor*', 'intradural'],
  'subarachnoid': ['subarachnoid hemorrhage', 'subarachnoid haemorrhage', 'intracranial aneurysm*'],
  'encephalitis': ['encephalitis'],
  'epilepsy-surg': ['epilepsy surgery', 'temporal lobectomy', 'drug-resistant epilepsy'],
  'functional-neuro': ['deep brain stimulation', 'focused ultrasound thalamotomy', 'microvascular decompression', 'intrathecal baclofen'],
  'guillain': ['guillain-barre', 'miller fisher syndrome'],
  'headache': ['migraine', 'cluster headache', 'intracranial hypotension', 'trigeminal neuralgia', 'headache disorders'],
  'horners': ['horner syndrome', 'cervical artery dissection', 'carotid artery dissection', 'carotid dissection'],
  'huntington': ['huntington disease', 'huntington\'s disease', 'huntingtin', 'chorea'],
  'idiopathic-intra': ['idiopathic intracranial hypertension', 'pseudotumor cerebri', 'papilledema', 'venous sinus stenting'],
  'lumbar': ['lumbar disc', 'lumbar disk', 'sciatica', 'cauda equina', 'lumbar radiculopathy'],
  'meningioma': ['meningioma*'],
  'myasthenia': ['myasthenia gravis', 'lambert-eaton'],
  'neuromyelitis': ['neuromyelitis optica', 'autoimmune encephalitis', 'nmda receptor encephalitis', 'myelin oligodendrocyte glycoprotein'],
  'parkinson-plus': ['multiple system atrophy', 'progressive supranuclear palsy', 'corticobasal', 'dementia with lewy bodies'],
  'peripheral': ['peripheral neuropathy', 'polyneuropathy', 'carpal tunnel', 'charcot-marie-tooth', 'neuropathic pain'],
  'pituitary': ['pituitary adenoma', 'pituitary adenomas', 'pituitary tumors', 'pituitary neuroendocrine', 'transsphenoidal', 'craniopharyngioma', 'acromegaly', 'cushing disease'],
  'radiation-neuro': ['radiosurgery', 'stereotactic radiation', 'stereotactic radiotherapy', 'radiation necrosis', 'whole brain radiotherapy', 'whole brain radiation', 'cranial irradiation'],
  'traumatic': ['traumatic brain injury','concussion', 'subdural hematoma'],
};
export const termsFor = slug => { const k = Object.keys(NOTES).find(k => slug.startsWith(k)); return k ? NOTES[k] : null; };

const CODES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = s => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (m, h, d, n) => { const c = h ? parseInt(h, 16) : +d; return n ? CODES[n.toLowerCase()] ?? m : c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ''; });
export function cleanTitle(s) {
  let t = String(s ?? '');
  for (let i = 0; i < 3; i++) t = decode(t).replace(/<\/?[a-z][^<>]*>/gi, '');
  return t.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
}

const NOT_A_PAPER = /^(commentary|corrigend|errat|correction|author correction|letter|reply|response|editorial|in reply|in memoriam|retract)|supplement|: reply/i;
const iso = t => new Date(t).toISOString().slice(0, 10);
const when = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('Sept', 'Sep');
export function pickPapers(results, { sort }, now, most = 9) {
  const seen = {}, today = iso(now);
  return results.filter(x => /^10\.\S+$/.test(x.doi ?? '') && x.title && !NOT_A_PAPER.test(x.title) && x.firstPublicationDate <= today)
    .sort((a, b) => sort === 'cited' ? b.citedByCount - a.citedByCount : b.firstPublicationDate.localeCompare(a.firstPublicationDate))
    .filter(x => (seen[x.journalTitle] = (seen[x.journalTitle] ?? 0) + 1) <= 3).slice(0, most)
    .map(x => ({ t: cleanTitle(x.title), meta: x.journalTitle + ' · ' + (sort === 'cited' && x.citedByCount > 0 ? `cited ${x.citedByCount.toLocaleString('en-GB')} time${x.citedByCount === 1 ? '' : 's'}` : when(x.firstPublicationDate)), u: 'https://doi.org/' + encodeURI(x.doi) }));
}

const turn = (a, by, n) => Array.from({ length: Math.min(n, a.length) }, (_, i) => a[(by + i) % a.length]);
async function loadList(list, { fetch, now }) {
  const day = Math.floor(now / 864e5);
  const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(8000), headers: { accept: 'application/json' } }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
  if (list.kind === 'surgeons') return turn(SURGEONS, day * 3 % SURGEONS.length, 9);
  if (list.kind === 'laureates') {
    const L = (await get('https://api.nobelprize.org/2.1/laureates?nobelPrizeCategory=med&limit=300')).laureates
      .filter(l => l.knownName?.en && +l.nobelPrizes[0].awardYear >= 1950 && !LEFT_OUT.test(l.knownName.en)).sort((a, b) => a.id - b.id);
    return Array.from({ length: Math.min(9, L.length) }, (_, i) => L[(day * 9 + i * 31) % L.length]).map(l => {
      const y = l.nobelPrizes[0], from = l.birth?.place?.countryNow?.en;
      return { t: cleanTitle(l.knownName.en), meta: `Nobel Prize ${y.awardYear}${from ? ' · born in ' + from : ''}`, more: cleanTitle(y.motivation?.en).replace(/^for/, 'For'), u: 'https://www.nobelprize.org/laureate/' + (+l.id) };
    });
  }
  if (list.kind === 'trials') {
    const d = await get('https://clinicaltrials.gov/api/v2/studies?format=json&pageSize=9&filter.overallStatus=RECRUITING&query.titles=' + encodeURIComponent(list.query) + '&sort=LastUpdatePostDate:desc');
    return d.studies.map(s => { const p = s.protocolSection, at = [...new Set((p.contactsLocationsModule?.locations ?? []).map(l => l.country).filter(Boolean))];
      return { t: cleanTitle(p.identificationModule.briefTitle), meta: 'Recruiting' + (at.length === 1 ? ' · ' + at[0] : at.length ? ` · ${at.length} countries` : ''), u: 'https://clinicaltrials.gov/study/' + p.identificationModule.nctId }; }).filter(i => /NCT\d{8}$/.test(i.u));
  }
  const q = `${list.query} AND SRC:MED AND LANG:eng AND HAS_ABSTRACT:Y AND FIRST_PDATE:[${iso(now - list.days * 864e5)} TO ${iso(now)}] NOT PUB_TYPE:"Retracted Publication" NOT PUB_TYPE:Letter NOT PUB_TYPE:Editorial NOT PUB_TYPE:Comment`;
  const d = await get('https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=lite&pageSize=100&sort=' + encodeURIComponent(list.sort === 'cited' ? 'CITED desc' : 'P_PDATE_D desc') + '&query=' + encodeURIComponent(q));
  return pickPapers(d.resultList.result, list, now, 12);
}

export function listsOf(key) {
  if (Object.hasOwn(PAGES, key)) { const p = PAGES[key]; return { left: p.left.map(k => LISTS[k]), right: p.right.map(k => LISTS[k]) }; }
  const t = key.startsWith('notes/') ? termsFor(key.slice(6)) : null;
  return t && { left: [cited('Most cited on this topic', title(...t) + ' AND ' + journals(NOTE_J), 1825)], right: [newest('New on this topic', title(...t) + ' AND ' + journals(NOTE_J), 730)] };
}

// { left: [list], right: [list] }, a list being { name, items } or null when its source could not be read. Null for an unknown page.
export async function loadPage(key, { fetch = globalThis.fetch, now = Date.now() } = {}) {
  const want = listsOf(String(key)); if (!want) return null;
  const all = [...want.left, ...want.right], got = await Promise.all(all.map(l => loadList(l, { fetch, now }).catch(() => null)));
  const seen = new Set(), out = got.map((items, i) => { const keep = items?.filter(x => !seen.has(x.u) && seen.add(x.u)).slice(0, 9); return keep?.length ? { name: all[i].name, items: keep } : null; });
  return { left: out.slice(0, want.left.length), right: out.slice(want.left.length) };
}
