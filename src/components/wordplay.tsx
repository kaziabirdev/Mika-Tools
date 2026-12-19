import { useEffect, useMemo, useRef, useState } from 'react';
import { TextIO, Chips, Toggle, graphemes } from './texttool';
import { GenShell } from './fungen';
import { CopyButton } from './ui/primitives';
import { NumField } from './calc';

/* ---------- shared word list (curated common English, ~520 words) ---------- */
export const WORDS = `time year people way day man thing woman life child world school state family student group country problem hand part place case week company system program question work government number night point home water room mother area money story fact month lot right study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name team minute idea body kid back parent face others level office door health person art war history party result change morning reason research girl boy moment air teacher force education love human nature light voice whole police mind finally price report son view relationship town road drive arm true federal break difference value building action full model join season society tax director early position player agree especially record pick wear paper space ground form event official matter everyone center couple site project activity star table need court produce oil situation cost industry figure street image itself phone either data cover quite picture clear practice piece land recent describe product doctor wall patient worker news test movie north love support simply third technology catch step baby computer type attention draw film republican tree source red nearly organization choose cause hair look point century evidence window difficult listen soon culture billion chance brother energy period course summer less realize hundred available plant likely opportunity term short letter condition choice place single rule daughter administration south husband congress floor campaign material population well call economy medical hospital church close thousand risk current fire future wrong involve defense anyone increase security bank myself certainly west sport board seek per subject officer private rest behavior deal performance fight throw top quickly past goal second bed order author fill represent focus foreign drop plan blood upon agency push nature color no recently store reduce sound note fine near movement page enter share than common poor other natural race concern like chain follow shoulder mass analyst miss wish claim potential argue settle fight forget charge fine close anyone enjoy network heat failure marriage concern check environment leg dark public various rather laugh guess executive set shake cry spring hope flower range establish meet once avoid letter bad oil situation cost industry figure street image itself phone either data cover quite picture clear practice piece land recent describe product doctor wall patient worker news test movie north love support simply third technology catch step baby computer type attention draw film tree source red nearly organization choose cause hair look century evidence window difficult listen soon culture billion chance brother energy period course summer less realize hundred available plant likely opportunity term short letter condition choice single rule daughter south husband floor campaign material population economy medical hospital church close thousand risk current fire future wrong involve defense anyone increase security bank myself certainly west sport board seek subject officer private rest behavior deal performance fight throw quickly past goal second bed order author fill represent focus foreign drop plan blood agency push nature color recently store reduce sound note fine near movement page enter share common poor natural race concern chain follow shoulder mass analyst miss wish claim potential argue settle forget charge anyone enjoy network heat failure marriage check environment leg dark public various rather laugh guess executive shake cry spring hope flower range establish meet once avoid bad apple banana orange grape lemon mango peach pear plum kiwi melon berry cherry table chair window door garden river ocean mountain forest desert island bridge castle village market kitchen bedroom bathroom mirror candle bottle basket blanket pillow jacket pocket button ribbon silver golden copper iron steel glass plastic wooden paper cotton leather happy sunny cloudy rainy windy snowy stormy bright gentle quiet loud soft hard rough smooth sharp round square circle triangle purple yellow green blue pink brown black white gray violet indigo turquoise magenta crimson amber ivory coral teal navy maroon olive beige lavender salmon khaki bronze ruby pearl opal jade amber topaz garnet quartz crystal diamond emerald sapphire`
  .split(/\s+/).filter((w, i, a) => a.indexOf(w) === i);
