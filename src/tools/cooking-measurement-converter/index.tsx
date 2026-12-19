import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, SelectField, Stat } from '../../components/calc';
const INGREDIENTS=[
 {id:'flour',label:'All-purpose flour — 120 g/cup',gCup:120},
 {id:'sugar',label:'Granulated sugar — 200 g/cup',gCup:200},
 {id:'brown-sugar',label:'Brown sugar, packed — 220 g/cup',gCup:220},
 {id:'butter',label:'Butter — 227 g/cup',gCup:227},
 {id:'milk',label:'Milk — 245 g/cup',gCup:245},
 {id:'water',label:'Water — 237 g/cup',gCup:236.588},
 {id:'rice',label:'Uncooked long-grain rice — 185 g/cup',gCup:185},
 {id:'cocoa',label:'Cocoa powder — 100 g/cup',gCup:100},
 {id:'honey',label:'Honey — 340 g/cup',gCup:340},
 {id:'oil',label:'Vegetable oil — 218 g/cup',gCup:218},
];
const ML:Record<string,number>={cup:236.5882365,tbsp:14.7867648,tsp:4.92892159,ml:1,floz:29.5735296};
export default function CookingMeasurementConverter(){
 const [amount,setAmount]=useState('1'); const [unit,setUnit]=useState('cup'); const [ingredient,setIngredient]=useState('flour');
 const r=useMemo(()=>{const a=num(amount); const ing=INGREDIENTS.find(x=>x.id===ingredient)!;
  if(a===null)return{error:'Enter an amount.'}; if(a<0)return{error:'Amount cannot be negative.'};
  const grams=unit==='g'?a:unit==='kg'?a*1000:unit==='oz'?a*28.349523125:a*ML[unit]*(ing.gCup/236.5882365);
  const ml=grams/(ing.gCup/236.5882365);
  return{error:null,grams,ml,cups:ml/236.5882365,tbsp:ml/14.7867648,tsp:ml/4.92892159,oz:grams/28.349523125,ing};
 },[amount,unit,ingredient]);
 return <div className="space-y-5"><div className="panel space-y-4"><div className="grid gap-4 sm:grid-cols-3">
  <NumField label="Amount" value={amount} onChange={setAmount} min="0"/>
  <SelectField label="Unit" value={unit} onChange={setUnit} options={[{value:'cup',label:'Cups'},{value:'tbsp',label:'Tablespoons'},{value:'tsp',label:'Teaspoons'},{value:'ml',label:'Millilitres (ml)'},{value:'floz',label:'Fluid ounces'},{value:'g',label:'Grams (g)'},{value:'kg',label:'Kilograms (kg)'},{value:'oz',label:'Ounces by weight (oz)'}]}/>
  <SelectField label="Ingredient (density table)" value={ingredient} onChange={setIngredient} options={INGREDIENTS.map(x=>({value:x.id,label:x.label}))}/>
 </div><CalcError message={r.error}/><p className="text-sm opacity-70">US cup = 236.588 ml. Ingredient weights are standard reference densities — actual weight varies with packing, sifting and brand, so weigh for precision baking.</p></div>
 {!r.error&&r.grams!==undefined&&<ResultPanel copyText={`${fmt(r.grams)} g (${fmtTrim(r.cups!,3)} cups, ${fmtTrim(r.tbsp!,2)} tbsp)`}><div className={grid3}>
  <Stat hero label="Weight" value={`${fmt(r.grams)} g`} sub={`${fmtTrim(r.oz!,2)} oz · ${r.ing!.label}`}/>
  <Stat label="Volume" value={`${fmt(r.ml!)} ml`} sub={`${fmtTrim(r.cups!,3)} cups`}/>
  <Stat label="Spoons" value={`${fmtTrim(r.tbsp!,2)} tbsp`} sub={`${fmtTrim(r.tsp!,2)} tsp`}/>
 </div></ResultPanel>}</div>;
}
