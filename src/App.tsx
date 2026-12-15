import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Home from './pages/Home';
import Workbench from './pages/Workbench';
import Results from './pages/Results';
import Library from './pages/Library';
import { AnalysisProvider } from './context/AnalysisContext';
import { useReveal } from './lib/useReveal';

function NotFound() {
  return (
    <section className="section wrap">
      <span className="eyebrow">404 · sequence not found</span>
      <h1 className="not-found-title">This locus does not exist.</h1>
      <p className="page-sub">The page you asked for is not part of the archive.</p>
      <Link className="btn btn--primary btn--mono" to="/">
        Back to the helix
      </Link>
    </section>
  );
}

export default function App() {
  useReveal();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <AnalysisProvider>
      <div className="shell">
        <div className="grid-veil" aria-hidden="true" />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/workbench" element={<Workbench />} />
            <Route path="/results" element={<Results />} />
            <Route path="/library" element={<Library />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AnalysisProvider>
  );
}
