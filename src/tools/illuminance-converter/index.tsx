import { UnitConverter, linear } from '../../components/converter';
export default function IlluminanceConverter(){return <UnitConverter units={[
 linear('lux','Lux (lx)','lx',1),
 linear('fc','Foot-candles (fc)','fc',10.763910416709722),
 linear('phot','Phots (ph)','ph',10000),
 linear('nox','Nox','nox',0.001),
 linear('klux','Kilolux (klx)','klx',1000),
]} defaultValue="1000" defaultFrom="lux" defaultTo="fc" negativeError="Illuminance cannot be negative." note="1 foot-candle = 10.7639 lux. A bright office is roughly 300–500 lux; direct sunlight can exceed 100,000 lux."/>;}
