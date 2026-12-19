import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function ExchangeRateCalculator() {
  const [amount,setAmount]=useState('100'); const [rate,setRate]=useState('110'); const [fee,setFee]=useState('1'); const [from,setFrom]=useState('USD'); const [to,setTo]=useState('BDT');
  const r = useMemo(() => {
    const A=num(amount),R=num(rate),F=num(fee)??0;
    if(A===null||R===null) return {error:'Enter amount and the exchange rate you were quoted.'};
    if(A<0||R<=0||F<0||F>=100) return {error:'Rate must be more than 0; fee must be under 100%.'};
    const gross=A*R, net=gross*(1-F/100);
    return {error:null,gross,net,feeAmt:gross-net,inverse:1/R};
  }, [amount, rate, fee]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Amount" value={amount} onChange={setAmount} min="0" />
          <NumField label="Exchange rate (1 from = ? to)" value={rate} onChange={setRate} min="0" />
          <NumField label="Fee / margin (optional)" value={fee} onChange={setFee} suffix="%" min="0" />
          <label className="block"><span className="label">From currency</span><input aria-label="From currency" className="input w-full" value={from} onChange={e=>setFrom(e.target.value.toUpperCase())} maxLength={6} /></label>
          <label className="block"><span className="label">To currency</span><input aria-label="To currency" className="input w-full" value={to} onChange={e=>setTo(e.target.value.toUpperCase())} maxLength={6} /></label>
        </div>
        <p className="text-sm font-medium text-amber-600 dark:text-amber-400">Manual rate: this tool has no live rates — enter the rate from your bank or provider.</p>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.net!==undefined && (
        <ResultPanel copyText={`${amount} ${from} = ${fmt(r.net)} ${to} after ${fee}% fee`}>
          <div className={grid3}>
            <Stat hero label={`You receive (${to})`} value={fmt(r.net)} sub={`before fee ${fmt(r.gross!)}`} />
            <Stat label="Fee cost" value={`${fmt(r.feeAmt!)} ${to}`} />
            <Stat label="Inverse rate" value={`1 ${to} = ${fmtTrim(r.inverse!,6)} ${from}`} />
          </div>
        </ResultPanel>)}
    </div>
  );
}
