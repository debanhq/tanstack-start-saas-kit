import type { Messages } from './en'

/** Simplified Chinese. Typed as `Messages`, so every English key must exist here. */
const zh: Messages = {
  meta: {
    tagline: '面向 B2B SaaS 的 TanStack Start 入门套件',
    description:
      '可直接用于生产的 TanStack Start 入门套件，集成 Better Auth、Drizzle ORM 和 shadcn/ui。无需从头搭建认证、设置和部署，就能上线你的 B2B SaaS。',
    signIn: '登录',
    signUp: '创建账号',
    dashboard: '控制台',
    settings: '设置',
  },
  ui: {
    language: '语言',
    toggleTheme: '切换主题',
    themeLight: '浅色',
    themeDark: '深色',
    themeSystem: '跟随系统',
    dashboard: '控制台',
    settings: '设置',
    openUserMenu: '打开用户菜单',
    signOut: '退出登录',
    signOutFailed: '无法退出登录。',
    cancel: '取消',
  },
  system: {
    notFoundTitle: '页面不存在',
    notFoundDescription: '你要找的页面不存在或已被移动。',
    backHome: '返回首页',
    errorTitle: '出错了',
    errorDescription: '发生了意外错误，请重试。',
    tryAgain: '重试',
    home: '首页',
    goBack: '返回',
  },
  marketing: {
    nav: {
      features: '功能',
      editions: '版本',
      faq: '常见问题',
      signIn: '登录',
      getStarted: '开始使用',
      dashboard: '控制台',
    },
    hero: {
      badge: '开源 · MIT 许可',
      title: '用 TanStack Start 上线你的 B2B SaaS',
      subtitle:
        '认证、控制台、账号设置、类型安全的数据库层、测试和 CI，全部按官方推荐的集成方式接好，你可以直接开始做只有你能做的那部分。',
      tryDemo: '试用演示',
      star: '在 GitHub 上加星',
    },
    features: {
      title: 'SaaS 第一天需要的都在这里',
      subtitle: '该省时间的地方有主见，该稳妥的地方不折腾。',
      items: {
        auth: {
          title: 'Better Auth',
          description:
            '邮箱密码登录，以及 GitHub 和 Google OAuth。未配置凭据的登录方式会自动隐藏。',
        },
        database: {
          title: 'Drizzle + SQLite / Turso',
          description:
            '本地是一个 SQLite 文件，无需任何配置；生产环境用同一个 libSQL 驱动连接 Turso 或持久卷。',
        },
        dashboard: {
          title: '控制台与设置',
          description: '受保护的应用框架、资料编辑、修改密码、关联账号和删除账号。',
        },
        ui: {
          title: 'shadcn/ui + Tailwind v4',
          description: '无障碍、可定制主题、代码归你所有的组件，内置浅色和深色模式。',
        },
        i18n: {
          title: '英文与简体中文',
          description:
            '基于 use-intl 的类型化翻译，根据 Cookie 或浏览器语言自动选择，并提供语言切换器。',
        },
        tests: {
          title: '有测试，有类型',
          description:
            'TypeScript 严格模式、Biome、Vitest 集成测试和 Playwright E2E，全部在 GitHub Actions 中运行。',
        },
        deploy: {
          title: '随处部署',
          description:
            'Nitro 构建出可移植的服务器，可部署到 Railway、Vercel、Netlify 或任意 Node 主机，自带健康检查。',
        },
      },
    },
    editions: {
      title: '免费起步，做 B2B 时再升级。',
      subtitle:
        '免费版是一个完整的单租户应用。Pro 在同一套代码之上补齐 B2B 客户需要的多租户能力。一次付款，永久许可，在持续维护期间获得更新。付款后立即获得私有 Pro 仓库的读取权限。',
      checkoutNote: '结账由 Polar 处理。结账页显示的卖家名是 “Deban”，即 Mvoties 的 Polar 账户。',
      plans: {
        free: {
          name: '免费版',
          cadence: 'MIT 许可',
          description: '仓库里的全部内容。随意 fork、上线、长期使用。',
          cta: '在 GitHub 上克隆',
          features: {
            stack: 'TanStack Start + Better Auth + Drizzle',
            auth: '邮箱密码、GitHub 和 Google 登录',
            app: '控制台、个人资料和账号设置',
            ui: 'shadcn/ui + Tailwind CSS v4',
            i18n: '英文与简体中文',
            tests: 'Vitest、Playwright（基础 E2E）和 GitHub Actions CI',
            deploy: '部署到 Railway、Vercel、Netlify 或任意 Node 主机',
          },
        },
        solo: {
          name: 'Pro 个人版',
          cadence: '一次性付款，永久许可，1 名开发者',
          description: '原本要花几个月才能做完的多租户 B2B 功能。',
          cta: '购买 Pro 个人版',
          features: {
            orgs: '组织 / 工作区，含 owner、admin、member 角色',
            invitations: '通过邮件邀请成员',
            stripe: 'Stripe Billing：按席位和用量计费，幂等 webhook，客户门户',
            polar: '可选的 Polar 计费后端',
            audit: '审计日志和超级管理员后台',
            email: 'React Email 邮件模板',
            databases: 'SQLite 或 Postgres（Neon）；Docker 与 Cloudflare Workers 构建配置',
            e2e: '完整的 Playwright E2E 测试套件',
          },
        },
        team: {
          name: 'Pro 团队版',
          cadence: '一次性付款，永久许可，最多 10 名开发者',
          description: '同一套 Pro 代码，授权给你的整个团队。',
          cta: '购买 Pro 团队版',
          features: {
            everything: '包含 Pro 个人版的全部内容',
            seats: '团队最多 10 名开发者',
          },
        },
      },
    },
    faq: {
      title: '常见问题',
      items: {
        license: {
          question: '免费版真的可以商用吗？',
          answer:
            '可以。它采用 MIT 许可：可用于外包项目、商业产品或任何用途。欢迎注明出处，但不强制。',
        },
        database: {
          question: '用的是什么数据库？',
          answer:
            '通过 libSQL 驱动使用 SQLite。本地就是一个文件，无需安装任何东西。生产环境把 DATABASE_URL 指向 Turso 或持久卷即可。',
        },
        oauth: {
          question: '开始使用前需要创建 GitHub 或 Google OAuth 应用吗？',
          answer:
            '不需要。邮箱密码登录开箱即用。准备好后把 OAuth 凭据写进 .env，对应按钮会自动出现。',
        },
        pro: {
          question: 'Pro 增加了什么？',
          answer:
            '带 owner/admin/member 角色的组织、邮件邀请、Stripe 按席位和用量计费（幂等 webhook 与客户门户，Polar 可作为可选后端）、审计日志、超级管理员后台、React Email 邮件模板、在 SQLite 之外支持 Postgres（Neon）、Docker 与 Cloudflare Workers 构建配置，以及完整的 E2E 测试套件。',
        },
        access: {
          question: '购买后如何获取 Pro 代码？',
          answer:
            '结账在 Polar 上完成（显示的卖家名是 “Deban”，即 Mvoties 的 Polar 账户）。付款后 Polar 会立即为你的 GitHub 账号开通私有 Pro 仓库的读取权限。一次性付款、永久许可，在持续维护期间可获得更新。',
        },
      },
    },
    footer: {
      copyright: '© {year} Mvoties。{name} 采用 MIT 许可。',
    },
  },
  auth: {
    signInTitle: '欢迎回来',
    signInDescription: '登录你的账号',
    noAccount: '还没有账号？',
    signUpLink: '注册',
    signUpTitle: '创建你的账号',
    signUpDescription: '一分钟内开始构建',
    haveAccount: '已有账号？',
    signInLink: '登录',
    name: '姓名',
    namePlaceholder: '张三',
    email: '邮箱',
    emailPlaceholder: 'you@company.com',
    password: '密码',
    passwordHint: '至少 {min} 个字符。',
    signIn: '登录',
    signingIn: '正在登录…',
    createAccount: '创建账号',
    creatingAccount: '正在创建账号…',
    signInFailed: '无法登录，请重试。',
    signUpFailed: '无法创建账号，请重试。',
    continueWith: '使用 {provider} 继续',
    continueWithFailed: '无法使用 {provider} 继续。',
    orContinueWithEmail: '或使用邮箱继续',
    oauthErrors: {
      account_not_linked:
        '该邮箱已有账号。请先用邮箱和密码登录，然后在“设置 → 关联账号”中连接此登录方式。',
      access_denied: '已取消登录。',
      fallback: '无法通过该登录方式登录，请重试。',
    },
  },
  apiErrors: {
    INVALID_EMAIL_OR_PASSWORD: '邮箱或密码错误',
    INVALID_PASSWORD: '密码错误',
    USER_ALREADY_EXISTS: '该邮箱已有账号。',
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: '该邮箱已有账号，请使用其他邮箱。',
    PASSWORD_TOO_SHORT: '密码太短。',
    PASSWORD_TOO_LONG: '密码太长。',
    SESSION_EXPIRED: '会话已过期，请重新登录后再试。',
    FAILED_TO_UNLINK_LAST_ACCOUNT: '不能移除最后一种登录方式。',
    PASSWORD_ALREADY_SET: '该账号已经设置过密码。',
    PASSWORD_REQUIRED: '删除账号需要输入密码。',
    REAUTH_REQUIRED: '为了账号安全，请重新登录后再继续。',
  },
  validation: {
    emailInvalid: '请输入有效的邮箱地址。',
    nameRequired: '请输入姓名。',
    nameTooLong: '姓名太长。',
    passwordRequired: '请输入密码。',
    passwordTooShort: '密码至少需要 {min} 个字符。',
    passwordTooLong: '密码最多 {max} 个字符。',
    currentPasswordRequired: '请输入当前密码。',
    passwordsDoNotMatch: '两次输入的密码不一致。',
    passwordUnchanged: '新密码不能与当前密码相同。',
  },
  account: {
    title: '设置',
    subtitle: '管理你的个人资料、登录方式和安全设置。',
    credential: '邮箱和密码',
    profile: {
      title: '个人资料',
      description: '你在应用中显示的信息。',
      avatarHint: '如果 OAuth 登录方式提供头像，会自动使用。',
      name: '姓名',
      email: '邮箱',
      emailHint: '免费版不支持修改邮箱。',
      save: '保存修改',
      saving: '正在保存…',
      saved: '个人资料已更新。',
      failed: '无法更新个人资料。',
    },
    reauth: {
      message: '为了账号安全，请重新登录后再继续。',
      button: '重新登录',
    },
    password: {
      title: '密码',
      changeDescription: '修改密码后，其他设备都会退出登录。',
      current: '当前密码',
      new: '新密码',
      confirm: '确认新密码',
      update: '更新密码',
      updating: '正在更新…',
      changed: '密码已修改，其他会话已退出登录。',
      changeFailed: '无法修改密码。',
      setDescription: '你目前通过 OAuth 登录。设置密码后，也可以用 {email} 登录。',
      set: '设置密码',
      setting: '正在保存…',
      setDone: '密码已设置。现在也可以用邮箱和密码登录了。',
      setFailed: '无法设置密码。',
    },
    connected: {
      title: '关联账号',
      description: '用已有账号更快地登录。',
      connected: '已关联',
      connect: '关联',
      disconnect: '取消关联',
      addAnotherFirst: '请先添加另一种登录方式',
      connectFailed: '无法关联 {provider}。',
      disconnectFailed: '无法取消关联 {provider}。',
      disconnected: '已取消关联 {provider}。',
    },
    sessions: {
      title: '会话',
      onlyThisDevice: '你只在这台设备上登录。',
      otherDevices: '你还在另外 {count} 台设备上登录。',
      revoke: '退出其他会话',
      revoked: '已退出所有其他会话。',
      revokeFailed: '无法退出其他会话。',
    },
    delete: {
      title: '删除账号',
      description: '永久删除你的账号及所有相关数据，此操作无法撤销。',
      button: '删除账号',
      dialogTitle: '确定删除账号吗？',
      dialogDescription: '你的所有数据会被立即删除，此操作无法撤销。',
      password: '密码',
      confirmLabel: '输入 <phrase></phrase> 以确认',
      confirmHint: '这会永久删除你的账号。',
      deleting: '正在删除…',
      deleted: '你的账号已删除。',
      failed: '无法删除账号。请退出后重新登录，再试一次。',
    },
  },
  overview: {
    welcome: '欢迎回来，{name}',
    subtitle: '这里是你账号的最新情况。',
    memberSince: '注册时间',
    activeSessions: '活跃会话',
    signInMethods: '登录方式',
    gettingStarted: '快速上手',
    gettingStartedDescription: '几步把这个入门套件变成你自己的项目。',
    steps: {
      account: '创建账号',
      secondMethod: '关联第二种登录方式',
      table: '在 src/db/schema.ts 中添加第一张表',
      deploy: '部署到生产环境（见 docs/deployment.md）',
    },
    methodsDescription: '你可以用这些方式登录此账号。',
    manage: '在设置中管理',
    proTitle: '要为团队构建？',
    proDescription:
      'Pro 版在同一套代码之上增加了组织、RBAC、成员邀请、Stripe 按席位和用量计费、审计日志和管理后台。',
    proLink: '查看 Pro 版本',
  },
}

export default zh
