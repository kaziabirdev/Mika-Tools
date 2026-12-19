import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { QuizShell, type QuizQ } from '../../components/batch26';
import { pick, shuffle } from '../../components/gen';
const Q: Record<string, [string, string, string[]][]> = {
  science: [
    ['What is the chemical symbol for gold?','Au',['Ag','Gd','Go']],
    ['Which planet is known as the Red Planet?','Mars',['Venus','Jupiter','Mercury']],
    ['What gas do plants absorb from the air?','Carbon dioxide',['Oxygen','Nitrogen','Helium']],
    ['How many bones are in the adult human body?','206',['186','226','256']],
    ['What is H2O more commonly known as?','Water',['Salt','Hydrogen peroxide','Oxygen']],
    ['Which organ pumps blood around the body?','Heart',['Liver','Lung','Kidney']],
    ['What force keeps us on the ground?','Gravity',['Magnetism','Friction','Inertia']],
    ['At what temperature does water boil at sea level?','100°C',['90°C','80°C','120°C']],
  ],
  geography: [
    ['Which is the largest ocean on Earth?','Pacific Ocean',['Atlantic Ocean','Indian Ocean','Arctic Ocean']],
    ['Which river flows through Egypt?','The Nile',['The Amazon','The Danube','The Mekong']],
    ['Mount Everest sits on the border of Nepal and which other country?','China',['India','Bhutan','Pakistan']],
    ['Which is the smallest continent by land area?','Australia',['Europe','Africa','Antarctica']],
    ['The Sahara is the largest hot desert. On which continent?','Africa',['Asia','Australia','South America']],
    ['Which country has the longest coastline?','Canada',['Russia','Australia','Indonesia']],
    ['In which country is the city of Marrakech?','Morocco',['Algeria','Tunisia','Egypt']],
    ['Which strait separates Spain and Morocco?','Strait of Gibraltar',['Bosphorus','Strait of Malacca','English Channel']],
  ],
  history: [
    ['In which year did humans first land on the Moon?','1969',['1959','1975','1981']],
    ['The Great Wall was built to protect which country?','China',['Japan','Mongolia','Korea']],
    ['Who painted the Mona Lisa?','Leonardo da Vinci',['Michelangelo','Raphael','Rembrandt']],
    ['The ancient Olympics were held in which country?','Greece',['Italy','Egypt','Turkey']],
    ['Which ship famously sank in 1912?','Titanic',['Lusitania','Queen Mary','Mayflower']],
    ['Printing with movable type was developed in Europe by whom?','Johannes Gutenberg',['Isaac Newton','Galileo Galilei','Leonardo da Vinci']],
    ['The pyramids of Giza were built in which ancient civilization?','Egypt',['Rome','Greece','Persia']],
    ['World War II ended in which year?','1945',['1943','1947','1950']],
  ],
  arts: [
    ['Who wrote Romeo and Juliet?','William Shakespeare',['Charles Dickens','Jane Austen','Mark Twain']],
    ['How many notes are in a musical octave (including repeats)?','8',['7','10','12']],
    ['Which instrument has 88 keys?','Piano',['Organ','Harpsichord','Accordion']],
    ['The Starry Night was painted by whom?','Vincent van Gogh',['Claude Monet','Pablo Picasso','Salvador Dalí']],
    ['A haiku traditionally has how many syllables?','17',['12','14','21']],
    ['Which dance originated in Argentina?','Tango',['Salsa','Waltz','Flamenco']],
    ['Who composed the Moonlight Sonata?','Ludwig van Beethoven',['Mozart','Bach','Chopin']],
    ['In theatre, what is a soliloquy?','A speech by a character alone',['A duet','A stage direction','An interval']],
  ],
  sport: [
    ['How many players does a football (soccer) team field at once?','11',['9','10','12']],
    ['In tennis, what is a score of zero called?','Love',['Nil','Duck','Ace']],
    ['How often are the Summer Olympic Games held?','Every 4 years',['Every 2 years','Every 3 years','Every 5 years']],
    ['In cricket, how many balls are in a standard over?','6',['4','8','10']],
    ['Which sport uses a shuttlecock?','Badminton',['Squash','Table tennis','Volleyball']],
    ['A marathon is approximately how many kilometres?','42 km',['26 km','32 km','50 km']],
    ['In chess, which piece moves in an L shape?','Knight',['Bishop','Rook','Queen']],
    ['How many rings are on the Olympic flag?','5',['4','6','7']],
  ],
};
export default function TriviaQuizGenerator() {
  const [cat, setCat] = useState('science');
  const make = (): QuizQ => {
    const [prompt, answer, wrong] = pick(Q[cat]);
    return { prompt, options: shuffle([answer, ...wrong]), answer };
  };
  return (<div className="space-y-5">
    <div className="panel"><Chips label="Category" value={cat} onChange={setCat} options={[
      {id:'science',label:'Science'},{id:'geography',label:'Geography'},{id:'history',label:'History'},
      {id:'arts',label:'Arts'},{id:'sport',label:'Sport'}]} /></div>
    <QuizShell key={cat} make={make} startLabel="New question" note="40 built-in questions, 8 per category. Questions repeat randomly — keep your streak going!" />
  </div>);
}
