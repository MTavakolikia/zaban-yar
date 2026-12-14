import type { RateLimitPolicy } from './types';

/**
 * Endpoint-specific rate-limit policies.
 *
 * Values are starting points and should be tuned against real traffic. They are
 * deliberately stricter for authentication, abuse-prone writes, and operations
 * that consume server resources.
 *
 * All policies are enforced server-side, in addition to any upstream
 * Nginx/CDN/WAF limits.
 */
const POLICIES = {
  'global-api': {
    name: 'global-api',
    limit: 120,
    windowSeconds: 60,
    identifiers: ['ip'],
    failMode: 'open',
    description: 'Blanket per-IP cap across API route handlers',
  },
  'public-read': {
    name: 'public-read',
    limit: 60,
    windowSeconds: 60,
    identifiers: ['ip'],
    failMode: 'open',
    description: 'Public catalogue/content reads',
  },
  search: {
    name: 'search',
    limit: 30,
    windowSeconds: 60,
    identifiers: ['ip'],
    failMode: 'open',
    description: 'Search / filtering endpoints',
  },
  'auth-login': {
    name: 'auth-login',
    limit: 5,
    windowSeconds: 15 * 60,
    identifiers: ['ip', 'account'],
    failMode: 'closed',
    description: 'Credential authentication attempts',
  },
  'auth-register': {
    name: 'auth-register',
    limit: 5,
    windowSeconds: 60 * 60,
    identifiers: ['ip'],
    failMode: 'closed',
    description: 'Account registration',
  },
  'password-reset': {
    name: 'password-reset',
    limit: 3,
    windowSeconds: 60 * 60,
    identifiers: ['ip', 'account'],
    failMode: 'closed',
    description: 'Password reset requests/token redemption',
  },
  'otp-verify': {
    name: 'otp-verify',
    limit: 5,
    windowSeconds: 10 * 60,
    identifiers: ['ip', 'account'],
    failMode: 'closed',
    description: 'OTP / verification code attempts',
  },
  'auth-session': {
    name: 'auth-session',
    limit: 30,
    windowSeconds: 60,
    identifiers: ['ip'],
    failMode: 'open',
    description: 'Session inspection/logout endpoints',
  },
  newsletter: {
    name: 'newsletter',
    limit: 5,
    windowSeconds: 60 * 60,
    identifiers: ['ip'],
    failMode: 'open',
    description: 'Newsletter subscriptions',
  },
  contact: {
    name: 'contact',
    limit: 5,
    windowSeconds: 60 * 60,
    identifiers: ['ip'],
    failMode: 'open',
    description: 'Contact form submissions',
  },
  'coupon-validate': {
    name: 'coupon-validate',
    limit: 10,
    windowSeconds: 60,
    identifiers: ['ip'],
    failMode: 'open',
    description: 'Coupon code validation (enumeration protection)',
  },
  'comment-write': {
    name: 'comment-write',
    limit: 5,
    windowSeconds: 60 * 60,
    identifiers: ['ip'],
    failMode: 'open',
    description: 'Public blog comment creation',
  },
  'review-write': {
    name: 'review-write',
    limit: 5,
    windowSeconds: 60 * 60,
    identifiers: ['user', 'ip'],
    failMode: 'open',
    description: 'Tutor review creation',
  },
  'user-write': {
    name: 'user-write',
    limit: 30,
    windowSeconds: 60,
    identifiers: ['user'],
    failMode: 'open',
    description: 'Authenticated user state changes',
  },
  'booking-write': {
    name: 'booking-write',
    limit: 10,
    windowSeconds: 60,
    identifiers: ['user'],
    failMode: 'open',
    description: 'Lesson booking creation',
  },
  'profile-write': {
    name: 'profile-write',
    limit: 10,
    windowSeconds: 60,
    identifiers: ['user'],
    failMode: 'open',
    description: 'Sensitive account/profile updates',
  },
  'dashboard-read': {
    name: 'dashboard-read',
    limit: 120,
    windowSeconds: 60,
    identifiers: ['user'],
    failMode: 'open',
    description: 'Authenticated dashboard reads',
  },
  'admin-write': {
    name: 'admin-write',
    limit: 60,
    windowSeconds: 60,
    identifiers: ['user'],
    failMode: 'open',
    description: 'Admin CMS mutations',
  },
  'expensive-ai': {
    name: 'expensive-ai',
    limit: 5,
    windowSeconds: 60,
    identifiers: ['user', 'ip'],
    failMode: 'closed',
    description: 'AI / external provider operations',
  },
  upload: {
    name: 'upload',
    limit: 10,
    windowSeconds: 60 * 60,
    identifiers: ['user'],
    failMode: 'open',
    description: 'File uploads',
  },
  'sensitive-account': {
    name: 'sensitive-account',
    limit: 10,
    windowSeconds: 60,
    identifiers: ['user'],
    failMode: 'closed',
    description: 'Password, 2FA, wallet and other sensitive account operations',
  },
} as const satisfies Record<string, RateLimitPolicy>;

export type PolicyName = keyof typeof POLICIES;

export function getPolicy(name: PolicyName): RateLimitPolicy {
  return POLICIES[name];
}

export function listPolicies(): RateLimitPolicy[] {
  return Object.values(POLICIES);
}
