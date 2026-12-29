import './welcome.css';

import { Trans, useLingui } from '@lingui/react/macro';

import LangSelector from '../components/lang-selector';
import Link from '../components/link';
import useTitle from '../utils/useTitle';

const {
  PHANPY_DEFAULT_INSTANCE: DEFAULT_INSTANCE,
  PHANPY_WEBSITE: WEBSITE,
  PHANPY_PRIVACY_POLICY_URL: PRIVACY_POLICY_URL,
  PHANPY_DEFAULT_INSTANCE_REGISTRATION_URL: DEFAULT_INSTANCE_REGISTRATION_URL,
} = import.meta.env;
const appSite = WEBSITE
  ? WEBSITE.replace(/https?:\/\//g, '').replace(/\/$/, '')
  : null;
const sameSite = WEBSITE
  ? WEBSITE.toLowerCase().includes(location.hostname)
  : false;
const appVersion = __COMMIT_TIME__
  ? `${__COMMIT_TIME__.slice(0, 10).replace(/-/g, '.')}${
      __COMMIT_HASH__ ? `.${__COMMIT_HASH__}` : ''
    }`
  : null;

function Welcome() {
  const { t } = useLingui();
  useTitle(null, ['/', '/welcome']);
  return (
    <main id="welcome">
      <div class="hero-container">
        <div class="hero-content">
          <h1 class="welcome-brand">
            <img src="/logo-plus.svg" alt="" width="64" height="64" />
            <span>Phanpy+</span>
          </h1>
          <p class="desc">
            <Trans>
              An experimental Mastodon client with a Google+-inspired Masonry
              feed.
            </Trans>
          </p>
          <p>
            <Link
              to={
                DEFAULT_INSTANCE
                  ? `/login?instance=${DEFAULT_INSTANCE}&submit=1`
                  : '/login'
              }
              class="button plain6"
            >
              {DEFAULT_INSTANCE ? t`Log in` : t`Log in with Mastodon`}
            </Link>
          </p>
          {DEFAULT_INSTANCE && DEFAULT_INSTANCE_REGISTRATION_URL && (
            <p>
              <a href={DEFAULT_INSTANCE_REGISTRATION_URL} class="button plain5">
                <Trans>Sign up</Trans>
              </a>
            </p>
          )}
          {!DEFAULT_INSTANCE && (
            <p class="insignificant">
              <small>
                <Trans>
                  Connect your existing Mastodon/Fediverse account.
                  <br />
                  Your credentials are not stored on this server.
                </Trans>
              </small>
            </p>
          )}
        </div>
      </div>
      <div id="why-container">
        <div class="features-intro">
          <h2>
            <Trans>A familiar Mastodon client with a different layout</Trans>
          </h2>
          <p>
            <Trans>
              Phanpy+ keeps Mastodon at its core and reimagines how your home
              feed is arranged.
            </Trans>
          </p>
        </div>
        <div class="sections">
          <section class="feature-card">
            <span class="feature-mark" aria-hidden="true">
              01
            </span>
            <div>
              <h3>
                <Trans>Google+-inspired Masonry feed</Trans>
              </h3>
              <p>
                <Trans>
                  On desktop, posts flow through two or three columns according
                  to screen width. Existing posts stay in place as more load.
                </Trans>
              </p>
            </div>
          </section>
          <section class="feature-card">
            <span class="feature-mark" aria-hidden="true">
              02
            </span>
            <div>
              <h3>
                <Trans>One column on mobile</Trans>
              </h3>
              <p>
                <Trans>
                  On smaller screens, the home feed returns to a single,
                  readable stream. This responsive layout is separate from
                  Phanpy's multi-column dashboard.
                </Trans>
              </p>
            </div>
          </section>
          <section class="feature-card">
            <span class="feature-mark" aria-hidden="true">
              03
            </span>
            <div>
              <h3>
                <Trans>Your account, your fediverse</Trans>
              </h3>
              <p>
                <Trans>
                  Sign in with an existing Mastodon account and keep using
                  familiar timelines, profiles, conversations, and settings.
                </Trans>
              </p>
            </div>
          </section>
          <section class="feature-card">
            <span class="feature-mark" aria-hidden="true">
              04
            </span>
            <div>
              <h3>
                <Trans>Installable PWA</Trans>
              </h3>
              <p>
                <Trans>
                  Install Phanpy+ on supported devices and share text, links,
                  and media to it from Android apps.
                </Trans>
              </p>
            </div>
          </section>
        </div>
      </div>
      <footer>
        {(appSite || appVersion) && (
          <p class="app-site-version">
            <small>
              {sameSite ? appSite : ''} {appVersion}
            </small>
          </p>
        )}
        <p>
          <Trans>
            An independent experimental fork of{' '}
            <a href="https://github.com/cheeaun/phanpy" target="_blank">
              Phanpy
            </a>
            . Not affiliated with Google. Source:{' '}
            <a href="https://github.com/bgta/PhanpyPlusConcept" target="_blank">
              Phanpy+
            </a>
            .{' '}
            <a href={PRIVACY_POLICY_URL} target="_blank">
              Privacy Policy
            </a>
            .
          </Trans>
        </p>
        <div>
          <LangSelector />
        </div>
      </footer>
    </main>
  );
}

export default Welcome;
