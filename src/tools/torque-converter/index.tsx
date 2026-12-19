import { UnitConverter, linear } from '../../components/converter';
export default function TorqueConverter(){return <UnitConverter units={[
 linear('nm','Newton metres (N·m)','N·m',1),
 linear('lbft','Pound-feet (lb·ft)','lb·ft',1.3558179483314004),
 linear('kgfm','Kilogram-force metres (kgf·m)','kgf·m',9.80665),
 linear('lbin','Pound-inches (lb·in)','lb·in',0.1129848290276167),
 linear('ozin','Ounce-inches (oz·in)','oz·in',0.007061551814226043),
 linear('ncm','Newton centimetres (N·cm)','N·cm',0.01),
]} defaultValue="100" defaultFrom="nm" defaultTo="lbft" note="Torque can be signed by direction, so negative values are allowed. 1 lb·ft = 1.35582 N·m."/>;}
