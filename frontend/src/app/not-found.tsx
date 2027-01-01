import Link from 'next/link';
import { Brand } from '../components/common/Brand';

export default function NotFound() {
  return (
    <main className="landing">
      <header>
        <Link href="/">
          <Brand />
        </Link>
        <div>
          <Link className="button secondary" href="/courses">
            Browse courses
          </Link>
          <Link className="button primary" href="/login">
            Sign in
          </Link>
        </div>
      </header>
      <section className="page-content">
        <div className="panel access-blocked">
          <span className="eyebrow">HTTP 404</span>
          <h1>Page not found</h1>
          <p>
            The page you requested does not exist or may have been moved.
          </p>
          <div className="action-bar">
            <Link className="button primary" href="/">
              Go to home
            </Link>
            <Link className="button secondary" href="/courses">
              Course catalogue
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
