import { Link } from 'react-router-dom';

function InfoPageHero({ title, subtitle }) {
  return (
    <header className="info-page-hero">
      <nav className="info-breadcrumb" aria-label="Breadcrumb">
        <Link to="/shop">Home</Link>
        <span aria-hidden="true">/</span>
        <span>{title}</span>
      </nav>
      <h1>{title}</h1>
      {subtitle && <p className="info-page-hero-lead">{subtitle}</p>}
    </header>
  );
}

export default InfoPageHero;
