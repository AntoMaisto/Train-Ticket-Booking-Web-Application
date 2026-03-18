export default function ClassSelector({ value, onChange }) {
  return (
    <div className="btn-group">
      {['first','second','economy'].map(c => (
        <button key={c} className={`button ${value===c?'primary':''}`} onClick={()=>onChange(c)}>
          {c.charAt(0).toUpperCase()+c.slice(1)}
        </button>
      ))}
    </div>
  );
}
