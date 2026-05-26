import StorePageShell from '../components/store/StorePageShell';
import InfoPageHero from '../components/store/InfoPageHero';
import PolicySections from '../components/store/PolicySections';
import { PRIVACY_SECTIONS } from '../content/policyContent';
import '../styles/info-pages.css';

function PrivacyPolicyPage({ user }) {
  return (
    <StorePageShell user={user}>
      <InfoPageHero
        title="Privacy Policy"
        subtitle="How we collect, use, and protect your information when you use our store."
      />
      <p className="info-note" style={{ marginBottom: '1rem' }}>
        Based on standard e-commerce privacy practices.
      </p>
      <PolicySections sections={PRIVACY_SECTIONS} />
    </StorePageShell>
  );
}

export default PrivacyPolicyPage;