export const FIVE = `about above abuse actor acute admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along aloud alpha altar alter amber amend ample angel angle angry ankle apart apple apply apron arena argue arise armor aroma array arrow ashen aside askew asset atlas atom attic audio audit aunt aura auto avail avert avoid awake award aware awful axiom azure bacon badge badly bagel bail bait bake bald bale ball balm band bank bare bark barn base bash basic basil basin basis bask bath bats bawl beam bean bear beat beau beef been beer beet bell belt bench bend bent berry berth beset betel bevel bezel bible bicep bidet biennial bigot bilge bilk bill bind binge bingo biome birch bird birth bison bitty black blade blame bland blank blare blast blaze bleak bleed bleep blend bless blimp blind blink bliss blitz bloat block bloke blond blood bloom blossom blot blow blue blur blurt blush board boast boat bobbin body bogus boil bold bolt bomb bond bone bong bonus bony book boost boot booth borax born boss both bother bottle bottom bounce bound bowel bowl brain brake brand brass brave bread break breed breeze bribe brick bride brief bright bring brink brisk broad broil broke brood brook broom broth brown bruise brush brute bubble buck buddy budget buff bugle build bulb bulk bull bully bump bunch bunk buoy burden burger burst bury bush busy butte buyer bylaw cabin cable cacao cache cactus cadet cage cake calm camel camp canal candy cane canoe canon cape card care cargo carol carry cart carve case cash cast catch cater catty caught cause cave cease cedar cell cent chafe chain chair chalk champ chance chant chaos charm chart chase chasm cheap cheat check cheek cheer cheese chef cherry chess chest chick chief child chili chill chime chin chip chirp chisel choice choir choke choose chop chord chore chose chuck chunk churn chute cider cigar cinch circa cited civil claim clamp clang clank clap clash clasp class claw clay clean clear cleat cleft clerk click cliff climb cling clink clip cloak clock clog clone close cloth cloud clout clove clown club clue clump clung coach coal coast coat cobra cocoa code codify coerce coffee cogent coil coin coke cold collie colon color colt coma comb come comet comfy comic comma common compel comply compost compound concede concept concern concert conclude concrete condense conduct cone confer confess confide confine confirm conflict conform confuse congeal congest connect conquer consent consist console conspire consult contact contain contend content contest context contour control convert convey cook cool copse copy coral cord core cork corn corner corny corp correct corrupt corset cosmic cost cosy couch cough could count county couple course court cousin cove cover covet cower coyly crack craft cramp crane crank crash crass crate crave crawl craze crazy creak cream creek creep creme crepe crept cress crest crew crib cricket cried crier crime crimp crisp critic crop cross crouch crowd crown crude cruel crumb crumpet crunch crush crust crypt crystal cubby cubic cudgel cue cuff cull culprit cult cupboard curate curb curd cure curio curl curry curse curve cushion custom cutie cycle cynic dabble daddy daily dairy daisy dale dame damp dance dandy danger dangle dare dark darn dart dash data date datum daunt dawn daze dazzle dead deaf deal dean dear death debase debate debit debris debt debug debut decay deck decor decoy deed deem deep deer deface defame defeat defect defend defer defile define deflate deflect deform defraud defray defrost deft defuse defy degree deify deign deity delay delete delve demand demise demo demur denim dense dent deny depart depend depict deploy deport depose depot depth deputy derail derange derive descend desert design desire desk despair despise destroy detach detail detain detect deter detest detour deuce devil devise devoid devote devour dewlap dexter dial diary dice dicer dicey dictum dido die diesel diet differ dig digit dilate dilemma dilute dime dimly diner dingo dingy dinner diode dipper dire dirge dirty disco dish disk dismal dismiss dismount dispel disport dispose dispute disrupt dissect dissent dissolve distance distill distinct distort disturb ditch ditto ditty dive diver divide divine divorce dizzy doable dobbin docent docile dock doctor dodge dodgy doer does doggy dogma doing dolce dole doll dolly dolmen dolphin domain donate done donor doodle doom door dope dormant dose dotage dote double doubt dough dove dowdy dowel down dowry doyen dozen draft drag drain drake drama drank drape drastic drawl drawn dread dream dress dried drier drift drill drink drip drive droll drone drool droop drop dross drove drown drudge drug drum drunk dryad dryer dryly dual dubious duchess duck duct dude due duel duet duff dugout duke dull duly dumb dummy dump dune dung dunk duodenum dupery durable during dusk dusky dust duster dusty dutch dutiful duty dwarf dwell dwelt dyeing dyer dying dynamo dynasty each eager eagle early earn earth easel easily east easy eat eater ebony echo éclat ecology edge edgy edict edible edify edit editor educate eerie efface effect effort egg egret eider eight either eject elaborate elastic elbow elder elect elegant element elephant elevate eleven elite elixir elk elm elope else elusive elves email embark embed ember emblem embody embrace emerge emit emotion employ empty enable enact enamel encase enchant encircle enclose encode encore endear ended ending endless endorse endure enemy energy engage engine english engrave enhance enigma enjoy enlarge enlist enrich enroll ensign ensue ensure enter entire entry envoy envy enzyme eon epic epoch epoxy equal equip erase erect erode erotic errand errant error erupt escape essay essence estate esteem esther estop etch ethic ethos etude evade evasion eve even event every evict evidence evoke evolve exact exalt exam example exceed excel except excess excite excuse execute exempt exercise exile exist exit exotic expand expect expel expend expert expire explain explode export expose express extend extent extol extra exude exult eye eyeball eyebrow eyelid eyeliner eyeshadow eyestrain eyetooth eyewash eyewear`
  .split(/\s+/).filter((w) => /^[a-z]{5}$/.test(w)).filter((w, i, a) => a.indexOf(w) === i);
const ALL_WORDS = [...new Set([...WORDS, ...FIVE])];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/* ---------- text style transforms ---------- */
function styled(text: string, upper: number, lower: number, digit?: number, exc?: Record<string, string>): string {
  return [...text].map((c) => {
    if (exc?.[c]) return exc[c];
    if (c >= 'A' && c <= 'Z') return String.fromCodePoint(upper + c.charCodeAt(0) - 65);
    if (c >= 'a' && c <= 'z') return String.fromCodePoint(lower + c.charCodeAt(0) - 97);
    if (digit && c >= '0' && c <= '9') return String.fromCodePoint(digit + c.charCodeAt(0) - 48);
    return c;
  }).join('');
}
const NOTE = 'Real Unicode characters — they paste into social posts, bios and messages. Latin letters (and digits where shown) are converted; other characters pass through unchanged.';

export function BoldText() {
  const [text, setText] = useState('Mika Tools 2026');
  const [style, setStyle] = useState<'bold' | 'italic' | 'bolditalic' | 'sansbold'>('bold');
  const out = useMemo(() => {
    if (style === 'bold') return styled(text, 0x1d400, 0x1d41a, 0x1d7ce);
    if (style === 'italic') return styled(text, 0x1d434, 0x1d44e, undefined, { h: 'ℎ' });
    if (style === 'bolditalic') return styled(text, 0x1d468, 0x1d482);
    return styled(text, 0x1d5d4, 0x1d5ee, 0x1d7ec);
  }, [text, style]);
  return <TextIO input={text} onInput={setText} output={out} sample="Mika Tools 2026" outputLabel="Styled text" downloadName="bold-text.txt"
    options={<><Chips label="Style" value={style} onChange={setStyle} options={[
      { id: 'bold', label: '𝐁𝐨𝐥𝐝' }, { id: 'italic', label: '𝐼𝑡𝑎𝑙𝑖𝑐' },
      { id: 'bolditalic', label: '𝑩𝒐𝒍𝒅 𝒊𝒕𝒂𝒍𝒊𝒄' }, { id: 'sansbold', label: '𝗦𝗮𝗻𝘀 𝗯𝗼𝗹𝗱' }]} />
      <p className="text-sm opacity-70">{NOTE}</p></>} />;
}

