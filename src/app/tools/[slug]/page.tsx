import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ToolRunner } from "@/components/tools/tool-runner";
import { ToolGuidance } from "@/components/tools/tool-guidance";
import { findTool, toolPath, tools } from "@/data/tools";
import { AUTHOR, WEBSITE_ID, pageMetadata, serializeJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import Link from "next/link";

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return tools.filter(tool=>tool.kind!=="email").map(tool=>({slug:tool.slug}));}
async function getTool(params:Props["params"]){
  const tool=findTool((await params).slug);
  if(!tool||tool.kind==="email")notFound();
  return tool;
}
export async function generateMetadata({params}:Props){
  const tool=await getTool(params);
  return pageMetadata({title:tool.searchTitle,description:tool.description,path:toolPath(tool)});
}
export default async function ToolPage({params}:Props){
  const tool=await getTool(params);
  const path=toolPath(tool);
  const liveEnabled=Boolean(process.env.TURNSTILE_SECRET_KEY&&process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  return <main className="note-theme space-y-8 pb-12">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd({
      "@context":"https://schema.org","@type":"WebApplication","@id":SITE_URL+path+"#tool",
      url:SITE_URL+path,name:tool.title,description:tool.description,applicationCategory:"UtilitiesApplication",
      operatingSystem:"Web browser",isAccessibleForFree:true,inLanguage:"en-CA",author:AUTHOR,isPartOf:{"@id":WEBSITE_ID},datePublished:"2026-11-28",
      offers:{"@type":"Offer",price:0,priceCurrency:"CAD"},
    })}}/>
    <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Tools",path:"/tools"},{name:tool.title,path}]}/>
    <header className="mx-auto max-w-xl space-y-3 text-center">
      <h1 className="page-opening-title text-balance text-[2.5rem] font-semibold leading-[1.06] tracking-[-0.045em] sm:text-[3.25rem]">{tool.title}</h1>
      <p className="mx-auto max-w-md text-[17px] leading-relaxed text-muted-foreground">{tool.intro}</p>
    </header>
    <ToolRunner key={tool.slug} tool={tool} liveEnabled={liveEnabled}/>
    <noscript><p className="text-sm text-muted-foreground">Enable JavaScript to use the interactive tool. The instructions below remain available. <Link href="/#contact" className="underline">Contact me</Link> if you need help.</p></noscript>
    <ToolGuidance tool={tool}/>
  </main>;
}
