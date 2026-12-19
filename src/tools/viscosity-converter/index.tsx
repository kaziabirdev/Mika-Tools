import { UnitConverter, linear } from '../../components/converter';
export default function ViscosityConverter(){return <UnitConverter units={[
 linear('pas','Pascal-seconds (Pa·s)','Pa·s',1),
 linear('mpas','Millipascal-seconds (mPa·s)','mPa·s',0.001),
 linear('cp','Centipoise (cP)','cP',0.001),
 linear('p','Poise (P)','P',0.1),
 linear('lbfts','Pound per foot-second (lb/(ft·s))','lb/(ft·s)',1.4881639435696),
 linear('reyn','Reyn (lb·s/in²)','reyn',6894.757293168),
]} defaultValue="1" defaultFrom="cp" defaultTo="pas" negativeError="Viscosity cannot be negative." note="Dynamic viscosity. Water at 20 °C is about 1.002 cP = 0.001002 Pa·s. 1 cP = 1 mPa·s exactly."/>;}
