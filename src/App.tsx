export default function App() {
  const gameUrl = new URL('./life-unwritten.html', window.location.href);
  gameUrl.hash = window.location.hash;
  return (
    <iframe
      title="此生何解"
      src={gameUrl.href}
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0, display: 'block', background: '#f3ecdf' }}
    />
  );
}
