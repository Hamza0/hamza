import { Database, FileText, Globe, Inbox, KeyRound, Mail, Server, UserRound, Workflow, LayoutDashboard } from "lucide-react";
import { AnimatedBeam } from "@/components/magicui/animated-beam";

const flows = {
  "wordpress-form-sent-but-no-email": {
    title: "Follow the enquiry",
    nodes: [{ label: "Website form", icon: FileText }, { label: "Email service", icon: Mail }, { label: "Your inbox", icon: Inbox }],
    caption: "A successful form submission does not confirm inbox delivery.",
  },
  "website-crm-sync-stopped": {
    title: "Trace the missing record",
    nodes: [{ label: "Website", icon: Globe }, { label: "Integration", icon: Workflow }, { label: "CRM", icon: Database }],
    caption: "Check whether the integration accepts the record and the CRM saves it.",
  },
  "customers-cannot-log-into-web-app": {
    title: "Find where sign-in stops",
    nodes: [{ label: "Customer", icon: UserRound }, { label: "Authentication", icon: KeyRound }, { label: "App dashboard", icon: LayoutDashboard }],
    caption: "A successful sign-in does not guarantee access to the dashboard.",
  },
  "website-dns-site-cant-be-reached": {
    title: "How a browser finds your website",
    nodes: [{ label: "Browser", icon: Globe }, { label: "DNS lookup", icon: Workflow }, { label: "Web server", icon: Server }],
    caption: "DNS resolves the address first. The browser then connects to the web server.",
  },
} as const;

export function NoteWorkflow({ slug }: { slug: string }) {
  const flow = flows[slug as keyof typeof flows];
  if (!flow) return null;
  return (
    <figure className="note-contents my-6 rounded-[20px] px-3 py-4 sm:px-5 sm:py-5">
      <figcaption className="mb-4 text-[15px] font-semibold tracking-tight">{flow.title}</figcaption>
      <div className="relative">
        <AnimatedBeam />
        <ol aria-label="Workflow, from first to last step" className="relative z-10 grid grid-cols-3 gap-1">
          {flow.nodes.map(({ label, icon: Icon }) => (
            <li key={label} className="flex min-w-0 flex-col items-center gap-2 text-center">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-[hsl(var(--note-accent))]">
                <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="break-words text-[12px] font-medium leading-tight sm:text-[13px]">{label}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">{flow.caption}</p>
    </figure>
  );
}
