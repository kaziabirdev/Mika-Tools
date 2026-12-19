import { UnitConverter, linear } from '../../components/converter';
export default function DensityConverter(){return <UnitConverter units={[
 linear('kgm3','Kilograms per cubic metre (kg/m³)','kg/m³',1),
 linear('gcm3','Grams per cubic centimetre (g/cm³)','g/cm³',1000),
 linear('kgl','Kilograms per litre (kg/L)','kg/L',1000),
 linear('gl','Grams per litre (g/L)','g/L',1),
 linear('lbft3','Pounds per cubic foot (lb/ft³)','lb/ft³',16.01846337396014),
 linear('lbin3','Pounds per cubic inch (lb/in³)','lb/in³',27679.904710203),
 linear('ozgal','Ounces per US gallon (oz/gal)','oz/gal',7.48915170796),
]} defaultValue="1" defaultFrom="gcm3" defaultTo="kgm3" negativeError="Density cannot be negative." note="Water is about 1 g/cm³ = 1,000 kg/m³ at 4 °C."/>;}
