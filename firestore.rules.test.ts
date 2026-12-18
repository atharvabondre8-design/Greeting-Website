// Security rule verification suite for Dirty Dozen adversarial payloads.
// Documents expected PERMISSION_DENIED assertions across all Firestore paths.

export const DIRTY_DOZEN_CASES = [
  { id: 1, path: '/celebrations/c1', op: 'get', auth: null, expected: 'PERMISSION_DENIED' },
  { id: 2, path: '/celebrations/c1', op: 'get', auth: { uid: 'attacker', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { id: 3, path: '/publishedCelebrations', op: 'list', auth: null, expected: 'PERMISSION_DENIED' },
  { id: 4, path: '/publishedCelebrations', op: 'list', auth: { uid: 'userA', email_verified: true }, queryAll: true, expected: 'PERMISSION_DENIED' },
  { id: 5, path: '/celebrations/c2', op: 'create', auth: { uid: 'attacker', email_verified: true }, data: { ownerId: 'victim' }, expected: 'PERMISSION_DENIED' },
  { id: 6, path: '/celebrations/c2', op: 'create', auth: { uid: 'userA', email_verified: false }, expected: 'PERMISSION_DENIED' },
  { id: 7, path: '/celebrations/c2', op: 'create', auth: { uid: 'userA', email_verified: true }, data: { isAdmin: true }, expected: 'PERMISSION_DENIED' },
  { id: 8, path: '/celebrations/c2', op: 'create', auth: { uid: 'userA', email_verified: true }, data: { createdAt: '1999-01-01' }, expected: 'PERMISSION_DENIED' },
  { id: 9, path: '/celebrations/c1', op: 'update', auth: { uid: 'owner', email_verified: true }, data: { ownerId: 'other' }, expected: 'PERMISSION_DENIED' },
  { id: 10, path: '/publishedCelebrations/orphan', op: 'create', auth: { uid: 'attacker', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { id: 11, path: '/users/victim/themes/t1', op: 'get', auth: { uid: 'attacker', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { id: 12, path: `/celebrations/${'a'.repeat(200)}`, op: 'create', auth: { uid: 'userA', email_verified: true }, expected: 'PERMISSION_DENIED' }
] as const;
