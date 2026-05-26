import StorePageShell from '../components/store/StorePageShell';
import InfoPageHero from '../components/store/InfoPageHero';
import { WORK_WITH_US } from '../content/policyContent';
import '../styles/info-pages.css';

function WorkWithUsPage({ user }) {
  return (
    <StorePageShell user={user}>
      <InfoPageHero title="Work With Us" subtitle="Join a fast-growing fashion e-commerce team." />
      <article className="info-content-card">
        {WORK_WITH_US.intro.map((para) => (
          <p key={para.slice(0, 30)}>{para}</p>
        ))}
      </article>
      <div className="info-work-cta">
        <h2>Send your CV</h2>
        <p>Mail us at the address below and we will get back to you.</p>
        <a href={`mailto:${WORK_WITH_US.email}`}>{WORK_WITH_US.email}</a>
      </div>
    </StorePageShell>
  );
}

export default WorkWithUsPage;
