import { Breadcrumbs } from "@/components/breadcrumbs";
import BlurFade from "@/components/magicui/blur-fade";
import { ToolCard } from "@/components/tools/tool-card";
import { tools, toolPath, type ToolGroup } from "@/data/tools";
import { AUTHOR, WEBSITE_ID, pageMetadata, serializeJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import Link from "next/link";

const title="Free Website & Business Tools";
const description="Free website diagnostics and practical checklists. Check DNS, SSL certificates, redirects, email records and SEO metadata, or plan a website handover and AI app launch.";
export const metadata=pageMetadata({title,description,path:"/tools"});
const groups:ToolGroup[]=["Email & domains","Website checks","Planning & launch"];

export default function ToolsPage(){
  return <main className="note-theme space-y-8 pb-12">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd({
      "@context":"https://schema.org","@type":"CollectionPage","@id":SITE_URL+"/tools#webpage",
      name:title,description,url:SITE_URL+"/tools",author:AUTHOR,isPartOf:{"@id":WEBSITE_ID},inLanguage:"en-CA",
      mainEntity:{"@type":"ItemList",numberOfItems:tools.length,itemListElement:tools.map((tool,index)=>({"@type":"ListItem",position:index+1,item:{"@type":"WebApplication",name:tool.title,url:SITE_URL+toolPath(tool)}}))},
    })}}/>
    <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Tools",path:"/tools"}]}/>
    <header className="space-y-3">
      <p className="text-[13px] font-medium text-muted-foreground">Free resources</p>
      <h1 className="page-opening-title text-balance text-[2.5rem] font-semibold leading-[1.06] tracking-[-0.045em] sm:text-[3.25rem]">Tools for your website and app.</h1>
      <p className="max-w-xl text-[17px] leading-relaxed text-muted-foreground">Find what needs attention, check a configuration or plan your next launch. No account needed.</p>
    </header>
    {groups.map(group=><section key={group} aria-label={group} className="space-y-3">
      <h2 className="text-xl font-semibold tracking-tight">{group}</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {tools.filter(tool=>tool.group===group).map((tool,index)=><li key={tool.slug} className="min-w-0">
          <BlurFade delay={Math.min(index,2)*0.04} duration={0.4} yOffset={5} blur="3px" className="h-full"><ToolCard tool={tool}/></BlurFade>
        </li>)}
      </ul>
    </section>)}
    <section className="border-t pt-5">
      <h2 className="text-lg font-semibold tracking-tight">Not sure where to start?</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">Explore the troubleshooting <Link href="/blog" className="text-[hsl(var(--note-accent))] underline underline-offset-4">notes</Link> or tell me about the problem through the <Link href="/#contact" className="text-[hsl(var(--note-accent))] underline underline-offset-4">enquiry form</Link>.</p>
    </section>
  </main>;
}
