import {
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
  FaWhatsapp,
} from "react-icons/fa";
import { FiArrowUp } from "react-icons/fi";
import { Link } from "react-router-dom";
import "../../styles/veirdo-shop.css";

const socialLinks = [
  { name: "Instagram", icon: <FaInstagram /> },
  { name: "LinkedIn", icon: <FaLinkedinIn /> },
  { name: "Twitter", icon: <FaTwitter /> },
  { name: "WhatsApp", icon: <FaWhatsapp /> },
];

function ShopFooter({ audience = 'user' }) {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const isAdmin = audience === 'admin';
  const catalogTo = isAdmin ? '/admin/products' : '/shop';
  const contactTo = isAdmin ? '/admin/contact-settings' : '/contact';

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
            <li><Link to={catalogTo}>Oversized T-Shirts</Link></li>
            <li><Link to={catalogTo}>New Arrivals</Link></li>
            <li><Link to={catalogTo}>Best Sellers</Link></li>
            <li><Link to={catalogTo}>Classic Fit T-Shirt</Link></li>
            <li><Link to={catalogTo}>Cargos</Link></li>
            <li><Link to={catalogTo}>Winter-Wear</Link></li>
          </ul>
        </div>
        <div>
          <h3>Company</h3>
          <ul>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/blog">Blog</Link></li>
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms &amp; Conditions</Link></li>
            <li><Link to="/work-with-us">Work With Us</Link></li>
          </ul>
        </div>
        <div>
          <h3>Customers</h3>
          <ul>
            <li><Link to={contactTo}>{isAdmin ? 'Contact settings' : 'Contact Us'}</Link></li>
            <li><Link to="/faqs">FAQs</Link></li>
            <li><Link to="/shipping-policy">Shipping Policy</Link></li>
            <li><Link to="/refund-policy">Refund Policy</Link></li>
          </ul>
        </div>
      </div>

      <p className="shop-footer-marquee" aria-hidden="true">
        <span>FIND YOUR FLIP SIDE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;FIND YOUR FLIP SIDE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;FIND YOUR FLIP SIDE</span>
      </p>

      <div className="shop-footer-bottom">
        <span style={{ position: "absolute" }}>Copyright © Technomatz 2026</span>
        <button
          type="button"
          className="shop-footer-top-btn"
          onClick={scrollTop}
          aria-label="Scroll to top"
        >
          <FiArrowUp />
        </button>
        {/* <button type="button" className="shop-footer-top-btn" onClick={scrollTop} aria-label="Scroll to top">
          ↑
        </button> */}
      </div>
    </footer>
  );
}

export default ShopFooter;
