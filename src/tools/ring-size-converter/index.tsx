import { useState } from 'react';
import { ResultPanel, SelectField, Stat, grid3, fmt } from '../../components/calc';
// Standard reference chart; brands vary slightly. EU size ≈ inner circumference in mm.
const ROWS: [number,string,number][]=[[3,'F',44],[3.5,'G',45],[4,'H',46],[4.5,'I',48],[5,'J',49],[5.5,'K',50],[6,'L',52],[6.5,'M',53],[7,'N',54],[7.5,'O',55],[8,'P',57],[8.5,'Q',58],[9,'R',59],[9.5,'S',60],[10,'T',62],[10.5,'U',63],[11,'V',64],[11.5,'W',66],[12,'X',67],[12.5,'Y',68],[13,'Z',70]];
export default function RingSizeConverter(){
 const [us,setUs]=useState('7');
 const row=ROWS.find(r=>String(r[0])===us)??ROWS[8];
 const circ=36.54+2.553*row[0];
 return <div className="space-y-5"><div className="panel"><SelectField label="US ring size" value={us} onChange={setUs} options={ROWS.map(r=>({value:String(r[0]),label:`US ${r[0]}`}))}/></div>
 <ResultPanel copyText={`US ${row[0]} = UK ${row[1]} = EU ${row[2]}, ${fmt(circ,1)} mm circumference`}>
  <div className={grid3}>
   <Stat hero label="UK / EU size" value={`${row[1]} / ${row[2]}`} sub={`US ${row[0]}`}/>
   <Stat label="Inner circumference" value={`${fmt(circ,1)} mm`} sub="wrap paper around finger to measure"/>
   <Stat label="Inner diameter" value={`${fmt(circ/Math.PI,1)} mm`} sub="measure an existing ring across"/>
  </div><p className="text-xs opacity-60">Standard reference chart — jewellers and brands vary by about half a size. Measure at the end of the day when fingers are largest; wide bands usually need a size up.</p>
 </ResultPanel></div>;
}
