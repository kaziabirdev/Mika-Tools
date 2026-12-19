import { QuizShell, countryQuestion } from '../../components/batch26';
export default function FlagQuiz() {
  return <QuizShell make={() => countryQuestion('flag')} startLabel="New question"
    note="Flags are shown as emoji. On some Windows systems flag emoji appear as two letters instead of a flag image — the country code letters are still a fair clue!" />;
}