export function BubbleText() {
  const [text, setText] = useState('Bubble Text 123');
  const [filled, setFilled] = useState(false);
  const out = useMemo(() => [...text].map((c) => {
    if (c >= 'A' && c <= 'Z') return String.fromCodePoint((filled ? 0x1f150 : 0x24b6) + c.charCodeAt(0) - 65);
    if (c >= 'a' && c <= 'z') return filled ? String.fromCodePoint(0x1f150 + c.charCodeAt(0) - 97) : String.fromCodePoint(0x24d0 + c.charCodeAt(0) - 97);
    if (c >= '1' && c <= '9') return String.fromCodePoint(0x2460 + c.charCodeAt(0) - 49);
    if (c === '0') return '⓪';
    return c;
  }).join(''), [text, filled]);
  return <TextIO input={text} onInput={setText} output={out} sample="Bubble Text 123" outputLabel="Bubble text" downloadName="bubble-text.txt"
    options={<><Toggle label="Filled (negative circled) style" checked={filled} onChange={setFilled} />
      <p className="text-sm opacity-70">{NOTE} Filled style has capitals only, so lowercase is shown as capitals there.</p></>} />;
}

export function SquareText() {
  const [text, setText] = useState('Square Text');
  const [filled, setFilled] = useState(true);
  const out = useMemo(() => [...text].map((c) => {
    const u = c.toUpperCase();
    if (u >= 'A' && u <= 'Z' && /[a-z]/i.test(c)) return String.fromCodePoint((filled ? 0x1f170 : 0x1f130) + u.charCodeAt(0) - 65);
    return c;
  }).join(''), [text, filled]);
  return <TextIO input={text} onInput={setText} output={out} sample="Square Text" outputLabel="Square text" downloadName="square-text.txt"
    options={<><Toggle label="Filled (negative squared) style" checked={filled} onChange={setFilled} />
      <p className="text-sm opacity-70">{NOTE} Squared letters exist in capitals only, so lowercase becomes capitals; digits pass through.</p></>} />;
}

export function VaporwaveText() {
  const [text, setText] = useState('aesthetic vibes');
  const [spaced, setSpaced] = useState(true);
  const out = useMemo(() => [...text].map((c) => {
    if (c === ' ') return spaced ? '　' : ' ';
    const code = c.charCodeAt(0);
    if (code >= 33 && code <= 126) return String.fromCodePoint(0xff01 + code - 33);
    return c;
  }).join(''), [text, spaced]);
  return <TextIO input={text} onInput={setText} output={out} sample="aesthetic vibes" outputLabel="Ｖａｐｏｒｗａｖｅ text" downloadName="vaporwave-text.txt"
    options={<><Toggle label="Wide (ideographic) spaces" checked={spaced} onChange={setSpaced} />
      <p className="text-sm opacity-70">Fullwidth Unicode forms (Ａ-Ｚ, ａ-ｚ, ０-９ and punctuation) — the classic ａｅｓｔｈｅｔｉｃ look, copy-paste ready.</p></>} />;
}

const MIRROR: Record<string, string> = {
  a: 'ɒ', b: 'd', c: 'ɔ', d: 'b', e: 'ɘ', f: 'Ꮈ', g: 'ǫ', h: 'ʜ', i: 'i', j: 'Ⴑ',
  k: 'ʞ', l: 'l', m: 'm', n: 'n', o: 'o', p: 'q', q: 'p', r: 'ɿ', s: 'ƨ', t: 'ƚ',
  u: 'u', v: 'v', w: 'w', x: 'x', y: 'ʏ', z: 'ƹ',
  A: 'A', B: 'ᙠ', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'Ꭾ', G: 'Ꭾ', H: 'H', I: 'I', J: 'ᒐ',
  K: 'ʞ', L: '⅃', M: 'M', N: 'И', O: 'O', P: 'ꟼ', Q: 'Q', R: 'Я', S: 'Ƨ', T: 'T',
  U: 'U', V: 'V', W: 'W', X: 'X', Y: 'Y', Z: 'Ƨ',
  '0': '0', '1': 'Ɩ', '2': 'Ƨ', '3': 'Ɛ', '4': 'ᔭ', '5': 'Ƨ', '6': '∂', '7': 'Γ', '8': '8', '9': '୨',
  '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<',
};
export function MirrorText() {
  const [text, setText] = useState('Mirror');
  const out = useMemo(() => text.split('\n').map((line) =>
    graphemes(line).reverse().map((g) => MIRROR[g] ?? g).join('')).join('\n'), [text]);
  return <TextIO input={text} onInput={setText} output={out} sample="Mirror" outputLabel="Mirrored text" downloadName="mirror-text.txt"
    options={<p className="text-sm opacity-70">Each line is reversed and letters are swapped for their closest mirror look-alikes, so it reads correctly in a mirror. Unicode has no true mirrored Latin alphabet, so a few letters (like G, S, Z) are approximations — labelled honestly.</p>} />;
}

