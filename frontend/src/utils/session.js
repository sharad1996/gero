const KEYS = {
  admin: 'multi_org_session_admin',
  user: 'multi_org_session_user',
};
const LEGACY_KEY = 'multi_org_session';

const ADMIN_PREFIX = '/admin';
const ADMIN_AUTH = ['/admin/login', '/admin/register'];

/** Info/policy pages — admin or user session (footer links). */
export const SHARED_INFO_PATHS = [
  '/about',
  '/contact',
  '/faqs',
  '/shipping-policy',
  '/refund-policy',
  '/blog',
  '/privacy-policy',
  '/terms',
  '/work-with-us',
];

export const USER_STORE_PATHS = [
  '/shop',
  '/cart',
  '/orders',
  '/checkout',
  '/profile',
  ...SHARED_INFO_PATHS,
];

export const emptySession = () => ({ token: '', user: null });

const decodeJwtPayload = (token) => {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
};

export const isTokenValid = (token) => {
  if (!token || typeof token !== 'string') return false;
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.exp) return false;
  return payload.exp * 1000 > Date.now();
};

/** JWT role is authoritative (avoids stale user.role in storage). */
export const normalizeUserFromToken = (user, token) => {
  const payload = decodeJwtPayload(token);
  if (!payload) return user;

  return {
    ...user,
    id: user?.id ?? payload.id,
    role: payload.role ?? user?.role,
    organization_id: user?.organization_id ?? payload.organizationId,
  };
};

const migrateLegacySession = () => {
  const raw = localStorage.getItem(LEGACY_KEY);
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);
    const role = decodeJwtPayload(parsed?.token)?.role || parsed?.user?.role;
    if (role === 'admin' || role === 'user') {
      localStorage.setItem(KEYS[role], raw);
    }
  } catch {
    /* ignore */
  }
  localStorage.removeItem(LEGACY_KEY);
};

/** Which session bucket applies to this URL (admin vs user store). */
export const getSessionArea = (pathname) => {
  if (pathname === ADMIN_PREFIX || pathname.startsWith(`${ADMIN_PREFIX}/`)) {
    if (ADMIN_AUTH.includes(pathname)) return null;
    return 'admin';
  }
  if (USER_STORE_PATHS.includes(pathname)) return 'user';
  return null;
};

const loadSessionForArea = (area) => {
  migrateLegacySession();
  if (!area || !KEYS[area]) return emptySession();

  try {
    const raw = localStorage.getItem(KEYS[area]);
    if (!raw) return emptySession();

    const parsed = JSON.parse(raw);
    if (!parsed?.token) return emptySession();

    if (!isTokenValid(parsed.token)) {
      localStorage.removeItem(KEYS[area]);
      return emptySession();
    }

    const user = parsed.user ? normalizeUserFromToken(parsed.user, parsed.token) : null;
    if (!user?.role || user.role !== area) {
      localStorage.removeItem(KEYS[area]);
      return emptySession();
    }

    return { token: parsed.token, user };
  } catch {
    localStorage.removeItem(KEYS[area]);
    return emptySession();
  }
};

/** Load session for the current route (admin pages vs user shop). */
export const loadSessionForPath = (pathname) => {
  if (SHARED_INFO_PATHS.includes(pathname)) {
    const admin = loadSessionForArea('admin');
    if (admin.token) return admin;
    return loadSessionForArea('user');
  }
  const area = getSessionArea(pathname);
  if (area) return loadSessionForArea(area);
  return emptySession();
};

export const loadSessionForRole = (role) => loadSessionForArea(role);

export const loadSession = () => {
  migrateLegacySession();
  const admin = loadSessionForArea('admin');
  if (admin.token) return admin;
  return loadSessionForArea('user');
};

export const saveSession = (user, token) => {
  const normalized = normalizeUserFromToken(user, token);
  const role = normalized?.role || decodeJwtPayload(token)?.role;
  if (!role || !KEYS[role]) {
    return emptySession();
  }

  const session = { user: normalized, token };
  localStorage.setItem(KEYS[role], JSON.stringify(session));
  return session;
};

export const clearSession = (area) => {
  migrateLegacySession();
  if (area && KEYS[area]) {
    localStorage.removeItem(KEYS[area]);
    return;
  }
  localStorage.removeItem(KEYS.admin);
  localStorage.removeItem(KEYS.user);
  localStorage.removeItem(LEGACY_KEY);
};
