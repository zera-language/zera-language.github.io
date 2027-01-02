export type Locale = 'en' | 'ar';

export interface Translations {
  siteName: string;
  tagline: string;
  nav: {
    home: string;
    docs: string;
    stdlib: string;
    playground: string;
    packages: string;
    releases: string;
    github: string;
  };
  actions: {
    getStarted: string;
    documentation: string;
    openPlayground: string;
    run: string;
    running: string;
    reset: string;
    copy: string;
    copied: string;
    clear: string;
    viewSource: string;
    previous: string;
    next: string;
    toggleTheme: string;
    switchLang: string;
    docsMenu: string;
  };
  search: {
    placeholder: string;
    noResults: string;
  };
  docs: {
    onThisPage: string;
    sourceTrace: string;
    versionLabel: string;
    categories: {
      intro: string;
      guide: string;
      builtins: string;
      reference: string;
      embedding: string;
    };
  };
  runner: {
    ready: string;
    loading: string;
    unavailable: string;
    exitCode: string;
    output: string;
    errors: string;
    noOutput: string;
    wasmHint: string;
    sessionReset: string;
    persistentSession: string;
  };
  packages: {
    badge: string;
    headline: string;
    subtitle: string;
    searchPlaceholder: string;
    noResults: string;
    plannedInterfaces: string;
    noFakeNote: string;
  };
  footer: {
    author: string;
    licenseNote: string;
    resources: string;
    reference: string;
    community: string;
  };
}
