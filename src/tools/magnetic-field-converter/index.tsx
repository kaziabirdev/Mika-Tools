import { UnitConverter, linear } from '../../components/converter';
export default function MagneticFieldConverter(){return <UnitConverter units={[
 linear('t','Tesla (T)','T',1),
 linear('mt','Millitesla (mT)','mT',0.001),
 linear('ut','Microtesla (µT)','µT',0.000001),
 linear('nt','Nanotesla (nT)','nT',0.000000001),
 linear('g','Gauss (G)','G',0.0001),
 linear('mg','Milligauss (mG)','mG',0.0000001),
]} defaultValue="1" defaultFrom="t" defaultTo="g" note="1 tesla = 10,000 gauss. Earth's surface field is roughly 25–65 µT depending on location."/>;}
