const { get, all, run } = require('./db');
const { CLASSES } = require('./constants');

function seatCode(row,col){ return `${row}${String.fromCharCode(64+col)}`; }
function parseSeat(code){
  const m = code.match(/^(\d+)([A-Z])$/i);
  if(!m) return null;
  const row = parseInt(m[1],10);
  const col = m[2].toUpperCase().charCodeAt(0)-64;
  return { row, col };
}

async function getReservedSeatsForClass(klass){
  return all(`SELECT rs.row, rs.col, r.id as reservation_id, r.user_id
              FROM reserved_seats rs JOIN reservations r ON r.id=rs.reservation_id
              WHERE rs.class=?`, [klass]);
}
async function getUserReservations(userId){
  const rows = await all(`SELECT r.id, r.class, rs.row, rs.col
                          FROM reservations r LEFT JOIN reserved_seats rs ON r.id=rs.reservation_id
                          WHERE r.user_id=? ORDER BY r.id ASC, rs.row, rs.col`, [userId]);
  const byId = new Map();
  for (const x of rows) {
    if (!byId.has(x.id)) byId.set(x.id, { id: x.id, class: x.class, seats: [] });
    if (x.row!=null) byId.get(x.id).seats.push(seatCode(x.row,x.col));
  }
  return Array.from(byId.values());
}
async function createReservationAtomic(userId, klass, seatCodes){
  const cfg = CLASSES[klass];
  if (!cfg) throw { status: 400, message: 'Invalid class' };
  const seats = [];
  for (const code of seatCodes) {
    const p = parseSeat(code);
    if (!p) throw { status: 400, message: `Bad seat code: ${code}` };
    if (p.row<1||p.row>cfg.rows||p.col<1||p.col>cfg.seatsPerRow) throw { status: 400, message: `Out of bounds seat: ${code}` };
    seats.push(p);
  }
  await run('BEGIN TRANSACTION');
  try {
    if (seats.length>0){
      const qp = seats.map(()=>'(row=? AND col=?)').join(' OR ');
      const args=[]; for (const s of seats){ args.push(s.row,s.col); }
      const conflicts = await all(`SELECT row,col FROM reserved_seats WHERE class=? AND (${qp})`, [klass, ...args]);
      if (conflicts.length>0){
        await run('ROLLBACK');
        return { ok:false, conflicts: conflicts.map(c=>seatCode(c.row,c.col)) };
      }
    }
    const ts = new Date().toISOString();
    const r = await run(`INSERT INTO reservations(user_id,class,created_at) VALUES(?,?,?)`, [userId, klass, ts]);
    for (const s of seats){
      await run(`INSERT INTO reserved_seats(reservation_id,class,row,col) VALUES(?,?,?,?)`, [r.lastID, klass, s.row, s.col]);
    }
    await run('COMMIT');
    return { ok:true, id: r.lastID };
  } catch (e) {
    await run('ROLLBACK');
    throw e;
  }
}
async function deleteReservation(userId, reservationId){
  const owner = await get(`SELECT user_id FROM reservations WHERE id=?`, [reservationId]);
  if (!owner) return { ok:false, status:404 };
  if (owner.user_id !== userId) return { ok:false, status:403 };
  await run(`DELETE FROM reservations WHERE id=?`, [reservationId]);
  return { ok:true };
}

module.exports = { seatCode, parseSeat, getReservedSeatsForClass, getUserReservations, createReservationAtomic, deleteReservation };
