import { HERO_IMAGE } from '../../store/constants';

function ShopHero() {
  const scrollToProducts = () => {
    document.getElementById('store-catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="shop-hero" aria-label="Featured collection">
      <img src={HERO_IMAGE} alt="New season collection" className="shop-hero-bg" />
      <div className="shop-hero-overlay" />
      <div className="shop-hero-content">
        <p className="shop-hero-tag">Find Your Flip Side</p>
        <h1>Fresh drops. Bold fits.</h1>
        <p className="shop-hero-sub">Oversized tees, premium polos &amp; weekly drops — scroll to explore.</p>
        <button type="button" className="shop-hero-cta" onClick={scrollToProducts}>
          Shop now
        </button>
      </div>
      <button type="button" className="shop-hero-scroll-hint" onClick={scrollToProducts} aria-label="Scroll to products">
        <span />
      </button>
    </section>
  );
}

export default ShopHero;
