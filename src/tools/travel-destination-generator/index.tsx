import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const PLACES: Record<string,[string,string][]> = {
  beach: [['Bali, Indonesia','surf, temples and rice terraces'],['Maldives','overwater villas and clear lagoons'],['Santorini, Greece','white villages above a blue caldera'],['Tulum, Mexico','ruins beside Caribbean beaches'],['Zanzibar, Tanzania','spice markets and turquoise water'],['Phuket, Thailand','island-hopping and night markets'],['Algarve, Portugal','golden cliffs and sea caves'],['Goa, India','palm beaches and old churches']],
  mountain: [['Swiss Alps, Switzerland','trains, lakes and high peaks'],['Banff, Canada','turquoise lakes in the Rockies'],['Himalayas, Nepal','the roof of the world'],['Patagonia, Argentina','glaciers and wild steppe'],['Dolomites, Italy','jagged pink-lit peaks'],['Queenstown, New Zealand','adventure capital by a lake'],['Atlas Mountains, Morocco','berber villages and passes'],['Caucasus, Georgia','ancient towers and wine country']],
  city: [['Kyoto, Japan','temples, gardens and tea houses'],['Lisbon, Portugal','trams, tiles and custard tarts'],['Marrakech, Morocco','souks and spice-scented lanes'],['Istanbul, Türkiye','where Europe meets Asia'],['Cape Town, South Africa','Table Mountain over the ocean'],['Hanoi, Vietnam','old-quarter street food'],['Prague, Czechia','a fairytale old town'],['Buenos Aires, Argentina','tango, steak and bookshops']],
  nature: [['Iceland','waterfalls, glaciers and northern lights'],['Costa Rica','rainforest and volcanoes'],['Serengeti, Tanzania','the great migration'],['Galápagos, Ecuador','wildlife found nowhere else'],['Borneo, Malaysia','orangutans and ancient jungle'],['Faroe Islands','cliffs, sheep and waterfalls into the sea'],['Namib Desert, Namibia','the oldest desert on Earth'],['Svalbard, Norway','polar bears and the midnight sun']],
};
export default function TravelDestinationGenerator() {
  const [vibe, setVibe] = useState('beach');
  return <GenShell label="Generate destinations" downloadName="destinations.txt" rows defaultCount="3"
    note="Dream-fuel for your next trip. Always check visas, seasons and safety advice before booking."
    controls={<Chips label="Vibe" value={vibe} onChange={setVibe} options={[
      {id:'beach',label:'Beach'},{id:'mountain',label:'Mountains'},{id:'city',label:'City'},{id:'nature',label:'Wild nature'}]} />}
    generate={(n) => unique(Math.min(n, PLACES[vibe].length), () => { const [p,d] = pick(PLACES[vibe]); return `✈️ ${p} — ${d}`; })} />;
}
