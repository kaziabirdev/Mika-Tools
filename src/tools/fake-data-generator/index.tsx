import { useCallback, useEffect, useState } from 'react';
import { Chips } from '../../components/texttool';
import { NumField } from '../../components/calc';
import { GenerateButton, pick, randInt } from '../../components/gen';
import { OutputPanel } from '../../components/devtool';

const FIRST = ['Alex','Maria','John','Priya','Chen','Fatima','Olga','Diego','Emma','Liam','Sofia','Noah','Ava','Lucas','Mia','Ethan','Zara','Omar','Lily','Hugo'];
const LAST = ['Smith','Garcia','Kim','Patel','Muller','Rossi','Novak','Haddad','Brown','Wilson','Taylor','Ahmed','Costa','Dubois','Fischer','Ivanov','Tanaka','Silva','Berg','Nagy'];
const CITY = ['Springfield','Riverton','Lakeview','Fairview','Greenville','Madison','Salem','Clinton','Georgetown','Arlington'];
const STREET = ['Maple Street','Oak Avenue','Cedar Road','Elm Drive','Park Lane','Hillcrest Way','River Road','Sunset Boulevard'];
const COMPANY = ['Acme','Globex','Initech','Umbrella','Stark','Wayne','Cyberdyne','Aperture','Hooli','Pied Piper'];

interface Row { name: string; email: string; phone: string; address: string; company: string; }
function makeRow(): Row {
  const first = pick(FIRST); const last = pick(LAST);
  return {
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${randInt(1, 99)}@example.com`,
    phone: `+1-555-${String(randInt(100, 999))}-${String(randInt(1000, 9999))}`,
    address: `${randInt(1, 999)} ${pick(STREET)}, ${pick(CITY)}`,
    company: `${pick(COMPANY)} ${pick(['Inc','LLC','Ltd','Group','Labs'])}`,
  };
}

export default function FakeDataGenerator() {
  const [count, setCount] = useState('10');
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [rows, setRows] = useState<Row[]>([]);
  const gen = useCallback(() => {
    const n = Math.min(500, Math.max(1, parseInt(count) || 10));
    setRows(Array.from({ length: n }, makeRow));
  }, [count]);
  useEffect(() => { gen(); }, []); // eslint-disable-line
  const output = format === 'json'
    ? JSON.stringify(rows, null, 2)
    : ['name,email,phone,address,company', ...rows.map((r) => [r.name, r.email, r.phone, `"${r.address}"`, r.company].join(','))].join('\n');
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          All records are <strong>fake test data</strong> — example.com emails and 555 phone numbers that do not belong to real people.
        </p>
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-36"><NumField label="Records" value={count} onChange={setCount} step="1" min="1" /></div>
          <Chips label="Format" value={format} onChange={setFormat} options={[{ id: 'csv', label: 'CSV' }, { id: 'json', label: 'JSON' }]} />
          <GenerateButton onClick={gen} label="Generate data" />
        </div>
      </div>
      <OutputPanel label={`Fake data (${format.toUpperCase()})`} value={output} downloadName={`fake-data.${format}`} />
    </div>
  );
}
