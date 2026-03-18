import React, { useEffect, useState } from 'react';
import { api } from './api.js';
import SeatGrid from './components/SeatGrid.jsx';
import ClassSelector from './components/ClassSelector.jsx';
import CountsBar from './components/CountsBar.jsx';

export default function App() {
  const [classes, setClasses] = useState(null);
  const [klass, setKlass] = useState('first');
  const [occupied, setOccupied] = useState([]);

  useEffect(() => { api.getClasses().then(setClasses); }, []);
  useEffect(() => { api.getSeats(klass).then(d => setOccupied(d.occupied)); }, [klass]);

  const cfg = classes?.[klass];
  const total = cfg ? cfg.rows * cfg.seatsPerRow : 0;
  const occCount = occupied.length;
  const avail = total - occCount;

  return (
    <div className="vstack">
      <div className="panel">
        <h2>Class</h2>
        <ClassSelector value={klass} onChange={setKlass} />
      </div>
      <div className="panel">
        <CountsBar total={total} available={avail} occupiedOther={occCount} />
        {cfg && <SeatGrid cfg={cfg} occupied={occupied} readonly={true} />}
      </div>
    </div>
  );
}
