import type { ToolDefinition } from "@/data/tools";
import { DnsChecker } from "@/components/tools/dns-checker";
import { SiteChecker } from "@/components/tools/site-checker";
import { ReadinessChecklist, SearchPreview } from "@/components/tools/local-tools";
import { ToolHelp } from "@/components/tools/tool-ui";
export function ToolRunner({tool,liveEnabled}:{tool:ToolDefinition;liveEnabled:boolean}){
  return <div className="space-y-6">
    {tool.kind==="dns" && <DnsChecker/>}
    {(tool.kind==="redirect"||tool.kind==="ssl"||tool.kind==="seo") && <SiteChecker kind={tool.kind} enabled={liveEnabled}/>}
    {(tool.kind==="handover"||tool.kind==="app-launch") && <ReadinessChecklist kind={tool.kind}/>}
    {tool.kind==="preview" && <SearchPreview/>}
    <ToolHelp title={tool.title} message={tool.help}/>
  </div>;
}
