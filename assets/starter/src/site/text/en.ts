/* Wording of the interface, English. Same keys in every language (TypeScript checks it). */
type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
const en = {
  nav: {
    products: "Products",
    solutions: "Solutions",
    sectors: "Sectors",
    services: "Services",
    projects: "Projects",
    about: "About",
    news: "News",
    contact: "Contact",
    quote: "Request a quote",
    menu: "Menu",
    close: "Close",
    search: "Search",
    language: "Language",
    skip: "Skip to content",
    company: "Company",
    downloads: "Downloads",
    follow: "Follow us",
    all: "Full catalogue"
  },
  whatsapp: "Message on WhatsApp",
  call: "Call",
  footer: {
    rights: "All rights reserved.",
    legal: "Legal notice",
    privacy: "Privacy",
    cookies: "Cookies"
  },
  ui: {
    home: "Home",
    company: "Company",
    documents: "Documents",
    allProducts: "View products",
    details: "Product details",
    top: "Back to top",
    prev: "Previous image",
    next: "Next image",
    slide: "Image",
    news: "News and articles",
    read: "Read more",
    projects: {
      one: "published project",
      other: "published projects"
    } as Plural,
    cities: {
      one: "in one city",
      other: "in {n} cities"
    } as Plural,
    crumbs: "Breadcrumb",
    catalogue: "Catalogue",
    actions: "Request this model",
    film: {
      pause: "Pause the videos",
      play: "Play the videos",
      paused: "Videos paused"
    },
    slider: {
      pause: "Pause the slideshow",
      play: "Resume the slideshow",
      paused: "Slideshow paused"
    },
    learnMore: "Learn more",
    viewProject: "View project",
    contactUs: "Contact us",
    project: "Project",
    figures: "In figures",
    homeProducts: "What we offer",
    homeProductsLead: "Start from a range, or tell us about your project.",
    homeProjects: "Our projects"
  },
  pages: {
    common: {
      quote: "Request a quote",
      quoteModel: "Request a quote for this model",
      whatsapp: "WhatsApp",
      call: "Call",
      sampleNotice: "Indicative data, to be confirmed",
      placeholder: "To be completed",
      seeAll: "See all",
      readMore: "Read",
      phone: "Phone",
      email: "Email",
      address: "Address",
      hours: "Opening hours",
      relatedProjects: "Related projects",
      relatedProducts: "Suitable products",
      closeTitle: "What does your project need?",
      closeLead: "Describe it in a few lines: a specialist reads your request and answers with a first recommendation.",
      whatsappHello: "Hello, I would like some information.",
      home: "Home"
    },
    products: {
      metaTitle: "Catalogue",
      title: "Our products",
      lead: "Filter the catalogue by what matters to you and compare up to three models.",
      filters: "Filters",
      showFilters: "Show filters",
      family: "Range",
      results: "{n} models",
      result1: "1 model",
      empty: "No model matches these filters",
      emptyLead: "Remove a filter or describe your need: we also work to order.",
      reset: "Clear filters",
      compare: "Compare",
      comparing: "In comparison",
      compareGo: "Compare {n} models",
      compareHint: "Pick 2 or 3 models",
      compareMax: "Three models at most",
      clear: "Clear",
      remove: "Remove {name}",
      lineup: "Ranges",
      all: "All"
    },
    product: {
      specs: "Specifications",
      datasheet: "Download the PDF datasheet",
      noDatasheet: "PDF datasheet on request",
      similar: "Similar models",
      whatsappMsg: "Hello, I would like a quote for the {model} model.",
      prev: "Previous photo",
      next: "Next photo",
      photo: "Photo {i} of {n}",
      figureLead: "Key figures"
    },
    compare: {
      metaTitle: "Compare models",
      title: "Compare models",
      lead: "The differences between the models are highlighted row by row.",
      empty: "Pick two or three models in the catalogue to compare them",
      back: "Back to the catalogue",
      model: "Model"
    },
    solutions: {
      metaTitle: "Our solutions",
      title: "Our solutions",
      lead: "When a standard answer is not enough, we study the complete project with you.",
      whenTitle: "When to choose this solution",
      includesTitle: "What is included",
      others: "Other solutions"
    },
    sectors: {
      metaTitle: "Business sectors",
      title: "Business sectors",
      lead: "Find what matters in your line of work, and what we suggest for it.",
      matters: "What to look for",
      noProjects: "No project published for this sector yet."
    },
    services: {
      metaTitle: "Our services",
      title: "Our services",
      lead: "What we do before, during and after your project.",
      process: "The steps",
      zones: "Cities and regions served",
      zonesLead: "Lead times depend on the distance and are confirmed in the quote.",
      formTitle: "Make a request",
      formLead: "We call you back to clarify the need."
    },
    projects: {
      metaTitle: "Our projects",
      title: "Our projects",
      lead: "What was needed, what we did and the photos.",
      client: "Client",
      confidential: "Confidential client",
      sector: "Sector",
      city: "City",
      need: "The need",
      solution: "The solution",
      installed: "Size",
      date: "Date",
      photos: "Photos",
      others: "Other projects",
      empty: "Projects are coming soon."
    },
    about: {
      metaTitle: "About us",
      title: "About us",
      lead: "Who we are, what we do and how we work.",
      story: "Our story",
      values: "Our values",
      certs: "Certifications",
      certsLead: "Certificates are published here once the documents are provided.",
      team: "The team",
      teamLead: "Team photos and introductions coming soon.",
      partners: "Our partner"
    },
    news: {
      metaTitle: "Advice and news",
      title: "Advice and news",
      lead: "Practical guides and news from the company.",
      all: "All",
      categories: {
        advice: "Advice",
        guides: "Guides",
        news: "News"
      },
      empty: "No article in this category yet.",
      back: "All articles",
      published: "Published on {date}",
      next: "Read next"
    },
    quote: {
      metaTitle: "Request a quote",
      title: "Request a quote",
      lead: "Three steps: your need, your project, your details.",
      aside: "After your request",
      asideSteps: [
        "A specialist reads your request",
        "They call you to clarify the project",
        "You receive a detailed quote"
      ]
    },
    contact: {
      metaTitle: "Contact",
      title: "Contact",
      lead: "Call us or send a message. For a price, use the quote form.",
      routes: "Choose the right form",
      routeQuote: "A quote",
      routeQuoteLead: "Detailed form, read by a specialist.",
      routeOther: "Another question",
      routeOtherLead: "Write to us below.",
      map: "Map of our location",
      formTitle: "Send a message",
      routeSupport: "Help with something we delivered",
      routeSupportLead: "Support request, a specialist calls you back."
    },
    downloads: {
      metaTitle: "Downloads",
      title: "Datasheets and documents",
      lead: "Datasheets and company documents, as PDF files.",
      catalogue: "General catalogue",
      datasheets: "Datasheets by model",
      company: "Brochures and certificates",
      soon: "Coming soon",
      onRequest: "On request"
    },
    search: {
      metaTitle: "Search",
      title: "Search",
      placeholder: "Product, service, city…",
      recent: "Recent searches",
      clearRecent: "Clear",
      none: "No result for “{q}”",
      noneLead: "Try a shorter word, a product name or a service.",
      types: {
        product: "Products",
        project: "Projects",
        post: "Articles",
        page: "Pages",
        service: "Services",
        sector: "Sectors"
      },
      error: "Search is not responding. Try again in a moment.",
      open: "Search the site",
      shortcut: "Ctrl K",
      loading: "Searching…",
      hint: "Enter to open, arrows to move"
    },
    city: {
      title: "Our services in {city}",
      needs: "Common needs in {city}",
      delivery: "Delivery and installation",
      servicesTitle: "Services in {city}",
      products: "Example models",
      allProducts: "See all products",
      allServices: "See all services",
      faq: "Frequently asked questions",
      others: "Other cities"
    },
    legal: {
      updated: "Last updated: {date}",
      summary: "In short",
      contents: "Contents"
    },
    consent: {
      title: "Cookies",
      text: "We measure visits and requests to improve the site, only if you agree.",
      accept: "Accept",
      refuse: "Refuse",
      customise: "Customise",
      save: "Save",
      necessary: "Necessary",
      necessaryLead: "Language and this choice. Always on.",
      analytics: "Audience measurement",
      analyticsLead: "Page views and clicks on call, WhatsApp and forms. The data stays with us.",
      more: "Learn more"
    },
    notFound: {
      title: "Page not found",
      lead: "The link may be old. Search, or start from one of these pages.",
      ranges: "Go to"
    }
  },
  forms: {
    name: "Full name",
    company: "Company",
    email: "Email",
    phone: "Phone",
    city: "Project city",
    sector: "Sector",
    sectorSearch: "Search a sector",
    sectorNone: "No sector found",
    usage: "Type of project",
    deadline: "Timeframe",
    deadlines: {
      asap: "Urgent",
      month: "Within a month",
      quarter: "Within three months",
      later: "Later"
    },
    model: "Model",
    message: "Message",
    messageHint: "Site, constraints, dates…",
    attachment: "Attachment",
    attachmentHint: "Plan, photo or specification. PDF, image or Word, 10 MB max.",
    attachmentDrop: "Drop a file here or click",
    attachmentRemove: "Remove the file",
    preferredTime: "Preferred time",
    times: {
      morning: "Morning",
      afternoon: "Afternoon",
      any: "Any time"
    },
    optional: "optional",
    next: "Continue",
    back: "Back",
    step: "Step {i} of {n}",
    steps: [
      "Your need",
      "Your site",
      "Your details"
    ],
    calc: {
      title: "Estimate the size",
      lead: "Add what you have. A first estimate, checked by a specialist.",
      add: "Add",
      remove: "Remove",
      qty: "Qty",
      total: "Suggested size",
      use: "Use {n}"
    },
    submit: {
      quote: "Send the quote request",
      callback: "Call me back",
      contact: "Send the message",
      newsletter: "Subscribe",
      support: "Send the request"
    },
    sending: "Sending…",
    errors: {
      required: "This field is needed",
      email: "Check the address: an @ or a domain is missing",
      phone: "Enter a number with at least 9 digits",
      file: "File too large: 10 MB maximum",
      fileType: "Accepted: PDF, image or Word",
      network: "Cannot reach the server. Your input is kept.",
      rate: "Too many requests in a short time. Try again in a minute.",
      server: "The server could not save the request. Your input is kept.",
      retry: "Try again",
      fix: "Fix the highlighted fields",
      figure: "Enter a number, for example 100"
    },
    success: {
      quoteTitle: "Request received",
      quoteLead: "A specialist reads your request and calls you back.",
      callbackTitle: "Noted, we'll call you back",
      callbackLead: "An advisor calls you at the chosen time.",
      contactTitle: "Message sent",
      contactLead: "We reply as soon as possible.",
      newsletterTitle: "Subscription confirmed",
      newsletterLead: "One email a month at most.",
      recap: "Summary",
      ref: "Reference",
      next: "What happens now",
      whatsapp: "Message us on WhatsApp meanwhile",
      again: "New request",
      supportTitle: "Request saved",
      supportLead: "A specialist calls you back."
    },
    callbackTitle: "We call you back",
    callbackLead: "Leave a number, an advisor will call you.",
    newsletterLabel: "Your email",
    newsletterTitle: "Get our advice by email",
    newsletterLead: "Advice and news, once a month at most.",
    privacy: "Your data is only used to handle your request.",
    figureUnknown: "I don't know, estimate"
  }
};
export type Dict = typeof en;
export default en;
