export type ChecklistGroup = { title: string; items: readonly { title: string; detail: string }[] };
export const checklists: Record<"handover" | "app-launch", readonly ChecklistGroup[]> = {
  handover: [
    {title:"Ownership & access",items:[
      {title:"Domain registrar and DNS",detail:"Confirm ownership, renewal, recovery email and access to the actual DNS provider."},
      {title:"Hosting and website admin",detail:"Verify an owner account, billing and a separate administrator login."},
      {title:"Source code and deployment",detail:"Obtain repository access, build instructions and deployment ownership."},
      {title:"Assets and licenses",detail:"Confirm rights and access to themes, plugins, fonts, images and subscriptions."},
    ]},
    {title:"Data & connected services",items:[
      {title:"Backups and restore",detail:"Keep a recent backup of files and database; prove restoration in a safe test environment."},
      {title:"Email and forms",detail:"Document mail hosting, MX and sender authentication, notification recipients and integrations."},
      {title:"Analytics and Google Search Console",detail:"Verify ownership of analytics, Search Console, tags and business listings where relevant."},
      {title:"Connected accounts and billing",detail:"List CRM, payment, API and third-party accounts; avoid copying secrets into documents."},
    ]},
    {title:"Handover & recovery",items:[
      {title:"Maintenance instructions",detail:"Document updates, key settings, custom code, scheduled tasks and recovery procedures."},
      {title:"End-to-end verification",detail:"Test public pages, mobile layouts, forms, checkout and important workflows."},
      {title:"Access review",detail:"After confirming replacement access, revoke obsolete accounts and rotate credentials securely."},
      {title:"Ownership sign-off",detail:"Record open issues, support responsibilities and how to roll back changes."},
    ]},
  ],
  "app-launch":[
    {title:"Accounts & data",items:[
      {title:"Sign-up, login and recovery",detail:"Use new and existing test accounts, including email verification and password reset."},
      {title:"User roles and data access",detail:"Verify that every role sees only allowed records, including direct API requests and database policies."},
      {title:"Database and migrations",detail:"Review constraints, sample data, production migration steps and rollback."},
      {title:"Secrets and environment settings",detail:"Keep private keys server-side; verify production variables and remove test credentials."},
    ]},
    {title:"Core customer workflows",items:[
      {title:"Complete the main user journey",detail:"Test creating, editing and recovering a record across refresh and different devices."},
      {title:"Payments and webhooks, if applicable",detail:"Use test payments; verify cancellations, failed payments, duplicate events and account access."},
      {title:"Third-party integrations",detail:"Test real integration behavior with non-sensitive data, retries and failure messages."},
      {title:"Mobile and accessibility",detail:"Check small screens, keyboard access, labels, contrast and understandable errors."},
    ]},
    {title:"Launch & operations",items:[
      {title:"Domain and HTTPS",detail:"Verify the intended production domain, certificate, redirects and callback URLs."},
      {title:"Logs, limits and alerts",detail:"Check errors, abuse controls, API usage, hosting costs and recovery contacts."},
      {title:"Backups and rollback",detail:"Test restore and verify a safe way to recover a failed deployment or data change."},
      {title:"Production acceptance",detail:"Repeat the agreed test cases against production with safe test data; document unresolved risks."},
    ]},
  ],
};
