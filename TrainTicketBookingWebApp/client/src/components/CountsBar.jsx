export default function CountsBar({ total, available, occupiedOther, occupiedMe = 0, requested = 0 }) {
  return (
    <div
      className="counts"
      style={{
        marginTop: '10px',   // vertical space above (between tabs and counts)
      }}
    >
      <span><b>Total:</b> {total}</span>
      <span><b>Available:</b> {available}</span>
      <span><b>Occupied (others):</b> {occupiedOther}</span>
      <span><b>Occupied (you):</b> {occupiedMe}</span>
      <span><b>Requested:</b> {requested}</span>
    </div>
  );
}
