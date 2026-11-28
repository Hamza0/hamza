"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { AnimatedCircularProgressBar } from "@/components/magicui/animated-circular-progress-bar";
import { ToolCopy, ToolSurface, toolField, toolLink } from "@/components/tools/tool-ui";
import { checklists } from "@/data/tool-checklists";
import { previewMetadata } from "@/lib/tool-input.mjs";

export function ReadinessChecklist({kind}:{kind:"handover"|"app-launch"}){
  const groups=checklists[kind];
  const items=groups.flatMap((g,gi)=>g.items.map((item,i)=>({...item,id:gi+":"+i,group:g.title})));
  const [checked,setChecked]=useState<string[]>([]);
  const completed=checked.length;
  const report=(kind==="handover"?"Website handover":"AI app launch")+" checklist\n"+completed+" / "+items.length+" marked complete\n\n"+items.map(item=>(checked.includes(item.id)?"[x] ":"[ ] ")+item.title+" — "+item.detail).join("\n");
  return <div className="space-y-4">
    <ToolSurface>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Your progress</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">{completed} of {items.length} checked</h2>
          <p className="mt-1 text-xs text-muted-foreground">{items.length-completed} remaining</p>
        </div>
        <AnimatedCircularProgressBar value={completed} max={items.length} label="Checklist items completed"/>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3">
        <ToolCopy value={report} label="Copy checklist"/>
        <button type="button" className={toolLink} onClick={()=>setChecked([])} disabled={!completed}>Reset</button>
      </div>
      <p className="text-xs text-muted-foreground">Your choices stay in this tab until you leave or refresh.</p>
    </ToolSurface>
    {groups.map((group,gi)=><section key={group.title}>
      <h2 className="mb-2 text-lg font-semibold tracking-tight">{group.title}</h2>
      <div className="rounded-[20px] border divide-y divide-border/70 px-4">
        {group.items.map((item,i)=>{
          const id=gi+":"+i, selected=checked.includes(id);
          return <label key={id} className="flex cursor-pointer items-start gap-3 py-4">
            <input type="checkbox" className="peer sr-only" checked={selected} onChange={()=>setChecked(old=>old.includes(id)?old.filter(v=>v!==id):[...old,id])}/>
            <span aria-hidden="true" className={"mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border peer-focus-visible:ring-2 peer-focus-visible:ring-ring "+(selected?"border-primary bg-primary text-primary-foreground":"border-muted-foreground/50 bg-background")}>{selected && <Check size={14}/>}</span>
            <span className="min-w-0"><span className="block text-[15px] font-semibold leading-snug">{item.title}</span><span className="mt-1 block text-[13px] leading-relaxed text-muted-foreground">{item.detail}</span></span>
          </label>;
        })}
      </div>
    </section>)}
  </div>;
}
export function SearchPreview(){
  const [url,setUrl]=useState("");
  const [title,setTitle]=useState("");
  const [description,setDescription]=useState("");
  const visibleUrl=url.trim()||"yourbusiness.com/page";
  return <div className="space-y-5">
    <ToolSurface>
      <div className="space-y-4">
        <div><label htmlFor="preview-url" className="text-sm font-semibold">Page address</label><input id="preview-url" value={url} onChange={e=>setUrl(e.target.value)} maxLength={500} placeholder="https://yourbusiness.com/page" className={toolField+" mt-2 text-base"}/></div>
        <div><div className="flex items-center justify-between"><label htmlFor="preview-title" className="text-sm font-semibold">Page title</label><span className="text-xs text-muted-foreground tabular-nums">{title.length} characters</span></div><input id="preview-title" value={title} onChange={e=>setTitle(e.target.value)} maxLength={300} placeholder="Your page title" className={toolField+" mt-2 text-base"}/></div>
        <div><div className="flex items-center justify-between"><label htmlFor="preview-description" className="text-sm font-semibold">Meta description</label><span className="text-xs text-muted-foreground tabular-nums">{description.length} characters</span></div><textarea id="preview-description" value={description} onChange={e=>setDescription(e.target.value)} maxLength={1000} rows={3} placeholder="Describe what visitors will find on this page." className="mt-2 block w-full resize-y rounded-2xl border bg-background p-4 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"/></div>
      </div>
    </ToolSurface>
    <section aria-label="Search result preview" className="space-y-2">
      <h2 className="text-xl font-semibold tracking-tight">Search preview</h2>
      <div className="rounded-[20px] border p-4 sm:p-5">
        <p className="truncate text-[13px] text-muted-foreground">{visibleUrl}</p>
        <p className="mt-2 line-clamp-2 break-words text-[20px] leading-tight text-[#1a0dab] dark:text-[#8ab4f8]">{title||"Your page title appears here"}</p>
        <p className="mt-2 line-clamp-3 break-words text-[14px] leading-relaxed text-muted-foreground">{description||"Your description appears below the title in this illustrative preview."}</p>
      </div>
      <p className="text-xs text-muted-foreground">Google may rewrite titles and snippets. This preview is not an exact rendering or character limit.</p>
      <ToolCopy value={previewMetadata(title,description)} label="Copy HTML metadata"/>
    </section>
  </div>;
}
