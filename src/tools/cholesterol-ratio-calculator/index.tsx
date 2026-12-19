import { useMemo, useState } from 'react';
import { CalcError, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
import { Note } from '../../components/batch27';
export default function CholesterolRatioCalculator() {
  const [total, setTotal] = useState('200');
  const [hdl, setHdl] = useState('50');
  const [ldl, setLdl] = useState('120');
  const [trig, setTrig] = useState('150');
  const r = useMemo(() => {
    const T = num(total), H = num(hdl), L = num(ldl), TG = num(trig);
    if ([T, H, L, TG].some((v) => v === null)) return { error: 'Fill in your lipid panel values (mg/dL).' };
    if (T! <= 0 || H! <= 0 || L! < 0 || TG! < 0) return { error: 'Total and HDL must be more than 0.' };
    return { error: null, tcHdl: T! / H!, ldlHdl: L! / H!, nonHdl: T! - H!, tgHdl: TG! / H! };
  }, [total, hdl, ldl, trig]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Total cholesterol" value={total} onChange={setTotal} suffix="mg/dL" min="0" />
          <NumField label="HDL" value={hdl} onChange={setHdl} suffix="mg/dL" min="0" />
          <NumField label="LDL" value={ldl} onChange={setLdl} suffix="mg/dL" min="0" />
          <NumField label="Triglycerides" value={trig} onChange={setTrig} suffix="mg/dL" min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.tcHdl !== undefined && (
        <ResultPanel copyText={`TC/HDL ratio ${fmtTrim(r.tcHdl, 2)}, LDL/HDL ${fmtTrim(r.ldlHdl!, 2)}, non-HDL ${fmtTrim(r.nonHdl!, 0)} mg/dL`}>
          <div className={grid3}>
            <Stat hero label="Total / HDL ratio" value={fmtTrim(r.tcHdl, 2)} sub="under 5 generally cited; lower is better" />
            <Stat label="LDL / HDL ratio" value={fmtTrim(r.ldlHdl!, 2)} />
            <Stat label="Non-HDL cholesterol" value={`${fmtTrim(r.nonHdl!, 0)} mg/dL`} sub={`TG/HDL ${fmtTrim(r.tgHdl!, 2)}`} />
          </div>
          <Note>Information only — ratios are one small part of cardiovascular risk, which also depends on blood pressure, smoking, diabetes and family history. Discuss your results with your clinician; this is not medical advice.</Note>
        </ResultPanel>
      )}
    </div>
  );
}
