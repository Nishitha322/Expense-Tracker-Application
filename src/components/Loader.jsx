export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="loader-wrap">
      <div className="spinner"></div>
      <span className="loader-text">{text}</span>
    </div>
  )
}
