import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const QUOTES: Record<string,[string,string][]> = {
  wisdom: [
    ['The only true wisdom is in knowing you know nothing.','Socrates'],
    ['It is never too late to be what you might have been.','George Eliot'],
    ['Knowing yourself is the beginning of all wisdom.','Aristotle'],
    ['The unexamined life is not worth living.','Socrates'],
    ['A journey of a thousand miles begins with a single step.','Laozi'],
    ['He who knows others is wise; he who knows himself is enlightened.','Laozi'],
    ['The fool doth think he is wise, but the wise man knows himself to be a fool.','William Shakespeare'],
    ['It is the mark of an educated mind to be able to entertain a thought without accepting it.','Aristotle'],
    ['Wealth consists not in having great possessions, but in having few wants.','Epictetus'],
    ['No man is free who is not master of himself.','Epictetus'],
  ],
  courage: [
    ['Courage is resistance to fear, mastery of fear — not absence of fear.','Mark Twain'],
    ['Do the thing you fear and the death of fear is certain.','Ralph Waldo Emerson'],
    ['Whether you think you can or you think you cannot, you are right.','Henry Ford'],
    ['What would life be if we had no courage to attempt anything?','Vincent van Gogh'],
    ['He who has a why to live can bear almost any how.','Friedrich Nietzsche'],
    ['That which does not kill us makes us stronger.','Friedrich Nietzsche'],
    ['Fortune favours the bold.','Virgil'],
    ['Courage is grace under pressure.','attributed to Ernest Hemingway'],
    ['A man who fears suffering is already suffering from what he fears.','Michel de Montaigne'],
    ['Life shrinks or expands in proportion to one\'s courage.','Anaïs Nin'],
  ],
  life: [
    ['May you live all the days of your life.','Jonathan Swift'],
    ['Life itself is the most wonderful fairy tale.','Hans Christian Andersen'],
    ['Life is really simple, but we insist on making it complicated.','Confucius'],
    ['The secret of getting ahead is getting started.','attributed to Mark Twain'],
    ['It is not length of life, but depth of life.','Ralph Waldo Emerson'],
    ['Do not dwell in the past, do not dream of the future, concentrate the mind on the present moment.','attributed to the Buddha'],
    ['In three words I can sum up everything I have learned about life: it goes on.','Robert Frost'],
    ['Life is a succession of lessons which must be lived to be understood.','Ralph Waldo Emerson'],
    ['To live is the rarest thing in the world. Most people exist, that is all.','Oscar Wilde'],
    ['Be yourself; everyone else is already taken.','attributed to Oscar Wilde'],
  ],
  creativity: [
    ['Every artist was first an amateur.','Ralph Waldo Emerson'],
    ['Imagination is more important than knowledge.','Albert Einstein'],
    ['The chief enemy of creativity is good sense.','Pablo Picasso'],
    ['Creativity takes courage.','Henri Matisse'],
    ['Everything you can imagine is real.','Pablo Picasso'],
    ['Art is the lie that enables us to realise the truth.','Pablo Picasso'],
    ['A work of art which did not begin in emotion is not art.','Paul Cézanne'],
    ['I dream my painting and I paint my dream.','Vincent van Gogh'],
    ['Music expresses that which cannot be said.','Victor Hugo'],
    ['Poetry is when an emotion has found its thought and the thought has found words.','Robert Frost'],
  ],
};
export default function QuoteGenerator() {
  const [cat, setCat] = useState('wisdom');
  return <GenShell label="Generate quotes" downloadName="quotes.txt" rows defaultCount="3"
    note="Well-known quotations by classic authors, with commonly credited attribution."
    controls={<Chips label="Theme" value={cat} onChange={setCat} options={[
      {id:'wisdom',label:'Wisdom'},{id:'courage',label:'Courage'},{id:'life',label:'Life'},{id:'creativity',label:'Creativity'}]} />}
    generate={(n) => unique(Math.min(n, QUOTES[cat].length), () => { const [q,a] = pick(QUOTES[cat]); return `“${q}” — ${a}`; })} />;
}
