import './google-plus-sidebar.css';

import { Trans, useLingui } from '@lingui/react/macro';
import { useLocation } from 'react-router-dom';

import { api } from '../utils/api';
import states from '../utils/states';
import { getCurrentAccountID } from '../utils/store-utils';

import Icon from './icon';
import Link from './link';

function SidebarLink({ to, icon, children }) {
  const { pathname } = useLocation();
  const { instance } = api();
  const normalizePath = (path) => {
    const instancePath = `/${instance}`;
    if (path === instancePath) return '/';
    return path.startsWith(`${instancePath}/`)
      ? path.slice(instancePath.length)
      : path;
  };
  const active = normalizePath(pathname) === normalizePath(to);

  return (
    <Link
      to={to}
      class={`google-plus-sidebar-link ${active ? 'active' : ''}`}
      aria-current={active ? 'page' : undefined}
    >
      <Icon icon={icon} size="l" />
      <span>{children}</span>
    </Link>
  );
}

export default function GooglePlusSidebar() {
  const { t } = useLingui();
  const { instance } = api();
  const accountID = getCurrentAccountID();

  return (
    <nav class="google-plus-sidebar" aria-label={t`Primary navigation`}>
      <Link to="/" class="google-plus-sidebar-brand">
        <img src="/logo-plus.svg" alt="" />
        <span>Phanpy+</span>
      </Link>
      <div class="google-plus-sidebar-links">
        <SidebarLink to="/" icon="home">
          <Trans>Home</Trans>
        </SidebarLink>
        <SidebarLink to={`/${instance}/trending`} icon="chart">
          <Trans>Explore</Trans>
        </SidebarLink>
        <SidebarLink to="/fh" icon="hashtag">
          <Trans>Topics</Trans>
        </SidebarLink>
        <SidebarLink to="/search" icon="group">
          <Trans>People</Trans>
        </SidebarLink>
        <SidebarLink to={`/${instance}/p/l`} icon="building">
          <Trans context="timeline navigation">Local</Trans>
        </SidebarLink>
        <SidebarLink to="/notifications" icon="notification">
          <Trans>Notifications</Trans>
        </SidebarLink>
        <div class="google-plus-sidebar-divider" />
        {accountID && (
          <SidebarLink to={`/${instance}/a/${accountID}`} icon="user">
            <Trans>Profile</Trans>
          </SidebarLink>
        )}
        <SidebarLink to="/l" icon="group">
          <Trans>Lists</Trans>
        </SidebarLink>
        <button
          type="button"
          class="google-plus-sidebar-link"
          onClick={() => {
            states.showSettings = true;
          }}
        >
          <Icon icon="settings" size="l" />
          <span>
            <Trans>Settings</Trans>
          </span>
        </button>
      </div>
    </nav>
  );
}
