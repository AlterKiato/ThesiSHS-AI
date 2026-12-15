# ThesiSHS AI

**Research Management and Evaluation System for Senior High School**

ThesiSHS AI brings group research, manuscript review, progress tracking and approved research publication into one responsive web application for **CASAP Rodriguez Campus — College of Arts & Sciences of Asia & the Pacific**.

Developed as an undergraduate capstone by fourth-year BS Information Technology researchers from **Colegio de Montalban**.

## Reviewed source-code submission

**[Browse the complete reviewed source code](https://github.com/AlterKiato/ThesiSHS-AI/tree/d72c12fcc235b25a9f41ada77b86a8b76cd95620)** · **[Download source code ZIP](https://github.com/AlterKiato/ThesiSHS-AI/archive/d72c12fcc235b25a9f41ada77b86a8b76cd95620.zip)**

Submission reference: PREVIEW-02, commit `d72c12fcc235b25a9f41ada77b86a8b76cd95620`.

The `main` branch serves as the source-code submission landing page. Use the links above to access the reviewed application source; the latest development branch may change after submission.

To inspect the complete codebase, open **Browse the complete reviewed source code**, or download and extract the ZIP. Both links identify the exact submitted version and are accessible without a GitHub account.

For a local Git copy:

```sh
git clone https://github.com/AlterKiato/ThesiSHS-AI.git
cd ThesiSHS-AI
git switch --detach d72c12fcc235b25a9f41ada77b86a8b76cd95620
```

## Implemented functionality

- Student registration and email OTP verification, with role-based Student, Adviser and Administrator access.
- Research groups, multiple research projects, and Main/assigned Research Adviser workflows.
- Private versioned PDF submissions, Adviser feedback, revision responses and manuscript review.
- Research progress tracking, official deadlines and extensions, and a deadline-based Research Calendar with an upcoming-deadlines dashboard preview.
- Group messaging, shared tasks and notes, announcements and notifications.
- Academic result and clearance workflows, protected project archival, and Administrator-controlled publication of eligible research.
- Administrative account/catalog management, reports and activity history.
- Responsive Light/Dark/System presentation and online-first PWA support.

Academic decisions remain with authorized people. Institutional live AI and real-manuscript AI processing are disabled in this submission; the project name does not imply autonomous grading or approval.

## Preview application

[Open the deployed PREVIEW-02 application](https://thesishs-kyzt1qkkk-thesi-shs-ai.vercel.app)

This is a protected Preview deployment. Vercel authorization and an authorized application account may be required. Source-code access is public and independent of Preview access. Preview is not a Production-readiness certification.

## Technology stack

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS, Server Actions and Zod; Drizzle ORM with PostgreSQL; custom bcrypt/JWT session authentication; Supabase private PDF Storage; Vercel hosting. The reviewed environment uses Node.js 24 and npm.

## Documentation and installation

These references point to the same reviewed commit:

- [Development setup and project README](https://github.com/AlterKiato/ThesiSHS-AI/blob/d72c12fcc235b25a9f41ada77b86a8b76cd95620/README.md)
- [Documentation index](https://github.com/AlterKiato/ThesiSHS-AI/blob/d72c12fcc235b25a9f41ada77b86a8b76cd95620/docs/INDEX.md)
- [Product and security contracts](https://github.com/AlterKiato/ThesiSHS-AI/blob/d72c12fcc235b25a9f41ada77b86a8b76cd95620/docs/SOURCE_OF_TRUTH.md)
- [Architecture](https://github.com/AlterKiato/ThesiSHS-AI/blob/d72c12fcc235b25a9f41ada77b86a8b76cd95620/docs/ARCHITECTURE.md)
- [Database guidance](https://github.com/AlterKiato/ThesiSHS-AI/blob/d72c12fcc235b25a9f41ada77b86a8b76cd95620/docs/DATABASE.md)
- [Deployment procedures](https://github.com/AlterKiato/ThesiSHS-AI/blob/d72c12fcc235b25a9f41ada77b86a8b76cd95620/docs/DEPLOYMENT.md)
- [Release preparation and verification limits](https://github.com/AlterKiato/ThesiSHS-AI/blob/d72c12fcc235b25a9f41ada77b86a8b76cd95620/docs/PREVIEW01_RELEASE_PREPARATION.md)

For authorized local setup, follow the reviewed README and database/deployment guidance, configure your own private environment, install dependencies with `npm ci`, then run `npm run dev` and open <http://localhost:3000>. Database initialization requires separate preparation; do not reset, seed or apply migrations against an existing installation as a setup shortcut. Builds do not run migrations. Credentials, private research files and database backups are not included in the source submission.

Framework references: [Next.js documentation](https://nextjs.org/docs) and [Learn Next.js](https://nextjs.org/learn).
