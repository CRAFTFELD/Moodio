import { Link } from "react-router-dom";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-wordmark">Moodio</div>
      <nav className="footer-links" aria-label="Footer navigation">
        <Link to="/">Home</Link>
        <Link to="/maker">Maker</Link>
        <Link to="/result">Result</Link>
        <Link to="/saved">Saved</Link>
      </nav>
      <p>React · TypeScript · Spotify</p>
    </footer>
  );
}

export default SiteFooter;
