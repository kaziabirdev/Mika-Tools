import { UnitConverter, linear } from '../../components/converter';
export default function FlowRateConverter(){return <UnitConverter units={[
 linear('lmin','Litres per minute (L/min)','L/min',1),
 linear('ls','Litres per second (L/s)','L/s',60),
 linear('m3h','Cubic metres per hour (m³/h)','m³/h',16.666666666666668),
 linear('m3s','Cubic metres per second (m³/s)','m³/s',60000),
 linear('gpm','US gallons per minute (gal/min)','gal/min',3.785411784),
 linear('ft3min','Cubic feet per minute (ft³/min)','ft³/min',28.316846592),
]} defaultValue="10" defaultFrom="lmin" defaultTo="m3h" negativeError="Flow rate cannot be negative." note="US gallon = 3.785411784 L exactly."/>;}
