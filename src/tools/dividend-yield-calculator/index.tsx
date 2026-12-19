import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function DividendYieldCalculator() {
  const [price,setPrice]=useState('50'); const [dividend,setDividend]=useState('2'); const [shares,setShares]=useState('100'); const [eps,setEps]=useState('4');
  const r = useMemo(() => {
    const P=num(price),D=num(dividend),N=num(shares)??0,E=num(eps);
    if(P===null||D===null) return {error:'Enter share price and annual dividend per share.'};
    if(P<=0||D<0||N<0) return {error:'Price must be more than 0; dividend and shares cannot be negative.'};
    return {error:null,yieldPct:D/P*100,income:D*N,monthly:D*N/12,payout:E&&E>0?D/E*100:null};
  }, [price, dividend, shares, eps]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Share price" value={price} onChange={setPrice} min="0" />
          <NumField label="Annual dividend / share" value={dividend} onChange={setDividend} min="0" />
          <NumField label="Shares owned (optional)" value={shares} onChange={setShares} min="0" />
          <NumField label="Earnings / share EPS (optional)" value={eps} onChange={setEps} />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.yieldPct!==undefined && (
        <ResultPanel copyText={`Dividend yield ${fmt(r.yieldPct)}%, yearly income ${fmt(r.income!)}`}>
          <div className={grid3}>
            <Stat hero label="Dividend yield" value={`${fmt(r.yieldPct)}%`} />
            <Stat label="Yearly dividend income" value={fmt(r.income!)} sub={`${fmt(r.monthly!)} per month on average`} />
            <Stat label="Payout ratio" value={r.payout===null?'—':`${fmt(r.payout!)}%`} sub="dividend ÷ EPS" />
          </div>
          <p className="text-xs opacity-60">Yield uses the current price and stated dividend; dividends can be cut and prices move.</p>
        </ResultPanel>)}
    </div>
  );
}
