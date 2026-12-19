import { QuizShell, countryQuestion } from '../../components/batch26';
export default function CapitalCityQuiz() {
  return <QuizShell make={() => countryQuestion('capital')} startLabel="New question"
    note="Capitals from 67 countries. Some countries have more than one capital city; this quiz uses the main seat of government." />;
}
