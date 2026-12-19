import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';
const PROTEIN: Record<string,string[]> = {
  any: ['chicken','beef','eggs','prawns','salmon','tofu','lentils','chickpeas','paneer','tuna'],
  veg: ['tofu','lentils','chickpeas','paneer','eggs','black beans','mushrooms','cauliflower','tempeh','halloumi'],
  vegan: ['tofu','lentils','chickpeas','black beans','tempeh','mushrooms','cauliflower','edamame','jackfruit','seitan'],
};
const STYLE: Record<string,string[]> = {
  any: ['curry','stir-fry','tacos','pasta','buddha bowl','soup','salad','sandwich','skewers','fried rice','wrap','stew'],
  asian: ['curry','stir-fry','noodle bowl','fried rice','dumplings','satay skewers','ramen','bibimbap bowl'],
  western: ['pasta','burger','roast traybake','pie','grilled plate','sandwich','casserole','pizza topping'],
  quick: ['wrap','salad','stir-fry','omelette plate','sandwich','grain bowl','soup','quesadilla'],
};
const EXTRA = ['with garlic and herbs','with a squeeze of lemon','with chilli and lime','with creamy tahini sauce','with roasted vegetables','with fresh salad on the side','with coconut milk','with smoky paprika','with ginger and spring onion','with a crunchy slaw'];
export default function MealIdeaGenerator() {
  const [diet, setDiet] = useState('any');
  const [cuisine, setCuisine] = useState('any');
  return <GenShell label="Generate meal ideas" downloadName="meal-ideas.txt" rows defaultCount="5"
    note="Idea starters, not full recipes — combine a protein, a style and a twist, then cook it your way."
    controls={<div className="space-y-4">
      <Chips label="Diet" value={diet} onChange={setDiet} options={[
        {id:'any',label:'Anything'},{id:'veg',label:'Vegetarian'},{id:'vegan',label:'Vegan'}]} />
      <Chips label="Style" value={cuisine} onChange={setCuisine} options={[
        {id:'any',label:'Any style'},{id:'asian',label:'Asian-inspired'},{id:'western',label:'Western'},{id:'quick',label:'Quick & easy'}]} />
    </div>}
    generate={(n) => unique(n, () => {
      const p = pick(PROTEIN[diet]); const s = pick(STYLE[cuisine]);
      return `${p[0].toUpperCase() + p.slice(1)} ${s} ${pick(EXTRA)}`;
    })} />;
}
