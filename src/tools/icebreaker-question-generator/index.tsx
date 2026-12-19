import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const QUESTIONS: Record<string, string[]> = {
  fun: [
    'If you could have dinner with any fictional character, who and why?',
    'What is the strangest food combination you secretly love?',
    'If animals could talk, which would be the rudest?',
    'What would your superhero name and useless power be?',
    'What is the best compliment you have ever received?',
    'If you won a free trip anywhere tomorrow, where would you go?',
    'What song would play every time you entered a room?',
    'What is a small thing that always makes your day better?',
    'If you could instantly master one skill, what would it be?',
    'What was your favorite childhood game?',
    'What is the most interesting thing in your bag or pocket right now?',
    'If you could live in any movie world for a week, which one?',
    'What is your go-to karaoke song?',
    'What smell instantly reminds you of home?',
    'If you had a personal theme song, what genre would it be?',
  ],
  work: [
    'What is a skill you learned outside work that helps you at work?',
    'What does your ideal workday look like?',
    'What is the best piece of advice you have received in your career?',
    'Coffee, tea, or something else to start the day?',
    'What project are you most proud of so far?',
    'If you could swap jobs with anyone for a day, who would it be?',
    'What is one tool or app you cannot work without?',
    'What was your first ever job?',
    'How do you like to receive feedback?',
    'What is a work win, big or small, from this week?',
    'What topic could you give a 10-minute talk on with no preparation?',
    'What is your favorite way to take a break?',
    'What did you want to be when you were ten?',
    'What is one thing your team does really well?',
    'What is the best meeting you have ever been in — and why?',
  ],
  deep: [
    'What belief have you changed your mind about over the years?',
    'What does a good life mean to you?',
    'Which book, film, or song changed how you see the world?',
    'What are you most grateful for right now?',
    'If you could give your younger self one piece of advice, what would it be?',
    'What is something you are still trying to figure out?',
    'When do you feel most like yourself?',
    'What is a fear you have overcome?',
    'What would you do if money were no object?',
    'Who has influenced you the most, and how?',
    'What is the kindest thing a stranger has done for you?',
    'What does friendship mean to you?',
    'What is one thing you want to be remembered for?',
    'What question do you wish people asked you more often?',
    'What has failure taught you?',
  ],
  kids: [
    'If you could be any animal for a day, which one?',
    'What is your favorite thing to draw?',
    'If you had a magic treehouse, where would it fly?',
    'What superpower would you pick?',
    'What is the funniest joke you know?',
    'If you could invent a new ice-cream flavor, what would it be?',
    'What would you name a pet dragon?',
    'What is your favorite game to play outside?',
    'If toys could talk, what would yours say?',
    'What would you build with a million blocks?',
    'Who is your favorite storybook character?',
    'What sound does your favorite animal make?',
    'If you could visit any planet, which one?',
    'What makes you laugh the most?',
    'What would your perfect birthday party look like?',
  ],
};

export default function IcebreakerQuestionGenerator() {
  const [cat, setCat] = useState('fun');
  return (
    <GenShell label="Generate questions" downloadName="icebreaker-questions.txt" rows defaultCount="5"
      controls={<Chips label="Category" value={cat} onChange={setCat} options={[
        { id: 'fun', label: 'Fun & light' }, { id: 'work', label: 'Work & team' },
        { id: 'deep', label: 'Deep & thoughtful' }, { id: 'kids', label: 'Kids & family' }]} />}
      generate={(n) => unique(Math.min(n, QUESTIONS[cat].length), () => pick(QUESTIONS[cat]))}
    />
  );
}
