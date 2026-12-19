import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell } from '../../components/fungen';
import { shuffle } from '../../components/gen';

// Common, well-established names with widely known meanings (suggestions only).
const NAMES: Record<string, { name: string; meaning: string }[]> = {
  'english-girl': [
    ['Emma', 'whole, universal'], ['Olivia', 'olive tree'], ['Ava', 'life'], ['Sophia', 'wisdom'],
    ['Isabella', 'devoted to God'], ['Mia', 'mine, beloved'], ['Evelyn', 'wished for'], ['Harper', 'harp player'],
    ['Luna', 'moon'], ['Ella', 'beautiful fairy'], ['Grace', 'grace'], ['Chloe', 'young green shoot'],
    ['Lily', 'lily flower'], ['Nora', 'honor, light'], ['Hazel', 'hazel tree'], ['Violet', 'violet flower'],
    ['Aurora', 'dawn'], ['Ruby', 'ruby gemstone'], ['Ivy', 'ivy plant'], ['Freya', 'noble lady'],
  ].map(([name, meaning]) => ({ name, meaning })),
  'english-boy': [
    ['Liam', 'strong-willed warrior'], ['Noah', 'rest, comfort'], ['Oliver', 'olive tree'], ['Elijah', 'my God is Yahweh'],
    ['James', 'supplanter'], ['Benjamin', 'son of the right hand'], ['Lucas', 'light-giving'], ['Henry', 'home ruler'],
    ['Alexander', 'defender of men'], ['Jack', 'God is gracious'], ['Leo', 'lion'], ['Owen', 'young warrior'],
    ['Samuel', 'heard by God'], ['David', 'beloved'], ['Joseph', 'God will increase'], ['Daniel', 'God is my judge'],
    ['Adam', 'earth, man'], ['Ryan', 'little king'], ['Nathan', 'he gave'], ['Luke', 'light-giving'],
  ].map(([name, meaning]) => ({ name, meaning })),
  'arabic-girl': [
    ['Fatima', 'one who abstains'], ['Aisha', 'alive, living'], ['Maryam', 'Mary'], ['Khadija', 'early baby'],
    ['Zainab', 'fragrant flower'], ['Noor', 'light'], ['Layla', 'night'], ['Amira', 'princess'],
    ['Yasmin', 'jasmine'], ['Hana', 'happiness'], ['Sara', 'princess'], ['Rania', 'queen'],
    ['Dalia', 'branch, vine'], ['Farah', 'joy'], ['Iman', 'faith'], ['Salma', 'peaceful, safe'],
    ['Nadia', 'hope'], ['Rim', 'white antelope'], ['Lina', 'tender, palm tree'], ['Amina', 'trustworthy'],
  ].map(([name, meaning]) => ({ name, meaning })),
  'arabic-boy': [
    ['Muhammad', 'praised'], ['Ahmed', 'most praiseworthy'], ['Ali', 'high, noble'], ['Omar', 'flourishing, long-lived'],
    ['Yusuf', 'God increases'], ['Ibrahim', 'father of many'], ['Hassan', 'handsome, good'], ['Karim', 'generous'],
    ['Tariq', 'morning star'], ['Bilal', 'moisture, freshness'], ['Hamza', 'lion, strong'], ['Zayd', 'growth, abundance'],
    ['Idris', 'studious'], ['Samir', 'companion in evening talk'], ['Rami', 'archer'], ['Nabil', 'noble'],
    ['Faris', 'knight, horseman'], ['Amir', 'prince, commander'], ['Salim', 'safe, healthy'], ['Adil', 'just, fair'],
  ].map(([name, meaning]) => ({ name, meaning })),
  'bengali-girl': [
    ['Ananya', 'unique, without equal'], ['Priya', 'beloved'], ['Riya', 'singer'], ['Mitu', 'sweet, friend'],
    ['Shapla', 'water lily'], ['Tania', 'fairy queen'], ['Farhana', 'happy, joyful'], ['Nusrat', 'help, victory'],
    ['Sharmin', 'modest, shy'], ['Rumana', 'pomegranate'], ['Jannat', 'paradise'], ['Mousumi', 'seasonal'],
    ['Laboni', 'graceful'], ['Sadia', 'fortunate'], ['Taslima', 'greeting of peace'], ['Kakoli', 'sweet sound'],
    ['Bristi', 'rain'], ['Purnima', 'full moon'], ['Sharmila', 'shy, modest'], ['Debjani', 'goddess'],
  ].map(([name, meaning]) => ({ name, meaning })),
  'bengali-boy': [
    ['Arif', 'knowledgeable'], ['Rahim', 'merciful'], ['Tanvir', 'enlightened'], ['Shakib', 'bright star'],
    ['Rifat', 'high rank'], ['Mehedi', 'guided one'], ['Sakib', 'bright'], ['Arman', 'wish, desire'],
    ['Imran', 'prosperity'], ['Fahim', 'understanding'], ['Naim', 'blessing'], ['Sabbir', 'patient'],
    ['Raihan', 'fragrant basil'], ['Tahmid', 'praising God'], ['Apon', 'own, dear'], ['Niloy', 'home, abode'],
    ['Sourav', 'fragrance'], ['Dip', 'lamp, light'], ['Partho', 'Arjuna, prince'], ['Anik', 'soldier, army'],
  ].map(([name, meaning]) => ({ name, meaning })),
  'hindi-girl': [
    ['Aaradhya', 'worshipped'], ['Anaya', 'without superior'], ['Diya', 'lamp'], ['Ishita', 'desired, mastery'],
    ['Kavya', 'poetry'], ['Meera', 'devotee, ocean'], ['Priya', 'beloved'], ['Riya', 'singer'],
    ['Saanvi', 'goddess Lakshmi'], ['Tara', 'star'], ['Aisha', 'alive'], ['Ananya', 'unique'],
    ['Kiara', 'dark-haired, famous'], ['Myra', 'beloved'], ['Navya', 'new, praiseworthy'], ['Pihu', 'sweet sound'],
    ['Shanaya', 'first ray of sun'], ['Vaishnavi', 'goddess Durga'], ['Zara', 'princess, flower'], ['Inaya', 'concern, solicitude'],
  ].map(([name, meaning]) => ({ name, meaning })),
  'hindi-boy': [
    ['Aarav', 'peaceful sound'], ['Aditya', 'sun'], ['Arjun', 'bright, shining'], ['Dev', 'god, divine'],
    ['Ishaan', 'sun, lord'], ['Kabir', 'great'], ['Krishna', 'dark, divine'], ['Rohan', 'ascending'],
    ['Vihaan', 'dawn, morning'], ['Yash', 'glory, fame'], ['Aryan', 'noble'], ['Dhruv', 'pole star'],
    ['Kian', 'grace of God'], ['Nikhil', 'complete, whole'], ['Pranav', 'sacred syllable Om'], ['Reyansh', 'ray of light'],
    ['Shiv', 'auspicious'], ['Ved', 'sacred knowledge'], ['Veer', 'brave'], ['Ansh', 'portion, part'],
  ].map(([name, meaning]) => ({ name, meaning })),
};

export default function BabyNameGenerator() {
  const [origin, setOrigin] = useState('english');
  const [gender, setGender] = useState('girl');
  return (
    <GenShell
      label="Generate baby names"
      downloadName="baby-names.txt"
      note="Suggestions from common, well-established name lists with widely known meanings. Always double-check a name's meaning and spelling with family or a trusted source before choosing."
      controls={(
        <div className="space-y-4">
          <Chips label="Origin / style" value={origin} onChange={setOrigin} options={[
            { id: 'english', label: 'English' }, { id: 'arabic', label: 'Arabic' },
            { id: 'bengali', label: 'Bengali' }, { id: 'hindi', label: 'Hindi' }]} />
          <Chips label="Gender" value={gender} onChange={setGender} options={[
            { id: 'girl', label: 'Girl' }, { id: 'boy', label: 'Boy' }]} />
        </div>
      )}
      generate={(n) => shuffle(NAMES[`${origin}-${gender}`]).slice(0, Math.min(n, 20)).map((x) => `${x.name} — ${x.meaning}`)}
    />
  );
}