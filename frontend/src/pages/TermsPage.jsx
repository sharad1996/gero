import StorePageShell from '../components/store/StorePageShell';
import InfoPageHero from '../components/store/InfoPageHero';
import PolicySections from '../components/store/PolicySections';
import { TERMS_SECTIONS } from '../content/policyContent';
import '../styles/info-pages.css';

function TermsPage({ user }) {
  return (
    <StorePageShell user={user}>
      <InfoPageHero title="Terms & Conditions" subtitle="Terms of service for using this online store." />
      <p className="info-note" style={{ marginBottom: '1rem' }}>
        Based on standard terms of service.
      </p>
      <PolicySections sections={TERMS_SECTIONS} />
    </StorePageShell>
  );
}

export default TermsPage;
