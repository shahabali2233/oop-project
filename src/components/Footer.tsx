import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <span className="mono-label">Helix Lab</span>
          <p>
            A precision workbench for advanced DNA sequence matching, built as an Analysis of
            Algorithms project.
          </p>
        </div>

        <div className="footer-links">
          <Link to="/workbench">Workbench</Link>
          <Link to="/results">Comparison matrix</Link>
          <Link to="/library">Complexity archive</Link>
        </div>

        <p className="footer-meta mono-label">Every lattice computed in your browser · no sequence leaves the device</p>
      </div>
    </footer>
  );
}
