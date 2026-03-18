import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../API.js';
import { useAuth } from '../authContext.jsx';
import SeatGrid from './SeatGrid.jsx';
import ClassSelector from './ClassSelector.jsx';
import CountsBar from './CountsBar.jsx';
import AutoPick from './AutoPick.jsx';
import ReservationList from './ReservationList.jsx';
import Toast from './Toast.jsx';

function code(row,col){ return `${row}${String.fromCharCode(64+col)}`; }

export default function ReservationPage() {
  const { user, refresh } = useAuth();
  const nav = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [active, setActive] = useState('NEW');
  const [klass, setKlass] = useState('first');
  const [classes, setClasses] = useState(null);
  const [occupied, setOccupied] = useState([]);
  const [requested, setRequested] = useState(new Set());
  const [conflicts, setConflicts] = useState(new Set());
  const [toast, setToast] = useState('');
  const [token, setToken] = useState('');

  useEffect(()=>{ if (!user) nav('/login'); }, [user]);
  useEffect(()=>{ api.getClasses().then(setClasses); }, []);
  useEffect(()=>{ api.getSeats(klass).then(d=>setOccupied(d.occupied)); }, [klass, reservations, active]);
  useEffect(()=>{ api.listReservations().then(setReservations); }, []);

  useEffect(()=>{ if (active==='NEW') setRequested(new Set()); else { const r = reservations.find(x=>x.id===active); if (r) setKlass(r.class); setRequested(new Set()); } }, [active]);

  const cfg = classes?.[klass];
  const occMine = useMemo(()=> new Set(occupied.filter(o=>user && o.user_id===user.id).map(o=>code(o.row,o.col))), [occupied,user]);

  const availableSet = useMemo(()=>{
    const total = new Set();
    if (!cfg) return total;
    for (let r=1;r<=cfg.rows;r++) for (let c=1;c<=cfg.seatsPerRow;c++) total.add(code(r,c));
    for (const o of occupied) total.delete(code(o.row,o.col));
    return total;
  }, [cfg, occupied]);

  function handleToggle(k, status) {
    if (status.startsWith('occupied')) return;
    const next = new Set(requested);
    if (next.has(k)) next.delete(k); else next.add(k);
    setRequested(next);
  }

  async function confirm() {
    if (!requested.size) return;
    if (klass==='first' && !user.twoFactorVerified) { setToast('2FA required for first class. Enter TOTP and verify.'); return; }
    try {
      const out = await api.createReservation(klass, Array.from(requested));
      setToast(`Reservation #${out.id} created`);
      setActive('NEW'); setRequested(new Set());
      setReservations(await api.listReservations());
    } catch (e) {
      if (e.response?.status===409){
        const cs = new Set(e.response.data.conflicts||[]);
        setConflicts(cs); setToast('Some seats were taken. Highlighted in blue for 7s.');
        setTimeout(()=>setConflicts(new Set()), 7000);
      } else if (e.response?.status===403) setToast('2FA required for first class.');
      else setToast('Reservation failed.');
    }
  }
  async function delRes(id){ if(!window.confirm('Delete reservation #'+id+'?')) return; await api.deleteReservation(id); setReservations(await api.listReservations()); setActive('NEW'); }
  async function verify2FA(){ if(!token) return; try { await api.verify2fa(token); await refresh(); setToast('2FA verified for this session.'); } catch { setToast('Invalid TOTP'); } }

  const total = cfg ? cfg.rows * cfg.seatsPerRow : 0;
  const occupiedOther = occupied.filter(o=>!user || o.user_id!==user.id).length;
  const occupiedMe = occupied.filter(o=>user && o.user_id===user.id).length;
  const requestedCount = requested.size;
  const available = total - occupiedOther - occupiedMe - requestedCount;

  return (
    <div className="split">
      <div className="panel">
        <h3>Reservations</h3>
        <ReservationList items={reservations} activeId={active} onSelect={setActive} onDelete={delRes} />
        {user?.requires2fa && (
          <div style={{marginTop:16}} className="vstack">
            <b>2FA (TOTP) for first class</b>
            <div className="hstack">
              <input className="input" placeholder="6-digit code" value={token} onChange={e=>setToken(e.target.value)} />
              <button className="button" onClick={verify2FA}>Verify</button>
            </div>
            <small>Secret: <code>LXBSMDTMSP2I5XFXIYRGFVWSFI</code></small>
          </div>
        )}
      </div>

      <div className="panel">
        <div className="hstack" style={{justifyContent:'space-between'}}>
          <ClassSelector value={klass} onChange={(c)=>{ setKlass(c); setRequested(new Set()); }} />
          {active==='NEW' && (
            <div className="hstack">
              <AutoPick availableSet={availableSet} requested={requested} setRequested={setRequested} />
              <button className="button primary" onClick={confirm}>Confirm</button>
            </div>
          )}
        </div>
        <CountsBar total={total} available={available} occupiedOther={occupiedOther} occupiedMe={occupiedMe} requested={requestedCount} />
        {cfg && <SeatGrid cfg={cfg} occupied={occupied} readonly={false} myUserId={user?.id} requested={requested} conflicts={conflicts} onToggle={handleToggle} />}
      </div>
      <Toast show={!!toast} message={toast} onClose={()=>setToast('')} />
    </div>
  );
}
