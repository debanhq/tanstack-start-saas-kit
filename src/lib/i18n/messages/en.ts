/**
 * English messages: the source of truth for keys. Other locales are typed as `Messages`,
 * so a missing or misspelled key is a type error. ICU syntax: https://next-intl.dev/docs/usage/messages
 *
 * Namespaces used by the free kit: meta, ui, system, marketing, auth, apiErrors, validation,
 * account, overview. Editions built on top (Pro) add their own namespaces and must not reuse
 * these names; see `./index.ts`.
 */
const en = {
  meta: {
    tagline: 'The TanStack Start starter for B2B SaaS',
    description:
      'Production-ready TanStack Start starter with Better Auth, Drizzle ORM and shadcn/ui. Ship your B2B SaaS without rebuilding auth, settings and deployment from scratch.',
    signIn: 'Sign in',
    signUp: 'Create an account',
    dashboard: 'Dashboard',
    settings: 'Settings',
  },
  ui: {
    language: 'Language',
    toggleTheme: 'Toggle theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    dashboard: 'Dashboard',
    settings: 'Settings',
    openUserMenu: 'Open user menu',
    signOut: 'Sign out',
    signOutFailed: 'Could not sign out.',
    cancel: 'Cancel',
  },
  system: {
    notFoundTitle: 'Page not found',
    notFoundDescription: 'The page you are looking for does not exist or has been moved.',
    backHome: 'Back to home',
    errorTitle: 'Something went wrong',
    errorDescription: 'An unexpected error occurred. Please try again.',
    tryAgain: 'Try again',
    home: 'Home',
    goBack: 'Go back',
  },
  marketing: {
    nav: {
      features: 'Features',
      editions: 'Editions',
      faq: 'FAQ',
      signIn: 'Sign in',
      getStarted: 'Get started',
      dashboard: 'Dashboard',
    },
    hero: {
      badge: 'Open source · MIT licensed',
      title: 'Ship your B2B SaaS on TanStack Start',
      subtitle:
        'Authentication, a dashboard, account settings, a typed database layer, tests and CI — wired together with the officially recommended integrations, so you can start on the part only you can build.',
      tryDemo: 'Try the demo',
      star: 'Star on GitHub',
    },
    features: {
      title: 'Everything a SaaS needs on day one',
      subtitle: 'Opinionated where it saves you time, boring where it matters.',
      items: {
        auth: {
          title: 'Better Auth',
          description:
            'Email and password plus GitHub and Google OAuth. Providers without credentials are hidden automatically.',
        },
        database: {
          title: 'Drizzle + SQLite / Turso',
          description:
            'A local SQLite file with zero setup, the same libSQL driver in production on Turso or a volume.',
        },
        dashboard: {
          title: 'Dashboard & settings',
          description:
            'Protected app shell, profile editing, password changes, connected accounts and account deletion.',
        },
        ui: {
          title: 'shadcn/ui + Tailwind v4',
          description:
            'Accessible, themeable components you own, with light and dark mode built in.',
        },
        i18n: {
          title: 'English and Simplified Chinese',
          description:
            'Typed translations with use-intl, picked from a cookie or the browser language, with a language switcher.',
        },
        tests: {
          title: 'Tested & typed',
          description:
            'TypeScript strict mode, Biome, Vitest integration tests and Playwright E2E, all in GitHub Actions.',
        },
        deploy: {
          title: 'Deploy anywhere',
          description:
            'Nitro builds a portable server for Railway, Vercel, Netlify or any Node host. Health check included.',
        },
      },
    },
    editions: {
      title: 'Start free. Upgrade when you go B2B.',
      subtitle:
        'The free kit is a complete single-tenant app. Pro adds the multi-tenant plumbing B2B customers expect, on top of this exact codebase. Pay once, keep the license forever, and get updates for as long as the kit is maintained. Read access to the private Pro repository is granted right after checkout.',
      checkoutNote:
        'Checkout is handled by Polar. The seller shown at checkout is “Deban”, the Polar account of Mvoties.',
      plans: {
        free: {
          name: 'Free',
          cadence: 'MIT licensed',
          description: 'Everything in this repo. Fork it, ship it, keep it.',
          cta: 'Clone on GitHub',
          features: {
            stack: 'TanStack Start + Better Auth + Drizzle',
            auth: 'Email/password, GitHub and Google sign-in',
            app: 'Dashboard, profile and account settings',
            ui: 'shadcn/ui + Tailwind CSS v4',
            i18n: 'English and Simplified Chinese',
            tests: 'Vitest, Playwright (basic E2E) and GitHub Actions CI',
            deploy: 'Deploy to Railway, Vercel, Netlify or any Node host',
          },
        },
        solo: {
          name: 'Pro Solo',
          cadence: 'One-time payment, perpetual license, 1 developer',
          description: 'The multi-tenant B2B features you would otherwise spend months building.',
          cta: 'Buy Pro Solo',
          features: {
            orgs: 'Organizations / workspaces with owner, admin and member roles',
            invitations: 'Member invitations by email',
            stripe:
              'Stripe Billing: per-seat and usage-based, idempotent webhooks, customer portal',
            polar: 'Optional Polar billing backend',
            audit: 'Audit log and super-admin console',
            email: 'React Email templates',
            databases: 'SQLite or Postgres (Neon); Docker and Cloudflare Workers build configs',
            e2e: 'Full Playwright E2E suite',
          },
        },
        team: {
          name: 'Pro Team',
          cadence: 'One-time payment, perpetual license, up to 10 developers',
          description: 'The same Pro codebase, licensed for your whole team.',
          cta: 'Buy Pro Team',
          features: {
            everything: 'Everything in Pro Solo',
            seats: 'Up to 10 developers on your team',
          },
        },
      },
    },
    faq: {
      title: 'FAQ',
      items: {
        license: {
          question: 'Is the free version really free for commercial use?',
          answer:
            'Yes. It is MIT licensed: use it for client work, commercial products or anything else. Attribution is appreciated but not required.',
        },
        database: {
          question: 'Which database does it use?',
          answer:
            'SQLite through the libSQL driver. Locally that is a file, so there is nothing to install. In production point DATABASE_URL at Turso or a persistent volume.',
        },
        oauth: {
          question: 'Do I need GitHub or Google OAuth apps to get started?',
          answer:
            'No. Email and password works out of the box. Add OAuth credentials to your .env when you are ready and the buttons appear automatically.',
        },
        pro: {
          question: 'What does Pro add?',
          answer:
            'Organizations with owner/admin/member roles, email invitations, Stripe per-seat and usage billing with idempotent webhooks and a customer portal (Polar as an optional backend), an audit log, a super-admin console, React Email templates, Postgres (Neon) next to SQLite, Docker and Cloudflare Workers build configs, and a full E2E suite.',
        },
        access: {
          question: 'How do I get the Pro code after buying?',
          answer:
            'Checkout runs on Polar (the seller shown is “Deban”, the Polar account of Mvoties). Right after payment Polar grants your GitHub account read access to the private Pro repository. It is a one-time payment with a perpetual license, and you get updates for as long as the kit is maintained.',
        },
      },
    },
    footer: {
      copyright: '© {year} Mvoties. {name} is MIT licensed.',
    },
  },
  auth: {
    signInTitle: 'Welcome back',
    signInDescription: 'Sign in to your account',
    noAccount: 'Don’t have an account?',
    signUpLink: 'Sign up',
    signUpTitle: 'Create your account',
    signUpDescription: 'Start building in under a minute',
    haveAccount: 'Already have an account?',
    signInLink: 'Sign in',
    name: 'Name',
    namePlaceholder: 'Ada Lovelace',
    email: 'Email',
    emailPlaceholder: 'you@company.com',
    password: 'Password',
    passwordHint: 'At least {min} characters.',
    signIn: 'Sign in',
    signingIn: 'Signing in…',
    createAccount: 'Create account',
    creatingAccount: 'Creating account…',
    signInFailed: 'Unable to sign in. Please try again.',
    signUpFailed: 'Unable to create your account. Please try again.',
    continueWith: 'Continue with {provider}',
    continueWithFailed: 'Could not continue with {provider}.',
    orContinueWithEmail: 'or continue with email',
    oauthErrors: {
      account_not_linked:
        'An account with this email already exists. Sign in with your email and password, then connect this provider under Settings → Connected accounts.',
      access_denied: 'Sign-in was cancelled.',
      fallback: 'Could not sign you in with that provider. Please try again.',
    },
  },
  /** Better Auth error codes shown to users. Unknown codes fall back to the server message. */
  apiErrors: {
    INVALID_EMAIL_OR_PASSWORD: 'Invalid email or password',
    INVALID_PASSWORD: 'Invalid password',
    USER_ALREADY_EXISTS: 'An account with this email already exists.',
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
      'An account with this email already exists. Use another email.',
    PASSWORD_TOO_SHORT: 'Password is too short.',
    PASSWORD_TOO_LONG: 'Password is too long.',
    SESSION_EXPIRED: 'Your session has expired. Sign in again and retry.',
    FAILED_TO_UNLINK_LAST_ACCOUNT: 'You cannot remove your last sign-in method.',
    PASSWORD_ALREADY_SET: 'This account already has a password.',
    PASSWORD_REQUIRED: 'Enter your password to delete your account.',
    REAUTH_REQUIRED: 'For your security, sign in again to continue.',
  },
  /** Form validation messages. Keys are returned by the schemas in `src/lib/validation.ts`. */
  validation: {
    emailInvalid: 'Enter a valid email address.',
    nameRequired: 'Enter your name.',
    nameTooLong: 'Name is too long.',
    passwordRequired: 'Enter your password.',
    passwordTooShort: 'Password must be at least {min} characters.',
    passwordTooLong: 'Password must be at most {max} characters.',
    currentPasswordRequired: 'Enter your current password.',
    passwordsDoNotMatch: 'Passwords do not match.',
    passwordUnchanged: 'New password must be different from the current one.',
  },
  account: {
    title: 'Settings',
    subtitle: 'Manage your profile, sign-in methods and security.',
    credential: 'Email & password',
    profile: {
      title: 'Profile',
      description: 'How you appear across the app.',
      avatarHint: 'Your avatar comes from your OAuth provider when available.',
      name: 'Name',
      email: 'Email',
      emailHint: 'Email changes are not supported in the free edition.',
      save: 'Save changes',
      saving: 'Saving…',
      saved: 'Profile updated.',
      failed: 'Could not update your profile.',
    },
    reauth: {
      message: 'For your security, sign in again to continue.',
      button: 'Sign in again',
    },
    password: {
      title: 'Password',
      changeDescription: 'Changing your password signs out every other device.',
      current: 'Current password',
      new: 'New password',
      confirm: 'Confirm new password',
      update: 'Update password',
      updating: 'Updating…',
      changed: 'Password changed. Other sessions were signed out.',
      changeFailed: 'Could not change your password.',
      setDescription:
        'You sign in with an OAuth provider. Set a password to also sign in as {email}.',
      set: 'Set password',
      setting: 'Saving…',
      setDone: 'Password set. You can now also sign in with your email and password.',
      setFailed: 'Could not set your password.',
    },
    connected: {
      title: 'Connected accounts',
      description: 'Sign in faster with an account you already have.',
      connected: 'Connected',
      connect: 'Connect',
      disconnect: 'Disconnect',
      addAnotherFirst: 'Add another sign-in method first',
      connectFailed: 'Could not connect {provider}.',
      disconnectFailed: 'Could not disconnect {provider}.',
      disconnected: '{provider} disconnected.',
    },
    sessions: {
      title: 'Sessions',
      onlyThisDevice: 'You are only signed in on this device.',
      otherDevices:
        'You are signed in on {count, plural, one {# other device} other {# other devices}}.',
      revoke: 'Sign out other sessions',
      revoked: 'Signed out of all other sessions.',
      revokeFailed: 'Could not sign out other sessions.',
    },
    delete: {
      title: 'Delete account',
      description:
        'Permanently delete your account and all associated data. This cannot be undone.',
      button: 'Delete account',
      dialogTitle: 'Delete your account?',
      dialogDescription:
        'All of your data will be removed immediately. This action cannot be undone.',
      password: 'Password',
      confirmLabel: 'Type <phrase></phrase> to confirm',
      confirmHint: 'This permanently removes your account.',
      deleting: 'Deleting…',
      deleted: 'Your account has been deleted.',
      failed: 'Could not delete your account. Sign out and back in, then try again.',
    },
  },
  overview: {
    welcome: 'Welcome back, {name}',
    subtitle: 'Here is what is happening with your account.',
    memberSince: 'Member since',
    activeSessions: 'Active sessions',
    signInMethods: 'Sign-in methods',
    gettingStarted: 'Getting started',
    gettingStartedDescription: 'A few steps to make this starter your own.',
    steps: {
      account: 'Create your account',
      secondMethod: 'Connect a second sign-in method',
      table: 'Add your first table in src/db/schema.ts',
      deploy: 'Deploy to production (see docs/deployment.md)',
    },
    methodsDescription: 'How you can access this account.',
    manage: 'Manage in settings',
    proTitle: 'Building for teams?',
    proDescription:
      'The Pro edition adds organizations, RBAC, invitations, Stripe per-seat and usage billing, an audit log and an admin console on top of this exact codebase.',
    proLink: 'See Pro editions',
  },
}

export type Messages = typeof en

export default en