/* ---------- braille grade 1 ---------- */
const BRAILLE: Record<string, string> = {
  a: '⠁', b: '⠃', c: '⠉', d: '⠙', e: '⠑', f: '⠋', g: '⠛', h: '⠓', i: '⠊', j: '⠚',
  k: '⠅', l: '⠇', m: '⠍', n: '⠝', o: '⠕', p: '⠏', q: '⠟', r: '⠗', s: '⠎', t: '⠞',
  u: '⠥', v: '⠧', w: '⠺', x: '⠭', y: '⠽', z: '⠵',
  ',': '⠂', '.': '⠲', '?': '⠦', '!': '⠖', "'": '⠄', '-': '⠤', ':': '⠒', ';': '⠆',
};
const BRAILLE_REV: Record<string, string> = Object.fromEntries(Object.entries(BRAILLE).map(([k, v]) => [v, k]));
export function toBraille(text: string): string {
  let out = ''; let inNumber = false;
  for (const c of text) {
    if (c >= '0' && c <= '9') {
      if (!inNumber) { out += '⠼'; inNumber = true; }
      out += BRAILLE['abcdefghij'[(Number(c) + 9) % 10]];
    } else {
      inNumber = false;
      if (c >= 'A' && c <= 'Z') out += '⠠' + BRAILLE[c.toLowerCase()];
      else if (BRAILLE[c]) out += BRAILLE[c];
      else out += c;
    }
  }
  return out;
}
export function fromBraille(text: string): string {
  let out = ''; let cap = false; let num = false;
  for (const c of text) {
    if (c === '⠠') { cap = true; continue; }
    if (c === '⠼') { num = true; continue; }
    const ch = BRAILLE_REV[c];
    if (ch === undefined) { out += c; cap = false; num = false; continue; }
    if (num && ch >= 'a' && ch <= 'j') { out += String(('abcdefghij'.indexOf(ch) + 1) % 10); continue; }
    num = false;
    out += cap ? ch.toUpperCase() : ch;
    cap = false;
  }
  return out;
}
export function BrailleConverter() {
  const [text, setText] = useState('Hello 123');
  const [dir, setDir] = useState<'to' | 'from'>('to');
  const out = useMemo(() => (dir === 'to' ? toBraille(text) : fromBraille(text)), [text, dir]);
  return <TextIO input={text} onInput={setText} output={out} sample={dir === 'to' ? 'Hello 123' : '⠠⠓⠑⠇⠇⠕ ⠼⠁⠃⠉'}
    inputLabel={dir === 'to' ? 'Your text' : 'Braille'} outputLabel={dir === 'to' ? 'Braille (Grade 1)' : 'Plain text'}
    downloadName="braille.txt"
    options={<><Chips label="Direction" value={dir} onChange={(d) => { setDir(d); setText(d === 'to' ? 'Hello 123' : '⠠⠓⠑⠇⠇⠕ ⠼⠁⠃⠉'); }}
      options={[{ id: 'to', label: 'Text → Braille' }, { id: 'from', label: 'Braille → Text' }]} />
      <p className="text-sm opacity-70">Uncontracted (Grade 1) English Braille with capital sign ⠠ and number sign ⠼. Contractions (Grade 2) are not used, so every letter is spelled out.</p></>} />;
}

/* ---------- NATO ---------- */
const NATO: Record<string, string> = {
  a: 'Alfa', b: 'Bravo', c: 'Charlie', d: 'Delta', e: 'Echo', f: 'Foxtrot', g: 'Golf',
  h: 'Hotel', i: 'India', j: 'Juliett', k: 'Kilo', l: 'Lima', m: 'Mike', n: 'November',
  o: 'Oscar', p: 'Papa', q: 'Quebec', r: 'Romeo', s: 'Sierra', t: 'Tango', u: 'Uniform',
  v: 'Victor', w: 'Whiskey', x: 'X-ray', y: 'Yankee', z: 'Zulu',
  '0': 'Zero', '1': 'One', '2': 'Two', '3': 'Tree', '4': 'Fower', '5': 'Fife',
  '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Niner',
  '.': 'Stop', ',': 'Comma', '-': 'Dash', '/': 'Slash', '@': 'At sign', ' ': '(space)',
};
export function NatoConverter() {
  const [text, setText] = useState('Mika 2026');
  const [dir, setDir] = useState<'to' | 'from'>('to');
  const out = useMemo(() => {
    if (dir === 'to') return [...text.toLowerCase()].map((c) => NATO[c] ?? c).join(' ');
    const rev: Record<string, string> = {};
    for (const [k, v] of Object.entries(NATO)) rev[v.toLowerCase()] = k;
    rev['alpha'] = 'a'; rev['juliet'] = 'j'; rev['three'] = '3'; rev['four'] = '4'; rev['five'] = '5'; rev['nine'] = '9';
    return text.trim().split(/[\s,]+/).filter(Boolean).map((w) => rev[w.toLowerCase()] ?? '?').join('');
  }, [text, dir]);
  return <TextIO input={text} onInput={setText} output={out} sample={dir === 'to' ? 'Mika 2026' : 'Mike India Kilo Alfa'}
    inputLabel={dir === 'to' ? 'Your text' : 'NATO words'} outputLabel={dir === 'to' ? 'NATO phonetic' : 'Plain text'}
    downloadName="nato.txt"
    options={<><Chips label="Direction" value={dir} onChange={(d) => { setDir(d); setText(d === 'to' ? 'Mika 2026' : 'Mike India Kilo Alfa'); }}
      options={[{ id: 'to', label: 'Text → NATO' }, { id: 'from', label: 'NATO → Text' }]} />
      <p className="text-sm opacity-70">Official ICAO/NATO alphabet spellings (Alfa, Juliett) and digit pronunciations (Tree, Fower, Fife, Niner) used in aviation and radio.</p></>} />;
}

