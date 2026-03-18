export default function ReservationList({ items, activeId, onSelect, onDelete }) {
  return (
    <ul className="res-list">
      <li><button className="button primary" onClick={()=>onSelect('NEW')}>+ New reservation</button></li>
      {items.map(r => (
        <li key={r.id} className={`res-item ${activeId===r.id?'active':''}`} onClick={()=>onSelect(r.id)}>
          <div><b>Reservation #{r.id}</b> — {r.class}</div>
          <div style={{fontSize:12, opacity:.8}}>Seats: {r.seats.join(', ') || '—'}</div>
          <div className="hstack" style={{marginTop:6}}>
            <button className="button danger" onClick={(e)=>{e.stopPropagation(); onDelete(r.id);}}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
