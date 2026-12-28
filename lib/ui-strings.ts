// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.

/** Every string the site's code uses, in the primary language. */
const primary = {
  toolLabel: "Word lookup",
  wordLabel: "A word",
  wordPlaceholder: "nyelip",
  toolStart: "Look up",
  tryLabel: "Try",
  exampleCredit: "Example words from the site's index",
  exampleResult: "Example result for",
  toolWorking: "Looking up",
  toolErrorEmpty: "Type a word to look up.",
  toolErrorTooLong: "That is too long for a word. Type one word.",
  resultLabel: "Entry",
  englishPrefix: "English:",
  sourcePrefix: "From",
  readEntry: "Read the full entry",
  missTitle: "No entry yet for “{word}”.",
  didYouMean: "Did you mean",
  or: "or",
  searchKbbi: "Search the KBBI for {word}",
  menuLabel: "Menu",
  skipLink: "Skip to content",
  contactName: "Name",
  contactEmail: "Email",
  contactMessage: "Message",
  contactSend: "Send message",
  contactSending: "Sending",
  contactSent: "Thank you. Your message was saved.",
  contactFailed: "Your message was not saved. Check the three fields and try again.",
  contactRequired: "Please fill in your name, email and message.",
  backToTool: "Look up a word",
  skipToContent: "Skip to content",
  footerPagesLabel: "The site",
  navContact: "Contact",
  navPrivacy: "Privacy Policy",
  navTerms: "Terms of Use",
  navCookies: "Cookie Policy",
  footerCredit: "Made with",
  footerCreditLink: "ShipSite",
  contactTitle: "Send a message",
  contactAsideTitle: "What reaches us",
  contactAsideBody: "A wrong meaning, a missing word or a broken example: every message is read before the entry index changes. Write the word as you saw it and, if you can, where you saw it.",
  contactBackTitle: "Back to the lookup",
  closingLine: "The box above is still set to this word — type the next one over it and press Look up.",
  closingLineGuide: "The lookup lives on the home page — open it there and look up your next word.",
  aboutEntries: "Where the definitions come from",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill a {placeholder} in a ui string. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, key: string) => (key in values ? String(values[key]) : m));
}
