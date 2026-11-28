import Link from "next/link";
import { toolPath, tools, type ToolDefinition } from "@/data/tools";
export function ToolGuidance({tool}:{tool:ToolDefinition}){
  const related=tools.filter(t=>t.kind!==tool.kind&&t.group===tool.group);
  return <div className="space-y-6">
    <section className="space-y-2" aria-labelledby="tool-how">
      <h2 id="tool-how" className="text-xl font-semibold tracking-tight">How to use it</h2>
      <p className="text-[15px] leading-relaxed text-muted-foreground">{tool.how}</p>
      <p className="text-[13px] leading-relaxed text-muted-foreground">{tool.limits}</p>
    </section>
    <section className="space-y-3" aria-labelledby="tool-questions">
      <h2 id="tool-questions" className="text-xl font-semibold tracking-tight">Common questions</h2>
      <div className="divide-y divide-border/70">
        {tool.questions.map(item=><div key={item.question} className="py-3 first:pt-0">
          <h3 className="text-[16px] font-semibold leading-snug">{item.question}</h3>
          <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{item.answer}</p>
        </div>)}
      </div>
    </section>
    <section aria-label="Related resources" className="space-y-3 border-t pt-5">
      <h2 className="text-xl font-semibold tracking-tight">Keep troubleshooting</h2>
      <ul className="space-y-2">
        {tool.notes.map(note=><li key={note.slug}><Link href={"/blog/"+note.slug} className="text-[14px] leading-relaxed text-[hsl(var(--note-accent))] underline-offset-4 hover:underline">{note.label}</Link></li>)}
        {related.map(item=><li key={item.slug}><Link href={toolPath(item)} className="text-[14px] leading-relaxed text-[hsl(var(--note-accent))] underline-offset-4 hover:underline">{item.title}</Link></li>)}
      </ul>
      <p className="text-[13px] leading-relaxed text-muted-foreground">For hands-on support, see <Link href={"/services/"+tool.service} className="underline underline-offset-4">development and repair services</Link>. <Link href="/tools" className="underline underline-offset-4">All tools</Link> · <Link href="/privacy" className="underline underline-offset-4">Privacy</Link></p>
    </section>
  </div>;
}
