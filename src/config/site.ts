export const SITE_CONFIG = {
  name: "Atomic",
  description:
    "Every day is a level. Build habits that compound into the person you want to become.",
  url: "https://atomic-habits.vercel.app",
} as const;

export const ROUTES = {
  home: "/",
  dashboard: "/dashboard",
  templates: "/templates",
  login: "/login",
  signup: "/signup",
  day: (date: string) => `/day/${date}` as const,
  profile: "/profile",
} as const;
