export type ToolKind = "email" | "dns" | "redirect" | "ssl" | "seo" | "handover" | "app-launch" | "preview";
export type ToolGroup = "Email & domains" | "Website checks" | "Planning & launch";
export type ToolDefinition = {
  kind: ToolKind;
  slug: string;
  title: string;
  searchTitle: string;
  description: string;
  intro: string;
  group: ToolGroup;
  how: string;
  limits: string;
  questions: readonly { question: string; answer: string }[];
  notes: readonly { slug: string; label: string }[];
  service: string;
  help: string;
};
export const toolPath = (tool: ToolDefinition) => "/tools/" + tool.slug;
export const tools: readonly ToolDefinition[] = [
  {
    kind: "email", slug: "business-email-checker", title: "Business email checker",
    searchTitle: "Free Business Email Checker (MX, SPF, DKIM & DMARC)",
    description: "Check public MX, SPF, DMARC and DKIM records when business emails bounce or website enquiries stop arriving.",
    intro: "Find out which public email records are published for your domain.",
    group: "Email & domains",
    how: "Enter the email domain. The checker looks up MX, SPF and DMARC. Add a DKIM selector from your provider if you need to inspect a signing key.",
    limits: "Public DNS records cannot confirm message delivery, full SPF validity, DKIM signature verification or inherited DMARC policy.",
    questions: [
      {question:"Why are my business emails not arriving?",answer:"A missing mail record, incorrect sender authentication or a problem with the sending or receiving service can contribute. Follow an affected message from sender to inbox before changing settings."},
      {question:"Can I check DKIM without a selector?",answer:"Not reliably. Use the selector and signing domain supplied by your email provider or shown in a real message header."},
    ],
    notes:[{slug:"gmail-rejecting-business-email-550-5-7-26",label:"Gmail rejecting business emails"},{slug:"wordpress-form-sent-but-no-email",label:"WordPress form emails not arriving"},{slug:"moving-website-keep-email-working",label:"Keep email working during a website move"}],
    service:"website-repair-toronto",help:"Business emails or website form notifications are not arriving.",
  },
  {
    kind:"dns",slug:"dns-checker",title:"DNS checker",searchTitle:"Free DNS Record Checker (A, AAAA, CNAME, MX, NS & TXT)",
    description:"Look up public DNS records for your website or domain, including A, AAAA, CNAME, MX, NS and TXT. Check domain configuration before a website move.",
    intro:"See where your domain points and which records are published.",
    group:"Email & domains",
    how:"Enter the exact domain or subdomain. Review the published IPv4 and IPv6 addresses, aliases, mail routing, nameservers and text records.",
    limits:"This is one public resolver's snapshot. A missing record may be intentional. DNS answers can be cached and may vary by resolver or network.",
    questions:[
      {question:"Why does my website say DNS_PROBE_FINISHED_NXDOMAIN?",answer:"The requested hostname may not exist in public DNS. Check the spelling, domain registration, nameservers and records for the exact address, including www."},
      {question:"How long does a DNS change take?",answer:"Cached answers can remain until their time-to-live expires. Registry changes and different resolvers can also affect when a new record is visible. Compare the current answer with your intended record."},
    ],
    notes:[{slug:"website-dns-site-cant-be-reached",label:"This site cannot be reached"},{slug:"lovable-custom-domain-not-working",label:"Lovable custom domain not working"},{slug:"moving-website-keep-email-working",label:"Moving a website without breaking email"}],
    service:"website-repair-toronto",help:"My domain or website stopped working after a DNS change.",
  },
  {
    kind:"redirect",slug:"redirect-checker",title:"Website redirect checker",searchTitle:"Free Website Redirect Checker & Redirect Loop Test",
    description:"Trace HTTP 301, 302, 303, 307 and 308 redirects, inspect the final response and find redirect loops after a website or domain change.",
    intro:"Follow a website address to see where its redirects lead.",
    group:"Website checks",
    how:"Enter a public website or page URL. The checker follows standard HTTP redirects and lists each response code, including the final response or a detected loop.",
    limits:"Checks are limited to six responses over public IPv4 HTTP(S). JavaScript and meta refresh redirects, cookies, logged-in pages and private networks are not checked.",
    questions:[
      {question:"Why does my website say too many redirects?",answer:"A redirect rule may send a request back to an address already visited. Common causes are competing HTTPS, www, hosting, proxy or application rules. Review the chain before changing rules."},
      {question:"What is the difference between a 301 and 302 redirect?",answer:"A 301 indicates a permanent move, while a 302 indicates a temporary redirect. Choose the code that reflects the intended move; verify the destination and avoid unnecessary chains."},
    ],
    notes:[{slug:"website-too-many-redirects",label:"Fix a too many redirects error"},{slug:"website-redesign-google-traffic-drop",label:"Search traffic after a website redesign"},{slug:"website-connection-not-private",label:"Website connection warnings"}],
    service:"website-repair-toronto",help:"My website is redirecting incorrectly or showing a redirect loop.",
  },
  {
    kind:"ssl",slug:"ssl-certificate-checker",title:"SSL certificate checker",searchTitle:"Free SSL Certificate Checker (HTTPS, Expiry & Hostname)",
    description:"Inspect a public website's TLS certificate, expiration date, hostname match and certificate trust. Investigate a connection is not private warning.",
    intro:"Check the certificate your HTTPS website presents to visitors.",
    group:"Website checks",
    how:"Enter the domain. The checker connects to port 443 and inspects the presented certificate, its validity dates, hostname and trust from the diagnostic server.",
    limits:"This is a single public IPv4 TLS connection, not a full security audit. Other devices, CDN locations, origin servers or IPv6 addresses may present a different certificate.",
    questions:[
      {question:"What causes a your connection is not private error?",answer:"An expired certificate, a hostname mismatch, an untrusted chain or a local network or device problem can trigger a warning. Do not ask visitors to bypass the warning."},
      {question:"When should I renew an SSL certificate?",answer:"Renew before expiry and verify the certificate actually served after renewal. Many hosts renew automatically, but their automation and domain validation can fail."},
    ],
    notes:[{slug:"website-connection-not-private",label:"Your connection is not private"},{slug:"lovable-custom-domain-not-working",label:"Lovable domain and SSL issues"},{slug:"cloudflare-error-522-website-down",label:"Cloudflare website connection errors"}],
    service:"website-repair-toronto",help:"My website is showing an SSL certificate or HTTPS warning.",
  },
  {
    kind:"seo",slug:"website-seo-checker",title:"Website SEO checker",searchTitle:"Free Website SEO Checker (Title, Meta Tags & Indexing Signals)",
    description:"Check a public page's HTTP response, HTML title, meta description, canonical, robots directives, H1 and mobile viewport. Review basic on-page SEO and indexing signals.",
    intro:"Find basic search visibility issues on an existing website page.",
    group:"Website checks",
    how:"Enter one public page URL. Review the redirect destination, the HTML title and description, canonical hint, robots directives, headings and viewport.",
    limits:"A bounded static HTML snapshot, not a rendered page, crawl, ranking report, accessibility audit or Google index inspection. A missing tag in the sample is not proof that it is absent after rendering.",
    questions:[
      {question:"Why is my website not showing in Google?",answer:"The page may not have been discovered or indexed, or it may be blocked or considered a duplicate. Check its HTTP response, indexability signals, internal links and URL Inspection in Google Search Console."},
      {question:"Does a good SEO check guarantee Google rankings?",answer:"No. Technical checks help find potential obstacles. Rankings also depend on helpful content, search intent, competition and other signals. A canonical link is a hint, not a guarantee."},
    ],
    notes:[{slug:"google-crawled-page-not-indexed",label:"Google crawled a page but did not index it"},{slug:"website-redesign-google-traffic-drop",label:"Traffic dropped after a redesign"},{slug:"seo-and-aeo-start-with-clear-answers",label:"SEO and AEO start with clear answers"}],
    service:"website-repair-toronto",help:"An important page on my website is not appearing in Google.",
  },
  {
    kind:"handover",slug:"website-handover-checklist",title:"Website handover checklist",searchTitle:"Free Website Handover Checklist for Changing Web Developers",
    description:"An interactive website handover checklist covering domain ownership, hosting, WordPress admin access, source code, backups, email, analytics and launch verification.",
    intro:"Take control of your website before changing developers or agencies.",
    group:"Planning & launch",
    how:"Mark each item after you have verified it. Copy the outstanding tasks and share them with your developer or hosting provider.",
    limits:"This is a planning checklist, not an ownership or security audit. Do not paste passwords, recovery codes, private keys or client data.",
    questions:[
      {question:"What should I ask for when changing web developers?",answer:"Start with verified ownership and access to the domain, hosting, source code, website admin, backups, integrations, analytics and billing. Confirm the site can be maintained without the former developer."},
      {question:"Should I revoke the previous developer's access immediately?",answer:"If there is an active security incident, follow an incident response plan. Otherwise, coordinate the handover, verify new access and recovery arrangements, then remove unneeded access and rotate credentials securely."},
    ],
    notes:[{slug:"website-developer-stopped-responding",label:"Your website developer stopped responding"},{slug:"website-backup-restore-check",label:"Will your backup actually restore?"},{slug:"moving-website-keep-email-working",label:"Keep business email working"}],
    service:"website-repair-toronto",help:"I need help taking over or documenting an existing website.",
  },
  {
    kind:"app-launch",slug:"ai-app-launch-checklist",title:"AI app launch checklist",searchTitle:"Free AI App Launch Checklist for Lovable, Bolt & Replit Apps",
    description:"Check authentication, database access, payments, integrations, deployment and recovery before launching an AI-built web application.",
    intro:"Make sure your existing AI-built app is ready for real customers.",
    group:"Planning & launch",
    how:"Work through the launch checks using test users and test data. Mark only what you have verified; copy the remaining tasks for your developer.",
    limits:"A readiness checklist cannot establish that an application is secure, compliant or production-ready. Test the actual code, database policies and live deployment separately.",
    questions:[
      {question:"What should I test before launching a Lovable app?",answer:"Test account creation, login, password reset, data permissions, each key workflow, payment and failure paths, mobile usability, domain setup and recovery. Use real test cases rather than relying on a working preview."},
      {question:"Do I need to rebuild an AI-generated application?",answer:"Not necessarily. Review the current code, schema, permissions and deployment first. A defined repair or feature may be enough; a rebuild should follow evidence about what cannot be maintained safely."},
    ],
    notes:[{slug:"fix-existing-lovable-app",label:"Repair an existing Lovable app"},{slug:"customers-cannot-log-into-web-app",label:"Customers cannot log into your app"},{slug:"customer-data-access-after-login",label:"Protect customer data after login"}],
    service:"existing-web-application-development-support",help:"I need help finishing or reviewing an AI-built application before launch.",
  },
  {
    kind:"preview",slug:"google-search-preview",title:"Google search preview",searchTitle:"Free Google Search Snippet Preview (SEO Title & Meta Description)",
    description:"Preview an illustrative Google search result using your page title, URL and meta description. Edit and copy your SEO metadata without publishing changes.",
    intro:"See how your page title and description might appear in search.",
    group:"Planning & launch",
    how:"Enter a page address, title and description. The preview updates as you type. Copy the finished metadata when you are ready.",
    limits:"The preview is illustrative. Google may select a different title or snippet depending on the query and device, and display width is not a fixed character limit.",
    questions:[
      {question:"How long should my SEO title and description be?",answer:"Keep them concise, specific and useful. There is no universal character limit for Google search displays; truncation depends on available space and context. Put the important information first."},
      {question:"Why does Google show different text from my meta description?",answer:"Google can generate snippets from page content to match a search. Update accurate visible content and metadata, then allow time for recrawling."},
    ],
    notes:[{slug:"why-google-shows-old-website-text",label:"Why Google shows old website text"},{slug:"seo-and-aeo-start-with-clear-answers",label:"Writing clear answers for search"},{slug:"how-to-measure-google-ai-search-visibility",label:"Measuring search visibility"}],
    service:"website-repair-toronto",help:"I need help improving the way my website appears in search.",
  },
];

export const findTool = (slug: string) => tools.find(tool => tool.slug === slug);
export const getRelatedTools = (slug: string) => tools.filter(tool => tool.notes.some(note => note.slug === slug));
