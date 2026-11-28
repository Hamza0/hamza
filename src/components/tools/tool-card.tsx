import { ArrowUpRight, ArrowRightLeft, FileText, Globe, ListChecks, Mail, Rocket, Search, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { toolPath, type ToolDefinition } from "@/data/tools";
const icons = { email:Mail, dns:Globe, redirect:ArrowRightLeft, ssl:ShieldCheck, seo:Search, handover:ListChecks, "app-launch":Rocket, preview:FileText };
export function ToolCard({tool}:{tool:ToolDefinition}){
  const Icon=icons[tool.kind];
  return <Link href={toolPath(tool)} className="tool-directory-card group flex h-full min-w-0 flex-col gap-3 rounded-[22px] border p-4 sm:p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring">
    <div className="flex items-center justify-between gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[13px] bg-background text-[hsl(var(--note-accent))]"><Icon size={21} strokeWidth={1.7} aria-hidden="true"/></span>
      <ArrowUpRight size={16} aria-hidden="true" className="text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"/>
    </div>
    <div>
      <h3 className="text-[17px] font-semibold leading-snug tracking-tight group-hover:text-[hsl(var(--note-accent))]">{tool.title}</h3>
      <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{tool.intro}</p>
    </div>
  </Link>;
}
