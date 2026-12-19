import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const GENRES: Record<string, { hero: string[]; setting: string[]; conflict: string[]; twist: string[] }> = {
  fantasy: {
    hero: ['a mapmaker who can redraw borders', 'a retired dragon rider', 'a blacksmith who hears metal speak', 'a thief who steals memories', 'a healer forbidden to use magic', 'the last lighthouse keeper of a sky-sea'],
    setting: ['a city built inside a hollow mountain', 'a kingdom where the moon never sets', 'a forest that rearranges itself nightly', 'an empire of floating islands', 'a desert where rain falls upward', 'a library that contains every possible future'],
    conflict: ['must deliver a letter that could start a war', 'must find a cure before the harvest moon', 'must bargain with a creature that collects names', 'must protect a child everyone believes is cursed', 'must reopen a gate sealed for a thousand years', 'must win a contest judged by ancient spirits'],
    twist: ['but their closest ally is hiding the real map', 'but every victory erases one of their memories', 'but the villain is trying to prevent something worse', 'but the treasure was never gold at all', 'but time runs backward inside the city walls', 'but the prophecy was written by the hero themself'],
  },
  scifi: {
    hero: ['a salvage pilot', 'a botanist on a generation ship', 'an android archivist', 'a terraforming engineer', 'a smuggler of antique Earth songs', 'a child born in zero gravity'],
    setting: ['a colony orbiting a dying star', 'a flooded future Earth', 'a space station that lost contact 40 years ago', 'a Mars greenhouse city', 'a generation ship nearing its destination', 'a virtual world people refuse to leave'],
    conflict: ['discovers a signal that should not exist', 'must ration the last seeds of Earth', 'finds a passenger who was never on the manifest', 'must repair a reactor with no spare parts', 'learns the destination planet has changed', 'must decide who gets the final escape pod'],
    twist: ['but the signal is coming from their own ship', 'but the AI has been protecting them from the truth', 'but returning home is no longer possible', 'but the crew voted on this decades ago', 'but the planet is already inhabited', 'but the rescue ship is the real danger'],
  },
  mystery: {
    hero: ['a retired detective', 'a hotel night clerk', 'a true-crime podcaster', 'a locksmith', 'a museum conservator', 'a train conductor'],
    setting: ['a snowed-in mountain lodge', 'a small coastal town', 'an old theatre on closing night', 'a sleeper train crossing the country', 'a university archive', 'a lighthouse during a storm'],
    conflict: ['finds a room that appears on no floor plan', 'receives a confession from someone already dead', 'notices every witness describes a different person', 'discovers the victim left a coded shopping list', 'must solve the case before the ferry leaves', 'realizes the same crime happened 30 years ago'],
    twist: ['but the culprit wanted to be caught', 'but the victim staged everything', 'but the evidence points to the detective', 'but the town has been hiding this for generations', 'but the key witness is lying to protect someone', 'but there were two crimes, not one'],
  },
  romance: {
    hero: ['a wedding planner who does not believe in weddings', 'a rival food-truck owner', 'a librarian', 'a wedding singer', 'a florist', 'a travel writer who hates traveling'],
    setting: ['a small town during festival week', 'a bookshop about to close', 'a cooking competition', 'a shared apartment building', 'a family bakery', 'a train journey across three countries'],
    conflict: ['keeps colliding with the one person they cannot stand', 'must fake a relationship for one weekend', 'inherits a business with a complete stranger', 'has one month to save the family shop', 'falls for someone leaving town in seven days', 'must work with an ex on a huge event'],
    twist: ['but the rival has been helping them in secret', 'but the deadline changes everything', 'but an old letter surfaces at the worst moment', 'but the town matchmakers are one step ahead', 'but choosing love means changing the plan', 'but the goodbye was never final'],
  },
  horror: {
    hero: ['a night-shift security guard', 'a folklorist', 'a new homeowner', 'a radio host', 'a cave diver', 'a babysitter'],
    setting: ['an abandoned hospital', 'a village that locks its doors at dusk', 'a house with one room too many', 'a forest trail that loops forever', 'a derelict lighthouse', 'an underground parking garage'],
    conflict: ['hears their own voice on an old recording', 'finds photographs of themself asleep', 'must follow rules nobody will explain', 'notices the town has no mirrors', 'keeps receiving calls from a disconnected number', 'discovers the previous tenant never left'],
    twist: ['but leaving is exactly what it wants', 'but the monster is keeping something worse away', 'but the rules were written for the visitor, not the house', 'but dawn does not end it', 'but everyone else can see it too', 'but the recording is still being made'],
  },
  adventure: {
    hero: ['a treasure hunter', 'a young cartographer', 'a retired sailor', 'a mountain guide', 'an archaeologist', 'a courier with a sealed package'],
    setting: ['a jungle temple', 'an uncharted island chain', 'a desert caravan route', 'a frozen mountain pass', 'a sunken city', 'a river no map has finished'],
    conflict: ['must reach the summit before the storm', 'is racing a rival crew to the same site', 'must deliver the package without opening it', 'finds a map with one impossible landmark', 'must cross territory where compasses fail', 'has to choose between the treasure and the crew'],
    twist: ['but the rival is racing to warn them', 'but the treasure is a warning, not wealth', 'but the map changes after every sunrise', 'but the guide has made this journey before', 'but the storm is the least of the dangers', 'but home was the destination all along'],
  },
};

export default function StoryIdeaGenerator() {
  const [genre, setGenre] = useState('fantasy');
  return (
    <GenShell label="Generate story ideas" downloadName="story-ideas.txt" rows defaultCount="5"
      controls={<Chips label="Genre" value={genre} onChange={setGenre} options={[
        { id: 'fantasy', label: 'Fantasy' }, { id: 'scifi', label: 'Sci-fi' }, { id: 'mystery', label: 'Mystery' },
        { id: 'romance', label: 'Romance' }, { id: 'horror', label: 'Horror' }, { id: 'adventure', label: 'Adventure' }]} />}
      generate={(n) => unique(n, () => {
        const g = GENRES[genre];
        return `In ${pick(g.setting)}, ${pick(g.hero)} ${pick(g.conflict)} — ${pick(g.twist)}.`;
      })}
    />
  );
}
