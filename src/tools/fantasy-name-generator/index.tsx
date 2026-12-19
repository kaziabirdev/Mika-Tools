import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick, randInt } from '../../components/gen';

const STYLES: Record<string, { start: string[]; mid: string[]; end: string[]; surname: string[] }> = {
  elf: {
    start: ['Ael', 'Lia', 'Thal', 'Syl', 'Elen', 'Fael', 'Ithil', 'Loth', 'Mir', 'Nael', 'Ser', 'Taur', 'Val', 'Aer', 'Cel'],
    mid: ['a', 'e', 'i', 'ia', 'ie', 'u', 'ae', ''],
    end: ['ndil', 'thien', 'riel', 'las', 'mir', 'nor', 'wen', 'thas', 'driel', 'lith', 'vain', 'sian'],
    surname: ['Moonwhisper', 'Starfall', 'Silverleaf', 'Dawnbrook', 'Nightbreeze', 'Thistledown', 'Rivensong', 'Galewind', 'Fernshade', 'Lakesong'],
  },
  dwarf: {
    start: ['Bal', 'Dur', 'Thor', 'Gim', 'Brom', 'Kaz', 'Dwal', 'Far', 'Nor', 'Rurik', 'Hald', 'Brun', 'Gord', 'Sten', 'Karg'],
    mid: ['a', 'i', 'o', 'u', ''],
    end: ['in', 'ur', 'ek', 'or', 'im', 'an', 'uk', 'is', 'on', 'ar'],
    surname: ['Ironfist', 'Stonebeard', 'Goldvein', 'Hammerfall', 'Deepdelver', 'Anvilheart', 'Coalbeard', 'Runeforge', 'Mountainborn', 'Grimstone'],
  },
  orc: {
    start: ['Gro', 'Mok', 'Zug', 'Urg', 'Shag', 'Naz', 'Ghor', 'Brak', 'Muz', 'Skarn', 'Vorg', 'Dush', 'Kraz', 'Rag', 'Thok'],
    mid: ['a', 'u', 'o', ''],
    end: ['g', 'sh', 'k', 'z', 'th', 'mash', 'gash', 'nuk', 'zub', 'rak'],
    surname: ['Skullsplitter', 'Ironjaw', 'Bloodfang', 'Bonecrusher', 'Warhowl', 'Stonefist', 'Nightmaw', 'Grimtusk', 'Ashmaker', 'Doomcaller'],
  },
  human: {
    start: ['Ald', 'Bran', 'Ced', 'Ed', 'Gar', 'Hal', 'Ken', 'Mar', 'Os', 'Rod', 'Wil', 'Bren', 'Cor', 'Dun', 'Fen'],
    mid: ['a', 'e', 'i', 'o', ''],
    end: ['ric', 'win', 'mund', 'ford', 'ley', 'ton', 'gar', 'den', 'rick', 'ward'],
    surname: ['Ashford', 'Blackwood', 'Fairwind', 'Goldcrest', 'Hawthorne', 'Ironwood', 'Kingsley', 'Ravensworth', 'Stonebridge', 'Winterbourne'],
  },
  dragon: {
    start: ['Vy', 'Sma', 'Dra', 'Kha', 'Zer', 'Azo', 'Ign', 'Py', 'Vor', 'Thra', 'Syl', 'Mor', 'Kael', 'Rha', 'Xan'],
    mid: ['ra', 'go', 'za', 'mi', 'tho', 'ka', 'si', ''],
    end: ['x', 'th', 'gon', 'rax', 'mir', 'zoth', 'kar', 'dax', 'vyr', 'nis'],
    surname: ['the Ember Tyrant', 'the Storm Sovereign', 'Keeper of the Ashen Hoard', 'the Mountain That Flies', 'the Last of the Sky Kings', 'Warden of the Deep Fire', 'the Gilded Terror', 'Voice of the Volcano'],
  },
};

export default function FantasyNameGenerator() {
  const [race, setRace] = useState('elf');
  return (
    <GenShell label="Generate fantasy names" downloadName="fantasy-names.txt"
      note="Original syllable-built names in classic fantasy styles — free to use in your stories and games."
      controls={<Chips label="Style" value={race} onChange={setRace} options={[
        { id: 'elf', label: 'Elf' }, { id: 'dwarf', label: 'Dwarf' }, { id: 'orc', label: 'Orc' },
        { id: 'human', label: 'Human noble' }, { id: 'dragon', label: 'Dragon' }]} />}
      generate={(n) => unique(n, () => {
        const s = STYLES[race];
        let name = pick(s.start) + pick(s.mid) + pick(s.end);
        if (randInt(1, 10) <= 7) name += race === 'dragon' ? `, ${pick(s.surname)}` : ` ${pick(s.surname)}`;
        return name;
      })}
    />
  );
}
