export type ThemeTokens = {
  colors: Record<string, string>;
  radius: string;
  shadows: Record<string, string>;
  layout: Record<string, string>;
};

export const theme: ThemeTokens = {
  colors: {
    background: "0 0% 100%",
    foreground: "222 47% 11%",
    card: "0 0% 100%",
    "card-foreground": "222 47% 11%",
    primary: "220 65% 26%",
    "primary-foreground": "0 0% 98%",
    secondary: "220 14% 96%",
    "secondary-foreground": "222 47% 11%",
    muted: "220 14% 96%",
    "muted-foreground": "215 16% 47%",
    accent: "158 100% 33%",
    "accent-foreground": "0 0% 98%",
    success: "158 80% 28%",
    "success-foreground": "0 0% 98%",
    warning: "38 92% 50%",
    "warning-foreground": "222 47% 11%",
    destructive: "0 84% 60%",
    "destructive-foreground": "0 0% 98%",
    border: "220 13% 91%",
    input: "220 13% 91%",
    ring: "199 89% 48%",
    "brand-navy": "220 65% 10%",
    "brand-cyan": "199 89% 48%",
    "brand-dark": "220 65% 5%",
  },
  radius: "0.75rem",
  shadows: {
    card: "0 24px 48px -12px hsl(220 40% 5% / 0.5)",
    soft: "0 10px 30px -10px hsl(199 89% 48% / 0.15)",
  },
  layout: {
    "container-padding": "2rem",
  },
};

export const applyTheme = (tokens: ThemeTokens) => {
  const root = document.documentElement;

  Object.entries(tokens.colors).forEach(([key, value]) => {
    root.style.setProperty(`--${key}`, value);
  });

  Object.entries(tokens.shadows).forEach(([key, value]) => {
    root.style.setProperty(`--shadow-${key}`, value);
  });

  Object.entries(tokens.layout).forEach(([key, value]) => {
    root.style.setProperty(`--${key}`, value);
  });

  root.style.setProperty("--radius", tokens.radius);
};
