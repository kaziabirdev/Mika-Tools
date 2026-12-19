import { UnitConverter, linear } from '../../components/converter';
export default function AccelerationConverter(){return <UnitConverter units={[
 linear('ms2','Metres per second squared (m/s²)','m/s²',1),
 linear('g','Standard gravity (g)','g',9.80665),
 linear('fts2','Feet per second squared (ft/s²)','ft/s²',0.3048),
 linear('kmhs','Kilometres per hour per second ((km/h)/s)','(km/h)/s',1000/3600),
 linear('mphs','Miles per hour per second ((mi/h)/s)','(mi/h)/s',0.44704),
 linear('gal','Galileo (Gal, cm/s²)','Gal',0.01),
]} defaultValue="1" defaultFrom="g" defaultTo="ms2" note="Standard gravity g = 9.80665 m/s² exactly (defined value)."/>;}
