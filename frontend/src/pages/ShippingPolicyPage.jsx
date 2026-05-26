import { useEffect, useState } from 'react';
import { api } from '../services/api';
import StorePageShell from '../components/store/StorePageShell';
import InfoPageHero from '../components/store/InfoPageHero';
import PolicySections from '../components/store/PolicySections';
import { SHIPPING_SECTIONS_STATIC } from '../content/policyContent';
import '../styles/info-pages.css';

function ShippingPolicyPage({ token, user }) {
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const data = await api.getContactInfo(token);
        setPhone(data.contact?.phone || '');
      } catch {
        setPhone('');
      }
    })();
  }, [token]);

  const contactSection = {
    title: 'Contact us for further queries',
    body: [
      phone
        ? `Have doubts? Ask us on WhatsApp at ${phone}. We're happy to help.`
        : 'Have doubts? Visit our Contact page for phone and email from your store team.',
    ],
  };

  return (
    <StorePageShell user={user}>
      <InfoPageHero
        title="Shipping Policy"
        subtitle="Free prepaid shipping, delivery timelines, tracking, and reverse pickup."
      />
      <PolicySections sections={[...SHIPPING_SECTIONS_STATIC, contactSection]} />
    </StorePageShell>
  );
}

export default ShippingPolicyPage;
