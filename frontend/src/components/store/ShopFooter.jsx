import {
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
  FaWhatsapp,
} from "react-icons/fa";

const socialLinks = [
  { name: "Instagram", icon: <FaInstagram /> },
  { name: "LinkedIn", icon: <FaLinkedinIn /> },
  { name: "Twitter", icon: <FaTwitter /> },
  { name: "WhatsApp", icon: <FaWhatsapp /> },
];

function ShopFooter() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="shop-footer">
      <div className="shop-footer-newsletter">
        <h2>Join our Technomatz fam</h2>
        <form
          className="shop-footer-subscribe"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <input type="email" placeholder="Technomatz@yahoo.com" aria-label="Email for newsletter" />
          <button type="submit">Subscribe</button>
        </form>
      </div>

      <div className="shop-footer-social-wrap">
        <p className="shop-footer-spot">Spot us on</p>
        <div className="shop-footer-social">
          {socialLinks.map((item) => (
            <a key={item.name} href="#top" className="shop-footer-social-item">
              {item.icon}
              <span>{item.name}</span>
            </a>
          ))}
        </div>
      </div>

      <div className="shop-footer-columns">
        <div>
          <h3>Categories</h3>
          <ul>
            <li>Oversized T-Shirts</li>
            <li>New Arrivals</li>
            <li>Best Sellers</li>
            <li>Classic Fit T-Shirt</li>
            <li>Cargos</li>
            <li>Winter-Wear</li>
          </ul>
        </div>
        <div>
          <h3>Company</h3>
          <ul>
            <li>About Us</li>
            <li>Blog</li>
            <li>Privacy Policy</li>
            <li>Terms &amp; Conditions</li>
            <li>Work With Us</li>
          </ul>
        </div>
        <div>
          <h3>Customers</h3>
          <ul>
            <li>Contact Us</li>
            <li>FAQs</li>
            <li>Shipping Policy</li>
            <li>Refund Policy</li>
          </ul>
        </div>
      </div>

      <p className="shop-footer-marquee" aria-hidden="true">
        <span>FIND YOUR FLIP SIDE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;FIND YOUR FLIP SIDE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;FIND YOUR FLIP SIDE</span>
      </p>

      <div className="shop-footer-bottom">
        <span>Copyright © Technomatz 2026</span>
        <button type="button" className="shop-footer-top-btn" onClick={scrollTop} aria-label="Scroll to top">
          ↑
        </button>
      </div>
    </footer>
  );
}

export default ShopFooter;
