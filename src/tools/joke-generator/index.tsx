import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const JOKES: Record<string,string[]> = {
  animals: [
    'Why did the scarecrow win an award? Because he was outstanding in his field!',
    'What do you call a fish without eyes? A fsh!',
    'Why do cows have hooves instead of feet? Because they lactose!',
    'What did the ocean say to the beach? Nothing, it just waved!',
    'Why did the bicycle fall over? It was two-tired!',
    'What do you call a sleeping bull? A bulldozer!',
    'Why are frogs so happy? They eat whatever bugs them!',
    'What did one wall say to the other? I will meet you at the corner!',
    'Why did the math book look so sad? It had too many problems!',
    'What do you call cheese that is not yours? Nacho cheese!',
    'Why did the cookie go to the doctor? Because it felt crumby!',
    'How does a penguin build its house? Igloos it together!',
  ],
  school: [
    'Why did the student eat his homework? The teacher said it was a piece of cake!',
    'What is the king of all school supplies? The ruler!',
    'Why was the geometry book always worried? It had too many angles to consider!',
    'What did the pencil say to the paper? You are looking sharp today!',
    'Why do bees have sticky hair? Because they use honeycombs!',
    'What is a tornado\'s favorite game? Twister!',
    'Why did the clock go to detention? It was tocking back!',
    'What do you call a dinosaur that crashes its car? Tyrannosaurus wrecks!',
    'Why was six afraid of seven? Because seven eight nine!',
    'What subject do snakes like best? Hiss-tory!',
    'Why did the globe go to the doctor? It had a bad case of the spins!',
    'What did the calculator say to the student? You can count on me!',
  ],
  food: [
    'Why did the tomato blush? Because it saw the salad dressing!',
    'What do you call a fake noodle? An impasta!',
    'Why did the banana go out with the prune? Because it could not find a date!',
    'What did the lettuce say to the celery? Lettuce be friends!',
    'Why do potatoes make good detectives? They keep their eyes peeled!',
    'What is a vampire\'s favorite fruit? A blood orange!',
    'Why did the baker go to therapy? He kneaded it!',
    'What do you call a sad strawberry? A blueberry!',
    'How do you make an egg roll? Push it!',
    'Why did the mushroom get invited to every party? Because he is a fungi!',
    'What did the grape say when it got stepped on? Nothing, it just let out a little wine!',
    'Why are oranges the smartest fruit? They are good at concentrating!',
  ],
  tech: [
    'Why do programmers prefer dark mode? Because light attracts bugs!',
    'There are only 10 types of people: those who understand binary and those who do not!',
    'Why did the computer go to the doctor? It had a virus!',
    'What do you call a computer that sings? A Dell!',
    'Why was the smartphone wearing glasses? It lost its contacts!',
    'How does a computer get drunk? It takes screenshots!',
    'Why did the developer go broke? He used up all his cache!',
    'What is a computer\'s favorite snack? Microchips!',
    'Why do keyboards never sleep? They have two shifts!',
    'What did the router say to the doctor? It hurts when IP!',
    'Why did the robot go on holiday? It needed to recharge its batteries!',
    'How do trees access the internet? They log on!',
  ],
};
export default function JokeGenerator() {
  const [cat, setCat] = useState('animals');
  return <GenShell label="Tell me jokes" downloadName="jokes.txt" rows defaultCount="5"
    note="Family-friendly groaners. Side effects may include eye-rolling."
    controls={<Chips label="Category" value={cat} onChange={setCat} options={[
      {id:'animals',label:'Animals & silliness'},{id:'school',label:'School'},{id:'food',label:'Food'},{id:'tech',label:'Tech'}]} />}
    generate={(n) => unique(Math.min(n, JOKES[cat].length), () => pick(JOKES[cat]))} />;
}