/* ---------- pig latin / leet / mocking ---------- */
export function pigLatin(text: string): string {
  return text.replace(/[A-Za-z]+/g, (word) => {
    const lower = word.toLowerCase();
    let res: string;
    if (/^[aeiou]/.test(lower)) res = lower + 'way';
    else {
      const m = lower.match(/^([^aeiouy]*qu|[^aeiou]+)(.*)$/);
      res = m ? m[2] + m[1] + 'ay' : lower + 'ay';
    }
    if (word === word.toUpperCase() && word.length > 1) return res.toUpperCase();
    if (word[0] === word[0].toUpperCase()) return res[0].toUpperCase() + res.slice(1);
    return res;
  });
}
export function PigLatin() {
  const [text, setText] = useState('Hello world, this is pig latin');
  const out = useMemo(() => pigLatin(text), [text]);
  return <TextIO input={text} onInput={setText} output={out} sample="Hello world, this is pig latin"
    outputLabel="Pig Latin" downloadName="pig-latin.txt"
    options={<p className="text-sm opacity-70">Standard rules: vowel-start words gain “way”, consonant clusters move to the end plus “ay” (qu stays together). Capitalisation and punctuation are preserved.</p>} />;
}

const LEET_BASIC: Record<string, string> = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', l: '1', g: '9', b: '8' };
const LEET_ADV: Record<string, string> = { ...LEET_BASIC, a: '@', s: '$', i: '!', c: '(', k: '|<', m: '|\\/|', n: '|\\|', v: '\\/', w: '\\/\\/', x: '><', y: '`/', z: '2', h: '#', u: '|_|', d: '|)', f: '|=', j: '_|', p: '|*', q: '0_', r: '|2' };
export function Leetspeak() {
  const [text, setText] = useState('elite hacker');
  const [level, setLevel] = useState<'basic' | 'advanced'>('basic');
  const out = useMemo(() => {
    const map = level === 'basic' ? LEET_BASIC : LEET_ADV;
    return [...text].map((c) => map[c.toLowerCase()] ?? c).join('');
  }, [text, level]);
  return <TextIO input={text} onInput={setText} output={out} sample="elite hacker" outputLabel="L337sp34k" downloadName="leetspeak.txt"
    options={<Chips label="Level" value={level} onChange={setLevel}
      options={[{ id: 'basic', label: 'Basic (31337)' }, { id: 'advanced', label: 'Advanced' }]} />} />;
}

export function MockingText() {
  const [text, setText] = useState('oh wow, really?');
  const [startUpper, setStartUpper] = useState(false);
  const out = useMemo(() => {
    let i = startUpper ? 1 : 0;
    return [...text].map((c) => {
      if (!/[a-z]/i.test(c)) return c;
      const r = i % 2 === 0 ? c.toLowerCase() : c.toUpperCase();
      i++; return r;
    }).join('');
  }, [text, startUpper]);
  return <TextIO input={text} onInput={setText} output={out} sample="oh wow, really?" outputLabel="mOcKiNg TeXt" downloadName="mocking-text.txt"
    options={<Toggle label="Start with uppercase" checked={startUpper} onChange={setStartUpper} />} />;
}

/* ---------- random words / sentences / paragraphs ---------- */
export function RandomWord() {
  const [len, setLen] = useState<'any' | 'short' | '5' | '6' | 'long'>('any');
  const pool = useMemo(() => ALL_WORDS.filter((w) =>
    len === 'any' ? true : len === 'short' ? w.length <= 4 : len === '5' ? w.length === 5 : len === '6' ? w.length === 6 : w.length >= 7), [len]);
  return <GenShell label="Generate words" downloadName="random-words.txt"
    controls={<Chips label="Word length" value={len} onChange={setLen} options={[
      { id: 'any', label: 'Any' }, { id: 'short', label: 'Short (≤4)' }, { id: '5', label: '5 letters' },
      { id: '6', label: '6 letters' }, { id: 'long', label: 'Long (7+)' }]} />}
    generate={(n) => Array.from({ length: n }, () => pick(pool))}
    note={`Drawn from a built-in list of ${ALL_WORDS.length} common English words (${pool.length} match this length).`} />;
}

const SUBJ = ['The curious cat', 'A small robot', 'My neighbour', 'The old lighthouse keeper', 'A brave little fox', 'The morning baker', 'An adventurous sailor', 'The quiet librarian', 'A cheerful gardener', 'The night train conductor', 'A clever crow', 'The young inventor'];
const VERB = ['discovered', 'painted', 'carried', 'followed', 'built', 'found', 'planted', 'repaired', 'chased', 'invented', 'photographed', 'unlocked'];
const OBJ = ['a silver key', 'a tiny wooden boat', 'an ancient map', 'a basket of lemons', 'a mysterious letter', 'a glowing lantern', 'a forgotten melody', 'a tower of books', 'a jar of fireflies', 'a paper airplane', 'a brass telescope', 'a pocket watch'];
const PLACE = ['beside the river', 'under the old oak tree', 'at the top of the hill', 'in the busy market', 'behind the waterfall', 'on the quiet beach', 'inside the dusty attic', 'near the village fountain', 'across the misty valley', 'below the clock tower'];
const TWIST = ['just as the sun began to rise', 'while the rain tapped on the roof', 'before anyone else had woken up', 'as the church bells rang noon', 'under a sky full of stars', 'while the kettle sang on the stove', 'just before the festival began', 'as the first snow started to fall'];
export function randomSentence(): string {
  return `${pick(SUBJ)} ${pick(VERB)} ${pick(OBJ)} ${pick(PLACE)} ${pick(TWIST)}.`;
}
export function RandomSentence() {
  return <GenShell label="Generate sentences" downloadName="random-sentences.txt" rows
    generate={(n) => Array.from({ length: n }, () => randomSentence())}
    note="Original sentences assembled from built-in parts — handy for writing prompts, typing practice and placeholder copy." />;
}
export function RandomParagraph() {
  const [per, setPer] = useState('5');
  return <GenShell label="Generate paragraphs" downloadName="random-paragraphs.txt" rows defaultCount="3"
    controls={<div className="w-44"><NumField label="Sentences per paragraph" value={per} onChange={setPer} min="1" step="1" /></div>}
    generate={(n) => Array.from({ length: n }, () =>
      Array.from({ length: Math.min(20, Math.max(1, parseInt(per) || 5)) }, () => randomSentence()).join(' '))}
    note="Original generated paragraphs — not lorem ipsum, so they read like real English in mockups." />;
}

