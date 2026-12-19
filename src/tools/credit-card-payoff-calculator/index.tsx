import { useMemo, useState } from 'react';
import { CalcError, fmt, fmtTrim, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function CreditCardPayoffCalculator() {
  const [balance,setBalance]=useState('5000'); const [apr,setApr]=useState('24'); const [payment,setPayment]=useState('200');
  const r = useMemo(() => {
    const B=num(balance),A=num(apr),P=num(payment);
    if(B===null||A===null||P===null) return {error:'Enter balance, APR and monthly payment.'};
    if(B<=0||P<=0||A<0) return {error:'Balance and payment must be more than 0; APR cannot be negative.'};
    const r=A/100/12; const firstInterest=B*r;
    if(P<=firstInterest) return {error:`Payment does not cover the first month's interest (${fmt(firstInterest)}). The balance would never fall — increase the payment.`, never:true};
    let bal=B,interest=0,months=0;
    while(bal>0.005&&months<1200){const i=bal*r;interest+=i;bal+=i;bal-=Math.min(P,bal);months++;}
    return {error:null,months,interest,total:B+interest,firstInterest};
  }, [balance, apr, payment]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <NumField label="Card balance" value={balance} onChange={setBalance} min="0" />
          <NumField label="APR" value={apr} onChange={setApr} suffix="%" min="0" />
          <NumField label="Monthly payment" value={payment} onChange={setPayment} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.months!==undefined && (
        <ResultPanel copyText={`Debt-free in ${r.months} months, interest ${fmt(r.interest!)}, total paid ${fmt(r.total!)}`}>
          <div className={grid3}>
            <Stat hero label="Debt-free in" value={`${r.months} months`} sub={`${fmtTrim(r.months/12,2)} years`} />
            <Stat label="Total interest" value={fmt(r.interest!)} sub={`first month interest ${fmt(r.firstInterest!)}`} />
            <Stat label="Total paid" value={fmt(r.total!)} />
          </div>
          <p className="text-xs opacity-60">Assumes a fixed payment, no new charges and no fees. Paying only the card minimum usually takes far longer and costs much more interest.</p>
        </ResultPanel>)}
    </div>
  );
}
