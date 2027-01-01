import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Brand } from '../components/common/Brand';
import { LandingRedirect } from '../features/auth/LandingRedirect';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'EduSphere — Learn without limits',
  description:
    'Explore courses, follow lessons, submit assignments, and manage your academic work in EduSphere.',
};

export default function LandingPage() {
  return (
    <main className="landing">
      <LandingRedirect />
      <header>
        <Link href="/">
          <Brand />
        </Link>
        <div>
          <Link className="button secondary" href="/courses">
            Courses
          </Link>
          <Link className="button secondary" href="/login">
            Sign in
          </Link>
          <Link className="button primary" href="/register">
            Create account
          </Link>
        </div>
      </header>
      <div className="landing-layout">
        <section className="landing-hero landing-hero-inner">
          <span className="eyebrow">EDUSPHERE LEARNING PLATFORM</span>
          <h1>
            Learning and teaching,
            <br />
            <em>in one workspace.</em>
          </h1>
          <p>
            Explore courses, follow lessons, submit assignments, and manage your
            academic work in EduSphere.
          </p>
          <div className="action-bar">
            <Link className="button primary" href="/login">
              Open your workspace <ArrowRight size={16} />
            </Link>
            <Link className="button secondary" href="/courses">
              Browse course catalogue
            </Link>
            <Link className="button secondary" href="/register">
              Create a student account
            </Link>
          </div>
        </section>
        <div className="landing-visual">
          <Image
            src="/images/hero-workspace.png"
            alt="EduSphere academic learning workspace preview"
            width={800}
            height={480}
            priority
            sizes="(max-width: 900px) 100vw, 480px"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
          <div className="landing-visual-caption">
            <span>
              <b>4 Role Workspaces</b> · Admin, Instructor, TA &amp; Student
            </span>
            <span>Real-time analytics</span>
          </div>
        </div>
      </div>
    </main>
  );
}
