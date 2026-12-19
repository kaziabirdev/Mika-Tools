import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick, randInt } from '../../components/gen';

const STYLES: Record<string, () => string> = {
  funny: () => pick([
    'Pretty Fly for a Wi-Fi', 'The LAN Before Time', 'Bill Wi the Science Fi', 'LAN Solo',
    'Wi-Fight the Inevitable', 'Drop It Like It\'s Hotspot', 'The Promised LAN', 'Wu-Tang LAN',
    'Silence of the LANs', 'LAN of Milk and Honey', 'It Burns When IP', 'Get Off My LAN',
    'No More Mister Wi-Fi', 'Wi Believe I Can Fi', 'The LAN Down Under', 'FBI Surveillance Van',
    'Tell My Wi-Fi Love Her', 'Loading…', 'Searching…', 'This LAN Is Your LAN',
    'Winternet Is Coming', 'Router? I Hardly Know Her', 'LANtastic Voyage', 'The Ping in the North',
  ]),
  clever: () => pick([
    'The LANd Before Time', 'House LANnister', 'A LANister Always Pays His Debts', 'Obi-Wan Kenobi-Fi',
    'The Fast and the Curious', 'Panic at the Cisco', '404 Network Unavailable', 'Definitely Not Wi-Fi',
    'Virus Distribution Center', 'Click Here for Viruses', 'Free Wi-Fi (Not Really)', 'The Password Is 1234',
    'It\'s a Trap!', 'This Is Not the Wi-Fi You\'re Looking For', 'Skynet Guest Network', 'Area 51 Test Site',
    'Mom Use This One', 'Dad Use This One', 'Kids Do Homework First', 'No Internet Beyond This Point',
    'Whiskey Tango Foxtrot', 'Nacho Wi-Fi', 'The Password Is Password', 'Pretty Fly',
  ]),
  professional: () => `${pick(['Apex', 'North', 'Summit', 'Harbor', 'Vertex', 'Atlas', 'Beacon', 'Meridian', 'Pinnacle', 'Sterling'])}${pick(['Net', 'Link', 'Wave', 'Connect', 'Works', 'Hub'])}${pick(['', '-5G', '-Guest', '-Office', `-${randInt(2, 99)}`])}`,
  cozy: () => pick([
    'The Cozy Corner', 'Hearthside Haven', 'The Reading Nook', 'Cinnamon Cottage', 'The Sleepy Hollow',
    'Willow Creek Cottage', 'The Honeybee House', 'Maplewood Manor', 'The Book Nook', 'Fireside Retreat',
    'The Garden Gate', 'Lavender Lane', 'The Tea House', 'Sunbeam Cottage', 'The Nest',
    'Briar Rose Cottage', 'The Lighthouse Keeper', 'Amber Waves', 'The Orchard House', 'Pebble Beach House',
  ]),
};

export default function WifiNameGenerator() {
  const [style, setStyle] = useState('funny');
  return (
    <GenShell label="Generate Wi-Fi names" downloadName="wifi-names.txt" mono
      note="SSID names are limited to 32 bytes on most routers — all suggestions here fit. Avoid putting your address or surname in an SSID."
      controls={<Chips label="Style" value={style} onChange={setStyle} options={[
        { id: 'funny', label: 'Funny' }, { id: 'clever', label: 'Clever / geeky' },
        { id: 'professional', label: 'Professional' }, { id: 'cozy', label: 'Cozy home' }]} />}
      generate={(n) => unique(n, STYLES[style])}
    />
  );
}
