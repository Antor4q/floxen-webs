export const Role = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  USER: "USER",
} as const;

export type TRole = (typeof Role)[keyof typeof Role];

/* Dashboard + tar shob nested route sudhu ei duita role e pabe */
export const DASHBOARD_ROLES: TRole[] = [Role.ADMIN, Role.SUPER_ADMIN];

/* Login thakle prottek role er default landing page */
export const ROLE_HOME: Record<TRole, string> = {
  SUPER_ADMIN: "/dashboard",
  ADMIN: "/dashboard",
  USER: "/",
};