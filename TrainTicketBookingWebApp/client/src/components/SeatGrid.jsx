import React, { useMemo } from 'react';
function code(row, col){ return `${row}${String.fromCharCode(64+col)}`; }

export default function SeatGrid({ cfg, occupied, readonly=false, myUserId=null, requested=new Set(), conflicts=new Set(), onToggle=()=>{} }) {
  const occMap = useMemo(() => {
    const m = new Map();
    for (const o of occupied) m.set(code(o.row,o.col), o);
    return m;
  }, [occupied]);

  const style = { gridTemplateColumns: `repeat(${cfg.seatsPerRow}, 50px)` };
  const cells = [];
  for (let r=1;r<=cfg.rows;r++){
    for (let c=1;c<=cfg.seatsPerRow;c++){
      const k = code(r,c);
      const o = occMap.get(k);
      let status='available';
      if (o) status = (myUserId && o.user_id===myUserId) ? 'occupied-me' : 'occupied-other';
      else if (requested.has(k)) status='requested';
      if (conflicts.has(k)) status='conflict';

      cells.push(
        <div key={k} className={`seat ${readonly?'readonly':''} status-${status}`} onClick={()=>{ if(!readonly && !status.startsWith('occupied')) onToggle(k, status); }} title={k}>{k}</div>
      );
    }
  }
  return (
    <>
      <div className="legend">
        <span><span className="dot" style={{background:'var(--green)'}}></span>Available</span>
        <span><span className="dot" style={{background:'var(--yellow)'}}></span>Requested</span>
        <span><span className="dot" style={{background:'var(--orange)'}}></span>Occupied (you)</span>
        <span><span className="dot" style={{background:'var(--red)'}}></span>Occupied (others)</span>
        <span><span className="dot" style={{background:'var(--blue)'}}></span>Conflict (7s)</span>
      </div>
      <div className="seat-grid" style={style}>{cells}</div>
    </>
  );
}
