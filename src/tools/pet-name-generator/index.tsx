import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const PETS: Record<string, string[]> = {
  dog: ['Buddy', 'Max', 'Bella', 'Charlie', 'Luna', 'Rocky', 'Daisy', 'Milo', 'Ruby', 'Oscar', 'Coco', 'Leo', 'Rosie', 'Archie', 'Molly', 'Teddy', 'Pepper', 'Duke', 'Willow', 'Bear', 'Hazel', 'Bruno', 'Sadie', 'Frankie', 'Ginger', 'Rex', 'Poppy', 'Simba', 'Nala', 'Ziggy'],
  cat: ['Whiskers', 'Mittens', 'Shadow', 'Luna', 'Oliver', 'Milo', 'Bella', 'Simba', 'Chloe', 'Leo', 'Lily', 'Felix', 'Cleo', 'Oscar', 'Mochi', 'Pepper', 'Salem', 'Willow', 'Ginger', 'Smokey', 'Tiger', 'Pearl', 'Jasper', 'Hazel', 'Miso', 'Oreo', 'Pumpkin', 'Socks', 'Zelda', 'Noodle'],
  bird: ['Kiwi', 'Sunny', 'Sky', 'Pepper', 'Mango', 'Coco', 'Rio', 'Pip', 'Azure', 'Echo', 'Juno', 'Milo', 'Peaches', 'Skye', 'Tweety', 'Blue', 'Olive', 'Ziggy', 'Clover', 'Banjo', 'Willow', 'Saffron', 'Pixel', 'Comet', 'Maple', 'Indigo', 'Biscuit', 'Fable', 'Opal', 'Wren'],
  fish: ['Bubbles', 'Goldie', 'Finley', 'Coral', 'Splash', 'Nemo', 'Pearl', 'Reef', 'Tide', 'Marlin', 'Azure', 'Pebble', 'Sunny', 'Wave', 'Onyx', 'Lagoon', 'Finn', 'Caspian', 'Misty', 'Anchor', 'Sushi', 'Betta', 'Comet', 'Drift', 'Harbor', 'Indigo', 'Kelp', 'Lotus', 'Mako', 'Neptune'],
  rabbit: ['Clover', 'Hazel', 'Thumper', 'Snowball', 'Pepper', 'Willow', 'Mochi', 'Biscuit', 'Daisy', 'Coco', 'Maple', 'Pip', 'Juniper', 'Milo', 'Pearl', 'Basil', 'Honey', 'Fern', 'Oat', 'Pudding', 'Rosemary', 'Sage', 'Toffee', 'Waffle', 'Almond', 'Bramble', 'Cinnamon', 'Dandelion', 'Fig', 'Hoppy'],
  other: ['Pixel', 'Mochi', 'Pepper', 'Willow', 'Comet', 'Maple', 'Juniper', 'Biscuit', 'Clover', 'Echo', 'Fig', 'Hazel', 'Indigo', 'Juno', 'Kiko', 'Lotus', 'Miso', 'Nova', 'Olive', 'Pip', 'Quill', 'Rowan', 'Sage', 'Tilly', 'Umber', 'Vesper', 'Waffle', 'Yuki', 'Ziggy', 'Acorn'],
};
const STYLE_PREFIX: Record<string, string[]> = {
  classic: [''], cute: ['Little ', 'Baby ', 'Sweet '], funny: ['Sir ', 'Captain ', 'Professor ', 'Doctor '], royal: ['Prince ', 'Princess ', 'King ', 'Queen '],
};
const STYLE_SUFFIX: Record<string, string[]> = {
  classic: [''], cute: [' Pie', ' Bean', ''], funny: [' McFluff', ' von Snacks', ' the Third', ''], royal: [' of the Sofa', ' the Great', ''],
};

export default function PetNameGenerator() {
  const [pet, setPet] = useState('dog');
  const [style, setStyle] = useState('classic');
  return (
    <GenShell label="Generate pet names" downloadName="pet-names.txt"
      controls={(
        <div className="space-y-4">
          <Chips label="Pet type" value={pet} onChange={setPet} options={[
            { id: 'dog', label: 'Dog' }, { id: 'cat', label: 'Cat' }, { id: 'bird', label: 'Bird' },
            { id: 'fish', label: 'Fish' }, { id: 'rabbit', label: 'Rabbit' }, { id: 'other', label: 'Any pet' }]} />
          <Chips label="Style" value={style} onChange={setStyle} options={[
            { id: 'classic', label: 'Classic' }, { id: 'cute', label: 'Cute' },
            { id: 'funny', label: 'Funny titles' }, { id: 'royal', label: 'Royal' }]} />
        </div>
      )}
      generate={(n) => unique(n, () => `${pick(STYLE_PREFIX[style])}${pick(PETS[pet])}${pick(STYLE_SUFFIX[style])}`.trim())}
    />
  );
}
