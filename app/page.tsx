import Link from "next/link";
import Image from "next/image";
import NavigationIcon from "@/components/dashboard/navigation-icon";
import PublicNavigation, { BackToTop } from "@/components/landing/public-navigation";
import InstallationGuide from "@/components/landing/installation-guide";
import { WalkthroughAction, WalkthroughProvider } from "@/components/landing/student-walkthrough";
import { researchers, studentWalkthroughVideo } from "@/lib/landing-content";
import additions from "@/components/landing/landing.module.css";
import styles from "./page.module.css";

export default function Home() {
  return (
    <WalkthroughProvider video={studentWalkthroughVideo}><div className={styles.page} data-public-landing="">
      <a className={styles.skipLink} href="#main-content">Skip to content</a>
      <PublicNavigation />

      <main id="main-content" tabIndex={-1}>
        <section id="home" tabIndex={-1} className={styles.hero} aria-labelledby="landing-heading">
          <div className={styles.heroCopy}>
            <h1 id="landing-heading">Your research, moving forward.</h1>
            <p className={styles.description}>Plan with your group, keep every manuscript version and turn Adviser feedback into your next revision. ThesiSHS AI brings your Student research workflow together.</p>
            <div className={styles.actions}>
              <Link href="/register" className={styles.primaryAction}>Create a Student account</Link>
              <WalkthroughAction />
            </div>
            <p className={styles.accountNote}>Student registration requires email verification. Adviser and Admin accounts are institution-managed.</p>
          </div>
          <figure className={styles.heroPhoto}>
            <a href="/images/landing/student-dashboard.png" aria-label="View full Student dashboard screenshot"><Image src="/images/landing/student-dashboard.png" width={1920} height={1080} sizes="(max-width: 760px) 100vw, 62vw" loading="eager" fetchPriority="high" alt="Student dashboard showing the current research project, milestone progress, revision checklist and group workspace." /></a>
            <figcaption className={styles.photoCredit}>Actual Student interface. Fictional demonstration account and research data. Captured December 9, 2026; interface details may evolve.</figcaption>
          </figure>
        </section>

        <section id="workflow" tabIndex={-1} className={styles.journey} aria-labelledby="journey-heading">
          <h2 id="journey-heading">A workspace for each part of your research.</h2>
          <div className={styles.workflowScreens}>
            <article><h3>Plan with your group</h3><p>Choose a research project, organize Tasks and keep Notes together in Group Workspace. Your Adviser assigns group access.</p><a href="/images/landing/student-workspace.png" aria-label="View full Group Workspace screenshot"><Image src="/images/landing/student-workspace.png" width={1920} height={1080} sizes="(max-width: 760px) 100vw, 48vw" alt="Student Group Workspace with Tasks, Notes and Manage Projects tabs and the selected research project." /></a></article>
            <article><h3>Submit, review and revise</h3><p>Keep numbered PDF versions, read Adviser feedback and follow corrections. Track milestones separately from manuscript approval and final clearance.</p><a href="/images/landing/student-submissions.png" aria-label="View full Research Submissions screenshot"><Image src="/images/landing/student-submissions.png" width={1920} height={1096} sizes="(max-width: 760px) 100vw, 48vw" alt="Student Research Submissions showing project selection, academic status, version history and Adviser feedback on a fictional manuscript." /></a></article>
          </div>
          <p className={styles.photoCredit}>Screens show synthetic demonstration data, not real student records. Select an image to view it at full size.</p>
        </section>

        <section id="about" tabIndex={-1} className={additions.publicSection} aria-labelledby="about-heading">
          <h2 id="about-heading">About Us</h2>
          <p>ThesiSHS AI brings Senior High School research work together at CASAP Rodriguez Campus—from group planning to manuscript review and progress tracking.</p>
          <div id="roles" className={styles.communityCopy}>
            <h3 id="roles-heading">Who it supports</h3>
            <div className={additions.supportCards}>
              <article><NavigationIcon name="group" size={26} /><h4>Students</h4><ul><li>Plan and collaborate with your group.</li><li>Submit manuscripts and respond to revisions.</li><li>Follow feedback and research progress.</li></ul></article>
              <article><NavigationIcon name="feedback" size={26} /><h4>Advisers</h4><ul><li>Supervise assigned research groups.</li><li>Review manuscripts and give feedback.</li><li>Evaluate work within assigned responsibilities.</li></ul></article>
              <article><NavigationIcon name="workspace" size={26} /><h4>Administrators</h4><ul><li>Manage institutional accounts and groups.</li><li>Oversee research records.</li><li>Publish eligible research in the repository.</li></ul></article>
            </div>
          </div>
          <div className={additions.responsibleAI}><h3>Responsible AI and academic evaluation</h3><ul><li>AI offers supplementary help only to eligible, authorized users when activation and institutional requirements are met.</li><li>Research advisers remain responsible for academic decisions.</li><li>AI does not grade, approve manuscripts or grant final research clearance.</li></ul></div>
          <h3>Development team</h3>
          <p>Fourth-Year Bachelor of Science in Information Technology<br />Institute of Computing Studies · Colegio de Montalban</p>
          <ul className={additions.team}>{researchers.map(person => <li key={person.name}><span className={additions.portrait} aria-hidden="true">{person.image ? <Image {...person.image} alt="" sizes="56px" /> : person.initials}</span><strong>{person.name}</strong><p>Capstone Researcher</p></li>)}</ul>
          <div id="affiliation" className={styles.affiliation}>
          <p>College of Arts &amp; Sciences of Asia &amp; the Pacific</p>
          <h3>For the CASAP Rodriguez Campus.</h3>
          <p>A research management workspace for Senior High School students and their academic advisers.</p>
          <p className={styles.affiliationNote}>Create a Student account, verify your email and sign in. Group access is assigned by your Adviser.</p>
          <Link href="/register" className={styles.affiliationAction}>Get started with your research <span aria-hidden="true">→</span></Link>
          </div>
        </section>

        <section id="walkthrough" className={`${styles.walkthrough} academic-feature`} aria-labelledby="walkthrough-heading">
          <div><h2 id="walkthrough-heading">Watch Student Walkthrough</h2><p>A guided look at the Student workspace, from your dashboard to feedback and progress.</p></div>
          {studentWalkthroughVideo ? <WalkthroughAction /> : <p className={styles.videoAvailability}>Student walkthrough video coming soon.</p>}
        </section>

        <section id="install" tabIndex={-1} className={additions.publicSection} aria-labelledby="install-heading">
          <h2 id="install-heading">Install App</h2><InstallationGuide />
        </section>
      </main>

      <footer id="contact" className={additions.expandedFooter}>
        <div><h2>ThesiSHS AI</h2><p>Research Management and Evaluation System<br />CASAP Rodriguez Campus</p><p>Developed by fourth-year BS Information Technology researchers from Colegio de Montalban.</p></div>
        <nav aria-label="Quick Links"><h3>Explore</h3><ul>
          <li><a href="#home">Home</a></li><li><a href="#workflow">Research Workflow</a></li><li><a href="#about">About Us</a></li><li><a href="#install">Install App</a></li>
          <li><Link href="/login">Log in</Link></li>
          <li><Link href="/register">Create a Student account</Link></li>
          <li><a href="https://casap.edu.ph/">CASAP website</a></li>
        </ul></nav>
        <address><h3>Contact information</h3><p>General system inquiries<br /><strong>ThesiSHS AI</strong><br /><a href="mailto:thesishs.system@gmail.com">thesishs.system@gmail.com</a></p><p>Technical and development inquiries<br /><strong>Kent Ybarrita — System Developer</strong><br /><a href="mailto:ybarritakent@gmail.com">ybarritakent@gmail.com</a></p></address>
        <p className={additions.copyright}>© 2026 ThesiSHS AI development team. An academic capstone project.</p>
      </footer>
      <BackToTop />
    </div></WalkthroughProvider>
  );
}
