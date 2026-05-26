import StorePageShell from '../components/store/StorePageShell';
import InfoPageHero from '../components/store/InfoPageHero';
import { FAQ_ITEMS } from '../content/policyContent';
import '../styles/info-pages.css';

function FaqsPage({ user }) {
  return (
    <StorePageShell user={user}>
      <InfoPageHero title="FAQs" subtitle="Quick answers about shopping, orders, returns, and your account." />
      <div className="info-faq-list">
        {FAQ_ITEMS.map((item) => (
          <details key={item.q} className="info-faq-item">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </StorePageShell>
  );
}

export default FaqsPage;
