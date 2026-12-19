import { useMemo, useState } from 'react';
import { Chips, TextIO } from '../../components/texttool';

const SAMPLE = "select u.id, u.name, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.active = 1 and u.city = 'Dhaka' group by u.id, u.name having count(o.id) > 2 order by orders desc limit 10;";
const CLAUSES = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL JOIN', 'JOIN', 'ON', 'UNION ALL', 'UNION', 'VALUES', 'SET', 'INSERT INTO', 'UPDATE', 'DELETE FROM'];
const KEYWORDS = ['AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'AS', 'DISTINCT', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'BETWEEN', 'LIKE', 'EXISTS', 'ASC', 'DESC', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX'];

function formatSql(sql: string, upper: boolean): string {
  // Protect string literals and quoted identifiers from keyword rewriting.
  const literals: string[] = [];
  let work = sql.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`/g, (m) => { literals.push(m); return `\u0001${literals.length - 1}\u0001`; });
  work = work.replace(/\s+/g, ' ').trim();
  for (const kw of [...CLAUSES].sort((a, b) => b.length - a.length)) {
    work = work.replace(new RegExp(`\\b${kw.replace(/ /g, '\\s+')}\\b`, 'gi'), `\n${upper ? kw : kw.toLowerCase()}`);
  }
  for (const kw of KEYWORDS) {
    work = work.replace(new RegExp(`\\b${kw}\\b`, 'gi'), upper ? kw : kw.toLowerCase());
  }
  work = work.replace(/,\s*/g, ',\n  ');
  work = work.split('\n').map((l) => l.trim()).filter(Boolean)
    .map((l, i) => (i === 0 || CLAUSES.some((c) => l.toUpperCase().startsWith(c)) ? l : `  ${l}`)).join('\n');
  return work.replace(/\u0001(\d+)\u0001/g, (_, i) => literals[Number(i)]);
}

export default function SqlFormatter() {
  const [input, setInput] = useState(SAMPLE);
  const [casing, setCasing] = useState<'upper' | 'lower'>('upper');
  const output = useMemo(() => (input.trim() ? formatSql(input, casing === 'upper') : ''), [input, casing]);
  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono
      inputLabel="SQL query" outputLabel="Formatted SQL" downloadName="query.sql"
      stats="Scope: clause line-breaks + keyword casing. String literals are preserved exactly; this is a formatter, not a SQL validator."
      options={<Chips label="Keyword case" value={casing} onChange={setCasing}
        options={[{ id: 'upper', label: 'UPPERCASE' }, { id: 'lower', label: 'lowercase' }]} />} />
  );
}
