"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatedCircularProgressBar } from "@/components/magicui/animated-circular-progress-bar";
import { ToolAddressField, ToolCopy, ToolSubmit, ToolSurface } from "@/components/tools/tool-ui";
import { lookupDns, type DnsLookup } from "@/lib/email-dns.mjs";
import { dnsTypes, domainInput } from "@/lib/tool-input.mjs";

type Report = { domain: string; results: (DnsLookup | null)[] };
export function DnsChecker() {
  const [value,setValue]=useState("");
  const [report,setReport]=useState<Report|null>(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const request=useRef<AbortController|null>(null);
  useEffect(()=>()=>{request.current?.abort();request.current=null;},[]);
  async function check(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(request.current)return;
    const domain=domainInput(value);
    if(!domain){setError("Enter a public domain, such as example.com.");return;}
    const controller=new AbortController();
    request.current=controller;
    setValue(domain);setError("");setBusy(true);
    setReport({domain,results:dnsTypes.map(()=>null)});
    const timer=setTimeout(()=>controller.abort(),9000);
    try {
      await Promise.all(dnsTypes.map(async (record,index)=>{
        const result=await lookupDns(domain,record.type,controller.signal);
        if(request.current!==controller)return;
        setReport(previous=>previous?{...previous,results:previous.results.map((v,i)=>i===index?result:v)}:null);
      }));
    } finally {
      clearTimeout(timer);
      if(request.current===controller){request.current=null;setBusy(false);}
    }
  }
  const completed=report?.results.filter(v=>v!==null).length??0;
  return <div className="space-y-6">
    <ToolSurface>
      <form onSubmit={check} aria-busy={busy}>
        <ToolAddressField value={value} onChange={v=>{setValue(v);setReport(null);setError("");}} busy={busy} error={error} label="Domain name" domain />
        {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{error}</p>}
        <ToolSubmit busy={busy} label="Check DNS" />
        <p className="mt-3 text-center text-[13px] text-muted-foreground">Free · Public DNS · No sign-up</p>
      </form>
    </ToolSurface>
    {report && <section className="space-y-3 email-result-panel" aria-labelledby="dns-results">
      <div className="flex items-center justify-between gap-3 min-h-[76px]">
        <div className="min-w-0">
          <p className="break-all text-sm text-muted-foreground">{report.domain}</p>
          <h2 id="dns-results" className="text-2xl font-semibold tracking-tight">{busy?"Checking records":"DNS records"}</h2>
          <p role="status" className="text-xs text-muted-foreground">{completed} of {dnsTypes.length} lookups completed</p>
        </div>
        <AnimatedCircularProgressBar value={completed} max={dnsTypes.length} />
      </div>
      <ul className={"email-check-surface rounded-[24px] divide-y divide-border/70 px-4 sm:px-5"+(!busy?" email-result-reveal":"")}>
        {dnsTypes.map((record,index)=>{
          const result=busy?null:report.results[index];
          return <li key={record.type} className="min-h-[80px] py-4">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-base font-semibold">{record.name}</p><p className="text-[13px] text-muted-foreground">{record.meaning}</p></div>
              <span className="text-[13px] font-medium text-muted-foreground">{!result?"Checking…":result.state==="present"?result.records.length+" found":result.state==="absent"?"Not found":"Unavailable"}</span>
            </div>
            {result && <div className="mt-2 space-y-1">
              {result.state==="present"?result.records.map((v,i)=><div key={i} className="break-all rounded-lg bg-background p-2 font-mono text-[12px] leading-relaxed">{v}</div>):<p className="text-[13px] text-muted-foreground">{result.reason||"No record returned for this type."}</p>}
            </div>}
          </li>;
        })}
      </ul>
      {!busy && <ToolCopy value={report.domain+"\n"+dnsTypes.map((r,i)=>r.name+": "+(report.results[i]?.records.join(", ")||report.results[i]?.state||"Not checked")).join("\n")+"\nPublic DNS snapshot from Google."} />}
    </section>}
  </div>;
}
