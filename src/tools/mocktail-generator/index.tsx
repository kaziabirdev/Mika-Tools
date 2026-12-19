import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const BASE = ['sparkling water','ginger ale','tonic water','lemonade','coconut water','iced tea','pineapple juice','orange juice','cranberry juice','apple juice'];
const FLAVOUR = ['muddled mint','fresh basil','smashed berries','cucumber ribbons','a squeeze of lime','lemon zest','grated ginger','a dash of grenadine','passion fruit pulp','watermelon cubes'];
const FINISH = ['served over crushed ice','with a salted rim','topped with soda','garnished with a mint sprig','in a tall glass with a paper straw','with frozen berries as ice cubes','with a citrus wheel','shaken and strained over ice'];
const NAME_A = ['Sunset','Garden','Tropical','Berry','Citrus','Golden','Island','Velvet','Sparkling','Midnight'];
const NAME_B = ['Breeze','Fizz','Cooler','Spritz','Punch','Glow','Splash','Dream','Zest','Wave'];
export default function MocktailGenerator() {
  return <GenShell label="Generate mocktails" downloadName="mocktails.txt" rows defaultCount="3"
    note="100% alcohol-free drink ideas. Adjust sweetness and citrus to taste."
    generate={(n) => unique(n, () => `${pick(NAME_A)} ${pick(NAME_B)} — ${pick(BASE)} with ${pick(FLAVOUR)}, ${pick(FINISH)}`)} />;
}
