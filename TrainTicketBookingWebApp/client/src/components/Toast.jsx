export default function Toast({ show, message, onClose }) {
  if (!show) return null;
  return <div className="toast" onClick={onClose}>{message}</div>;
}