/* ---------- decision wheel ---------- */
export function DecisionWheel() {
  const [optionsText, setOptionsText] = useState('Pizza\nSushi\nBurger\nPasta\nSalad\nTacos');
  const [winner, setWinner] = useState('');
  const [spinning, setSpinning] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);
  const options = useMemo(() => optionsText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 24), [optionsText]);
  const COLORS = ['#f43f5e', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  const draw = (angle: number) => {
    const cv = canvasRef.current; if (!cv || options.length === 0) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const S = cv.width, c = S / 2, r = c - 8;
    ctx.clearRect(0, 0, S, S);
    const seg = (Math.PI * 2) / options.length;
    options.forEach((opt, i) => {
      const a0 = angle + i * seg;
      ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, r, a0, a0 + seg); ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length]; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(c, c); ctx.rotate(a0 + seg / 2);
      ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.max(12, Math.min(20, 340 / options.length))}px sans-serif`;
      ctx.textAlign = 'right'; ctx.fillText(opt.slice(0, 18), r - 14, 6); ctx.restore();
    });
    ctx.beginPath(); ctx.arc(c, c, 26, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.stroke();
    // pointer at top
    ctx.beginPath(); ctx.moveTo(c - 14, 2); ctx.lineTo(c + 14, 2); ctx.lineTo(c, 30); ctx.closePath();
    ctx.fillStyle = '#111827'; ctx.fill();
  };
  useEffect(() => { draw(angleRef.current); }); // redraw on options change

  const spin = () => {
    if (options.length < 2 || spinning) return;
    setSpinning(true); setWinner('');
    const seg = (Math.PI * 2) / options.length;
    const target = Math.floor(Math.random() * options.length);
    // pointer at top = -PI/2; want segment `target` centre there at rest
    const finalAngle = -Math.PI / 2 - (target + 0.5) * seg + Math.PI * 2 * 6;
    const start = angleRef.current % (Math.PI * 2);
    const total = finalAngle - start;
    const t0 = performance.now(); const dur = 2600;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      angleRef.current = start + total * ease;
      draw(angleRef.current);
      if (p < 1) requestAnimationFrame(tick);
      else { setSpinning(false); setWinner(options[target]); }
    };
    requestAnimationFrame(tick);
  };
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel space-y-4">
        <div>
          <label htmlFor="wheel-options" className="label">Options (one per line, max 24)</label>
          <textarea id="wheel-options" aria-label="Wheel options" className="input min-h-44 resize-y" value={optionsText} onChange={(e) => setOptionsText(e.target.value)} />
        </div>
        <button type="button" className="btn-primary" onClick={spin} disabled={spinning || options.length < 2}>
          {spinning ? 'Spinning…' : 'Spin the wheel'}
        </button>
        {options.length < 2 && <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">Add at least two options.</p>}
        {winner && <p className="text-xl font-bold" aria-live="polite">Winner: {winner} 🎉</p>}
      </div>
      <div className="panel flex items-start justify-center">
        <canvas ref={canvasRef} width={420} height={420} className="h-auto w-full max-w-[420px]" role="img" aria-label={`Decision wheel with ${options.length} options`} />
      </div>
    </div>
  );
}

/* ---------- random picker ---------- */
export function RandomPicker() {
  const [listText, setListText] = useState('Alice\nBob\nCarol\nDavid\nEmma\nFrank');
  const [elimination, setElimination] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const items = useMemo(() => listText.split('\n').map((s) => s.trim()).filter(Boolean), [listText]);
  const remaining = elimination ? items.filter((i) => !picked.includes(i)) : items;
  const pickOne = () => {
    if (remaining.length === 0) return;
    setPicked((p) => [...p, remaining[Math.floor(Math.random() * remaining.length)]]);
  };
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel space-y-4">
        <div>
          <label htmlFor="picker-list" className="label">List (one item per line)</label>
          <textarea id="picker-list" aria-label="Picker list" className="input min-h-44 resize-y" value={listText}
            onChange={(e) => { setListText(e.target.value); setPicked([]); }} />
        </div>
        <Toggle label="Elimination mode (remove each winner)" checked={elimination} onChange={(v) => { setElimination(v); setPicked([]); }} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={pickOne} disabled={remaining.length === 0}>Pick one</button>
          <button type="button" className="btn-secondary" onClick={() => setPicked([])} disabled={picked.length === 0}>Reset</button>
        </div>
        {elimination && <p className="text-sm opacity-70">{remaining.length} of {items.length} remaining.</p>}
      </div>
      <div className="panel space-y-3">
        <span className="label">Picked</span>
        {picked.length === 0 ? <p className="opacity-70">Nothing picked yet — press “Pick one”.</p> : (
          <>
            <p className="text-3xl font-bold" aria-live="polite">{picked[picked.length - 1]}</p>
            <ol className="list-decimal space-y-1 pl-6" aria-label="Pick history">
              {picked.map((p, i) => <li key={i}>{p}</li>)}
            </ol>
            <CopyButton text={picked.join('\n')} label="Copy picks" />
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- lottery ---------- */
export function LotteryGenerator() {
  const [count, setCount] = useState('6');
  const [max, setMax] = useState('49');
  const [bonusMax, setBonusMax] = useState('0');
  const [lines, setLines] = useState<string[]>([]);
  const generate = () => {
    const n = Math.min(20, Math.max(1, parseInt(count) || 6));
    const m = Math.min(999, Math.max(n, parseInt(max) || 49));
    const b = Math.min(999, Math.max(0, parseInt(bonusMax) || 0));
    const pool = Array.from({ length: m }, (_, i) => i + 1);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const main = pool.slice(0, n).sort((x, y) => x - y);
    setLines([main.join('  ') + (b > 0 ? `   + bonus ${1 + Math.floor(Math.random() * b)}` : '')]);
  };
  useEffect(() => { generate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap gap-4">
          <div className="w-36"><NumField label="Numbers to pick" value={count} onChange={setCount} min="1" step="1" /></div>
          <div className="w-36"><NumField label="Highest number" value={max} onChange={setMax} min="2" step="1" /></div>
          <div className="w-44"><NumField label="Bonus ball max (0 = none)" value={bonusMax} onChange={setBonusMax} min="0" step="1" /></div>
        </div>
        <button type="button" className="btn-primary" onClick={generate}>Generate numbers</button>
        <p className="text-sm opacity-70">For entertainment only. Every combination is equally likely — generated numbers do not improve your odds, and this is not gambling advice.</p>
      </div>
      {lines.length > 0 && (
        <div className="panel space-y-3">
          <span className="label">Your numbers</span>
          <p className="font-mono text-3xl font-bold tracking-wide" aria-live="polite">{lines[0]}</p>
          <CopyButton text={lines[0]} label="Copy numbers" />
        </div>
      )}
    </div>
  );
}

/* ---------- bingo ---------- */
function bingoCard(): (number | 'FREE')[] {
  const cols = [[1, 15], [16, 30], [31, 45], [46, 60], [61, 75]].map(([lo, hi]) => {
    const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, 5);
  });
  const cells: (number | 'FREE')[] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) cells.push(r === 2 && c === 2 ? 'FREE' : cols[c][r]);
  return cells;
}
export function BingoGenerator() {
  const [count, setCount] = useState('1');
  const [cards, setCards] = useState<(number | 'FREE')[][]>(() => [bingoCard()]);
  const gen = () => setCards(Array.from({ length: Math.min(8, Math.max(1, parseInt(count) || 1)) }, () => bingoCard()));
  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-end gap-4">
        <div className="w-36"><NumField label="Cards (1–8)" value={count} onChange={setCount} min="1" step="1" /></div>
        <button type="button" className="btn-primary" onClick={gen}>Generate cards</button>
        <button type="button" className="btn-secondary" onClick={() => window.print()}>Print cards</button>
        <p className="w-full text-sm opacity-70">Standard 75-ball bingo: B 1–15, I 16–30, N 31–45 (centre FREE), G 46–60, O 61–75. Numbers never repeat within a column.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {cards.map((card, ci) => (
          <div key={ci} className="panel" aria-label={`Bingo card ${ci + 1}`}>
            <div className="grid grid-cols-5 text-center text-xl font-black">
              {['B', 'I', 'N', 'G', 'O'].map((l) => <div key={l} className="py-1">{l}</div>)}
            </div>
            <div className="grid grid-cols-5">
              {card.map((cell, i) => (
                <div key={i} className={`flex aspect-square items-center justify-center border border-neutral-300 text-lg font-semibold dark:border-neutral-700 ${cell === 'FREE' ? 'bg-violet-500/15 text-sm font-black' : ''}`}>{cell}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- crossword / wordle helpers ---------- */
export function CrosswordHelper() {
  const [pattern, setPattern] = useState('?a?e?');
  const [contains, setContains] = useState('');
  const matches = useMemo(() => {
    const p = pattern.trim().toLowerCase();
    if (!p) return [];
    const need = contains.toLowerCase().replace(/[^a-z]/g, '').split('');
    return ALL_WORDS.filter((w) => w.length === p.length &&
      [...p].every((ch, i) => ch === '?' || ch === '.' || ch === '_' || w[i] === ch) &&
      need.every((ch) => w.includes(ch))).sort();
  }, [pattern, contains]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap gap-4">
          <div className="w-56">
            <label htmlFor="cw-pattern" className="label">Pattern (? = unknown letter)</label>
            <input id="cw-pattern" aria-label="Crossword pattern" className="input font-mono" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="?a?e?" />
          </div>
          <div className="w-56">
            <label htmlFor="cw-contains" className="label">Must contain letters</label>
            <input id="cw-contains" aria-label="Must contain letters" className="input font-mono" value={contains} onChange={(e) => setContains(e.target.value)} placeholder="e.g. rt" />
          </div>
        </div>
        <p className="text-sm opacity-70">Searches a built-in list of {ALL_WORDS.length} common English words — a helpful subset, not a full dictionary, so a valid answer may occasionally be missing.</p>
      </div>
      <div className="panel space-y-3">
        <span className="label">{matches.length} match{matches.length === 1 ? '' : 'es'}</span>
        {matches.length === 0 ? <p className="opacity-70">No matches in the built-in list for that pattern.</p> : (
          <div className="flex flex-wrap gap-2" aria-label="Crossword matches">
            {matches.slice(0, 200).map((w) => <span key={w} className="rounded-lg bg-neutral-100 px-3 py-1.5 font-mono text-sm font-medium dark:bg-neutral-800/70">{w}</span>)}
          </div>
        )}
      </div>
    </div>
  );
}

export function WordleHelper() {
  const [green, setGreen] = useState('_r___');
  const [yellow, setYellow] = useState('');
  const [grey, setGrey] = useState('');
  const matches = useMemo(() => {
    const g = green.toLowerCase().padEnd(5, '_').slice(0, 5);
    const y = yellow.toLowerCase().replace(/[^a-z]/g, '').split('');
    const gr = new Set(grey.toLowerCase().replace(/[^a-z]/g, '').split(''));
    return FIVE.filter((w) =>
      [...g].every((ch, i) => ch === '_' || ch === '?' || ch === '.' || w[i] === ch) &&
      y.every((ch) => w.includes(ch)) &&
      [...gr].every((ch) => !w.includes(ch) || [...g].includes(ch) || y.includes(ch))).sort();
  }, [green, yellow, grey]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap gap-4">
          <div className="w-48">
            <label htmlFor="wd-green" className="label">Green letters (_ = unknown)</label>
            <input id="wd-green" aria-label="Green letters pattern" className="input font-mono" maxLength={5} value={green} onChange={(e) => setGreen(e.target.value)} placeholder="_r___" />
          </div>
          <div className="w-48">
            <label htmlFor="wd-yellow" className="label">Yellow letters (in word)</label>
            <input id="wd-yellow" aria-label="Yellow letters" className="input font-mono" value={yellow} onChange={(e) => setYellow(e.target.value)} placeholder="e.g. ae" />
          </div>
          <div className="w-48">
            <label htmlFor="wd-grey" className="label">Grey letters (not in word)</label>
            <input id="wd-grey" aria-label="Grey letters" className="input font-mono" value={grey} onChange={(e) => setGrey(e.target.value)} placeholder="e.g. xyz" />
          </div>
        </div>
        <p className="text-sm opacity-70">Filters a built-in list of {FIVE.length} common five-letter words — a helpful subset, not the official answer list. Not affiliated with Wordle or The New York Times.</p>
      </div>
      <div className="panel space-y-3">
        <span className="label">{matches.length} possible word{matches.length === 1 ? '' : 's'}</span>
        {matches.length === 0 ? <p className="opacity-70">No words in the built-in list fit those clues.</p> : (
          <div className="flex flex-wrap gap-2" aria-label="Wordle matches">
            {matches.slice(0, 200).map((w) => <span key={w} className="rounded-lg bg-neutral-100 px-3 py-1.5 font-mono text-sm font-medium uppercase dark:bg-neutral-800/70">{w}</span>)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- typing speed test ---------- */
const PASSAGES = [
  'The quick brown fox jumps over the lazy dog near the river bank.',
  'Good tools should be fast, private and simple to use every day.',
  'Practice makes progress, and small steps each day build real skill.',
  'A gentle rain fell over the quiet village as the lamps came on.',
];
export function TypingSpeedTest() {
  const [passageIdx, setPassageIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finished, setFinished] = useState<{ wpm: number; accuracy: number; seconds: number } | null>(null);
  const passage = PASSAGES[passageIdx];
  const correct = [...typed].filter((c, i) => c === passage[i]).length;
  const liveAccuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;

  const reset = (idx = passageIdx) => { setPassageIdx(idx); setTyped(''); setStartedAt(null); setFinished(null); };
  const onType = (v: string) => {
    if (finished) return;
    const now = performance.now();
    const start = startedAt ?? now;
    if (startedAt === null) setStartedAt(now);
    setTyped(v);
    if (v.length >= passage.length) {
      const seconds = Math.max(0.1, (now - start) / 1000);
      const corr = [...v.slice(0, passage.length)].filter((c, i) => c === passage[i]).length;
      setFinished({
        seconds: Math.round(seconds * 10) / 10,
        accuracy: Math.round((corr / passage.length) * 100),
        wpm: Math.round(((corr / 5) / seconds) * 60),
      });
    }
  };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Chips label="Passage" value={String(passageIdx)} onChange={(v) => reset(Number(v))}
            options={PASSAGES.map((_, i) => ({ id: String(i), label: `Passage ${i + 1}` }))} />
          <button type="button" className="btn-secondary mt-5" onClick={() => reset()}>Restart</button>
        </div>
        <p aria-label="Typing passage" className="rounded-xl bg-neutral-100 p-4 font-mono text-lg leading-relaxed dark:bg-neutral-800/70">
          {[...passage].map((c, i) => (
            <span key={i} className={i < typed.length ? (typed[i] === c ? 'text-emerald-600 dark:text-emerald-400' : 'bg-red-500/25 text-red-700 dark:text-red-300') : ''}>{c}</span>
          ))}
        </p>
        <div>
          <label htmlFor="typing-input" className="label">Type the passage here (timer starts on your first keystroke)</label>
          <textarea id="typing-input" aria-label="Typing input" className="input min-h-24 resize-y font-mono" value={typed}
            onChange={(e) => onType(e.target.value)} placeholder="Start typing…" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
        </div>
        <p className="text-sm opacity-70">Progress: {Math.min(typed.length, passage.length)}/{passage.length} characters · Live accuracy: {liveAccuracy}%</p>
        {finished && (
          <div className="rounded-xl bg-violet-500/10 p-4" aria-live="polite">
            <p className="text-2xl font-black">{finished.wpm} WPM</p>
            <p className="text-sm">Accuracy {finished.accuracy}% · Time {finished.seconds}s · WPM counts correct characters ÷ 5 per minute (standard formula).</p>
          </div>
        )}
      </div>
    </div>
  );
}
