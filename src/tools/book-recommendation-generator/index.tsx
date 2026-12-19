import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const BOOKS: Record<string,[string,string,string][]> = {
  classic: [['Pride and Prejudice','Jane Austen','wit, manners and a slow-burn romance'],['Jane Eyre','Charlotte Brontë','a fiercely independent heroine'],['Moby-Dick','Herman Melville','obsession on the open sea'],['Great Expectations','Charles Dickens','ambition, guilt and redemption'],['Crime and Punishment','Fyodor Dostoevsky','a murderer\'s unraveling conscience'],['Wuthering Heights','Emily Brontë','wild love on the moors'],['The Count of Monte Cristo','Alexandre Dumas','the ultimate revenge adventure'],['Middlemarch','George Eliot','a whole town, perfectly observed']],
  adventure: [['Treasure Island','Robert Louis Stevenson','pirates and buried gold'],['The Hobbit','J.R.R. Tolkien','a small hobbit, a great journey'],['Around the World in Eighty Days','Jules Verne','a race against the clock'],['The Three Musketeers','Alexandre Dumas','all for one and one for all'],['Robinson Crusoe','Daniel Defoe','survival on a desert island'],['King Solomon\'s Mines','H. Rider Haggard','lost treasure in Africa'],['The Call of the Wild','Jack London','a dog\'s return to the wild'],['Twenty Thousand Leagues Under the Seas','Jules Verne','Captain Nemo\'s submarine']],
  mystery: [['The Hound of the Baskervilles','Arthur Conan Doyle','Sherlock Holmes vs a spectral hound'],['And Then There Were None','Agatha Christie','ten strangers, one island'],['The Moonstone','Wilkie Collins','the first great detective novel'],['The Murder of Roger Ackroyd','Agatha Christie','Poirot\'s most famous twist'],['A Study in Scarlet','Arthur Conan Doyle','Holmes and Watson meet'],['The Woman in White','Wilkie Collins','secrets, asylums and a double'],['The Sign of Four','Arthur Conan Doyle','treasure and betrayal in London'],['The Mysterious Affair at Styles','Agatha Christie','Poirot\'s first case']],
  scifi: [['Frankenstein','Mary Shelley','the original science-fiction novel'],['The Time Machine','H.G. Wells','a voyage to the far future'],['War of the Worlds','H.G. Wells','Martians invade England'],['Twenty Thousand Leagues Under the Seas','Jules Verne','undersea wonders'],['The Invisible Man','H.G. Wells','power without accountability'],['Journey to the Centre of the Earth','Jules Verne','down a volcano, into wonder'],['The Island of Doctor Moreau','H.G. Wells','science without mercy'],['From the Earth to the Moon','Jules Verne','a cannon-shot to the Moon']],
};
export default function BookRecommendationGenerator() {
  const [genre, setGenre] = useState('classic');
  return <GenShell label="Recommend books" downloadName="book-recommendations.txt" rows defaultCount="3"
    note="Beloved classics, most of them free to read legally online as public-domain works."
    controls={<Chips label="Genre" value={genre} onChange={setGenre} options={[
      {id:'classic',label:'Classics'},{id:'adventure',label:'Adventure'},{id:'mystery',label:'Mystery'},{id:'scifi',label:'Early sci-fi'}]} />}
    generate={(n) => unique(Math.min(n, BOOKS[genre].length), () => { const [t,a,d] = pick(BOOKS[genre]); return `📚 “${t}” by ${a} — ${d}`; })} />;
}
