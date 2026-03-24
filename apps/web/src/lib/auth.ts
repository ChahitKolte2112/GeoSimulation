// Mock auth — hardcoded dev user for now
// Real NextAuth integration deferred to Phase 6

export const DEV_USER = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "dev@geosim.local",
  name: "Dev User",
  role: "admin" as const,
};

export function getCurrentUser() {
  return DEV_USER;
}

export function isAuthenticated() {
  return true;
}
