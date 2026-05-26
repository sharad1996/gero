import StorePageShell from '../components/store/StorePageShell';
import InfoPageHero from '../components/store/InfoPageHero';
import PolicySections from '../components/store/PolicySections';
import { REFUND_SECTIONS } from '../content/policyContent';
import '../styles/info-pages.css';

function RefundPolicyPage({ user }) {
  return (
    <StorePageShell user={user}>
      <InfoPageHero
        title="Refund Policy"
        subtitle="Returns, exchanges, COD refunds, and NORETURN coupon rules."
      />
      <PolicySections sections={REFUND_SECTIONS} />
    </StorePageShell>
  );
}

export default RefundPolicyPage;
