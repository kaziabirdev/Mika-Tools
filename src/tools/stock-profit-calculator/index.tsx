import { useMemo, useState } from 'react';
import { CalcError, fmt, grid2, grid3, num, NumField, ResultPanel, Stat } from '../../components/calc';
export default function StockProfitCalculator() {
  const [shares,setShares]=useState('100'); const [buy,setBuy]=useState('10'); const [sell,setSell]=useState('15'); const [fees,setFees]=useState('20');
  const r = useMemo(() => {
    const N=num(shares),B=num(buy),S=num(sell),F=num(fees)??0;
    if(N===null||B===null||S===null) return {error:'Enter shares, buy price and sell price.'};
    if(N<=0||B<0||S<0||F<0) return {error:'Shares must be more than 0; prices and fees cannot be negative.'};
    const cost=N*B, proceeds=N*S, profit=proceeds-cost-F;
    return {error:null,cost,proceeds,profit,ret:cost+F>0?profit/(cost+F)*100:0,breakeven:(cost+F)/N};
  }, [shares, buy, sell, fees]);
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Number of shares" value={shares} onChange={setShares} min="0" />
          <NumField label="Buy price per share" value={buy} onChange={setBuy} min="0" />
          <NumField label="Sell price per share" value={sell} onChange={setSell} min="0" />
          <NumField label="Total fees (buy + sell)" value={fees} onChange={setFees} min="0" />
        </div>
        <CalcError message={r.error} />
      </div>
      {!r.error && r.profit!==undefined && (
        <ResultPanel copyText={`Profit ${fmt(r.profit)} (${fmt(r.ret!)}%), break-even ${fmt(r.breakeven!)}`}>
          <div className={grid3}>
            <Stat hero label={r.profit>=0?'Profit':'Loss'} value={fmt(r.profit)} sub={`${fmt(r.ret!)}% return on cost incl. fees`} />
            <Stat label="Cost / proceeds" value={`${fmt(r.cost!)} / ${fmt(r.proceeds!)}`} />
            <Stat label="Break-even sell price" value={fmt(r.breakeven!)} sub="per share, fees included" />
          </div>
          <p className="text-xs opacity-60">Excludes taxes and dividends. Investing involves risk; this is arithmetic, not advice.</p>
        </ResultPanel>)}
    </div>
  );
}
