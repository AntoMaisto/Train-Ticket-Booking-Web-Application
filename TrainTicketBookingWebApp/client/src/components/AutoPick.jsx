import React, { useState } from 'react';
export default function AutoPick({ availableSet, requested, setRequested }) {
  const [n,setN] = useState('');
  const apply = () => {
    const target = Math.max(0, parseInt(n || '0', 10));
    const current = requested.size;
    const next = new Set(requested);

    if (target > current) {
      const need = target - current;
      const avail = Array.from(availableSet);
      for (let i = avail.length-1; i>0; i--) { const j = Math.floor(Math.random()*(i+1)); [avail[i],avail[j]]=[avail[j],avail[i]]; }
      let added=0; for (const code of avail){ if(!next.has(code)){ next.add(code); if(++added===need) break; } }
    } else if (target < current) {
      let remove = current - target; for (const code of Array.from(next)){ if (remove===0) break; next.delete(code); remove--; }
    }
    setRequested(next);
  };
  return (
    <div className="hstack">
      <input className="input" value={n} onChange={e=>setN(e.target.value)} placeholder="Auto-request N"/>
      <button className="button" onClick={apply}>Apply</button>
    </div>
  );
}
