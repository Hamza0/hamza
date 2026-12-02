"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";
import { AlertCircle, CheckCircle2, Shield, ArrowDown } from "lucide-react";
import { ToolAddressField, ToolCopy, ToolSubmit, ToolSurface, toolLink } from "@/components/tools/tool-ui";
import { publicWebsiteInput } from "@/lib/tool-input.mjs";
import type { SiteProbeReport } from "@/lib/site-probe.mjs";

type Kind="redirect"|"ssl"|"seo";
const outcomeLabels: Record<string,string> = {
  complete:"Final response received", loop:"Redirect loop detected", limit:"Redirect limit reached",
  "missing-location":"Redirect destination missing", "blocked-target":"Redirect target not supported",
  unavailable:"Connection could not be checked", timeout:"Check timed out",
};
const actions = { redirect:"Check redirects",ssl:"Check certificate",seo:"Check page" };
function Result({ report }: {report:SiteProbeReport}) {
  const cert=report.certificate;
  const meta=report.metadata;
  const [raw,setRaw]=useState(false);
  const valid=cert && cert.dateValid && cert.hostnameMatches && cert.trusted;
  const final=report.steps?.at(-1);
  const fields=meta ? [
    ["Page title",meta.title],["Meta description",meta.description],["Canonical hint",meta.canonical],
    ["Robots directives",meta.robots],["X-Robots-Tag",report.robotsHeader||""],["H1 headings in sample",String(meta.h1Count)],
    ["Mobile viewport",meta.viewport],["HTML language",meta.lang],
  ]: [];
  return <section className="email-result-panel space-y-4" aria-label="Website check results">
    <div className="flex items-center gap-3">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted">
        {cert ? (valid ? <CheckCircle2 aria-hidden="true" className="text-emerald-700 dark:text-emerald-300"/> : <AlertCircle aria-hidden="true" className="text-amber-700 dark:text-amber-300"/>) : <Shield aria-hidden="true" className="text-muted-foreground"/>}
      </div>
      <div className="min-w-0">
        <p className="break-all text-[13px] text-muted-foreground">{report.target}</p>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{cert?(valid?"Certificate checks passed":"Certificate needs review"):outcomeLabels[report.outcome||""]||"Check complete"}</h2>
      </div>
    </div>
    <div className="email-result-reveal space-y-3">
      {cert && <div className="email-check-surface rounded-[24px] p-4 sm:p-5">
        <p className="text-sm text-muted-foreground">Certificate expires</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{cert.daysRemaining < 0 ? "Expired" : cert.daysRemaining+" days"}</p>
        <p className="mt-1 text-sm text-muted-foreground">{cert.validTo.slice(0,10)} UTC</p>
        <dl className="mt-4 divide-y divide-border/70 border-t">
          {[["Hostname",cert.hostnameMatches?"Matches":"Does not match"],["Certificate trust",cert.trusted?"Trusted by this server":"Not trusted"],["Validity dates",cert.dateValid?"Currently valid":"Outside validity period"],["Issuer",cert.issuer||"Not supplied"],["Protocol",cert.protocol||"Unknown"],["Valid from",cert.validFrom.slice(0,10)]].map(([label,value])=><div key={label} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-3 text-sm"><dt className="font-medium">{label}</dt><dd className="max-w-full break-all text-muted-foreground">{value}</dd></div>)}
        </dl>
        {valid && cert.daysRemaining<=30 && <p className="mt-3 text-sm text-amber-800 dark:text-amber-300">Review renewal arrangements before expiry.</p>}
      </div>}
      {report.steps && report.steps.length>0 && <div className="email-check-surface rounded-[24px] p-4 sm:p-5">
        <p className="mb-3 text-[15px] font-semibold">Response chain</p>
        <ol className="space-y-1">
          {report.steps.map((step,i)=><li key={i}>
            {i>0 && <ArrowDown size={15} aria-hidden="true" className="ml-3 my-2 text-muted-foreground"/>}
            <div className="flex items-start gap-3">
              <span className="rounded-lg bg-background px-2.5 py-1.5 text-sm font-semibold tabular-nums">{step.status}</span>
              <span className="min-w-0 break-all pt-1.5 text-[13px] leading-relaxed">{step.url}</span>
            </div>
          </li>)}
        </ol>
        <p className="mt-4 text-xs text-muted-foreground">{final?"Last response: "+final.status+". ":""}Only HTTP redirects are included.</p>
      </div>}
      {report.kind==="seo" && <div className="email-check-surface rounded-[24px] p-4 sm:p-5">
        <h3 className="text-lg font-semibold tracking-tight">Page signals</h3>
        {meta ? <>
          <dl className="mt-3 divide-y divide-border/70">
            {fields.map(([label,value])=><div key={label} className="py-3"><dt className="text-sm font-semibold">{label}</dt><dd className="mt-1 break-all text-sm leading-relaxed text-muted-foreground">{value||"Not seen in sample"}</dd></div>)}
          </dl>
          {/\bnoindex\b/i.test(meta.robots+" "+(report.robotsHeader||"")) && <p className="mt-3 text-sm text-amber-800 dark:text-amber-300">A noindex directive is present. Check which crawler it applies to and whether this is intentional.</p>}
          <p className="mt-3 text-xs text-muted-foreground">{report.truncated?"HTML sample was capped. Some content may be missing. ":""}Static HTML only. This does not confirm Google indexing.</p>
        </>:<p className="mt-2 text-sm text-muted-foreground">No usable HTML sample was returned. The website may block diagnostic requests, return non-HTML, use compression or be unavailable.</p>}
      </div>}
      {!cert && report.kind==="ssl" && <p className="text-sm text-muted-foreground">The server did not provide an inspectable certificate over the supported connection. This does not prove the certificate is invalid.</p>}
      {report.outcome && report.outcome!=="complete" && <p className="text-sm text-muted-foreground">The check stopped before reaching a final response. Private addresses, unsupported connections and long chains are deliberately limited.</p>}
      <ToolCopy value={JSON.stringify(report,null,2)} />
      <button type="button" className={toolLink} aria-expanded={raw} onClick={()=>setRaw(v=>!v)}>{raw?"Hide report details":"Show report details"}</button>
      {raw && <pre className="whitespace-pre-wrap break-all rounded-xl bg-muted px-3! text-xs">{JSON.stringify(report,null,2)}</pre>}
    </div>
  </section>;
}
export function SiteChecker({kind,enabled}:{kind:Kind;enabled:boolean}) {
  const [value,setValue]=useState("");
  const [pending,setPending]=useState<string|null>(null);
  const [stage,setStage]=useState<"verify"|"check">("verify");
  const [ready,setReady]=useState(false);
  const [report,setReport]=useState<SiteProbeReport|null>(null);
  const [error,setError]=useState("");
  const challenge=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!pending)return;
    let live=true,started=false,id:string|undefined;
    let controller:AbortController|undefined;
    const fail=(message:string)=>{if(live){setError(message);setPending(null);}};
    const timer=setTimeout(()=>fail("Verification timed out. Try again."),60000);
    if(ready && challenge.current && window.turnstile){
      try{
        const options={
          sitekey:process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY||"",
          action:"portfolio_site_probe",theme:"auto",appearance:"interaction-only" as const,
          callback:async(token:string)=>{
            if(!live||started)return;
            started=true;clearTimeout(timer);setStage("check");
            controller=new AbortController();
            const deadline=setTimeout(()=>controller?.abort(),19000);
            try{
              const res=await fetch("/api/site-probe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,url:pending,token}),signal:controller.signal});
              const data=await res.json() as {report?:SiteProbeReport;error?:string};
              if(!live)return;
              if(!res.ok||!data.report)throw Error(data.error||"The check could not be completed.");
              setReport(data.report);setPending(null);
            }catch(e){fail(e instanceof Error && e.name!=="AbortError"?e.message:"The check timed out. Try again.");}
            finally{clearTimeout(deadline);}
          },
          "expired-callback":()=>{if(!started)fail("Verification expired. Try again.");},
          "error-callback":()=>{if(!started)fail("Verification unavailable. Try again.");},
        };
        id=window.turnstile.render(challenge.current,options);
      }catch{fail("Verification unavailable. Try again.");}
    }
    return ()=>{live=false;clearTimeout(timer);controller?.abort();if(id)window.turnstile?.remove(id);};
  },[pending,ready,kind]);
  function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(pending||!enabled)return;
    const url=publicWebsiteInput(value);
    if(!url){setError("Enter a public website address without query strings or login details.");return;}
    setValue(url);setError("");setReport(null);setStage("verify");setPending(url);
  }
  return <div className="space-y-5">
    <ToolSurface>
      <form onSubmit={submit} aria-busy={!!pending}>
        <ToolAddressField value={value} onChange={v=>{setValue(v);setError("");setReport(null);}} busy={!!pending||!enabled} error={error}/>
        {!enabled && <p className="mt-3 text-sm text-muted-foreground">Live checks are not configured in this environment. The guide below remains available.</p>}
        {error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
        <ToolSubmit busy={!!pending} disabled={!enabled} label={enabled?actions[kind]:"Live check unavailable"}/>
        <p className="mt-3 text-center text-[13px] text-muted-foreground">Free · Public websites only</p>
      </form>
      {pending && <>
        <Script id="contact-turnstile" src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={()=>setReady(true)} onError={()=>{setError("Verification could not load.");setPending(null);}}/>
        <div ref={challenge} className="mt-3 flex justify-center overflow-x-auto"/>
        <div role="status" className="mt-3 flex items-center justify-between gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><span className="tool-indeterminate-ring size-5 shrink-0 rounded-full border-2 border-muted-foreground/25 border-t-primary" aria-hidden="true"/>{stage==="verify"?"Preparing secure check":"Checking public website"}</span>
          <button type="button" className={toolLink} onClick={()=>setPending(null)}>Cancel</button>
        </div>
      </>}
    </ToolSurface>
    {report && <Result key={report.target+":"+report.kind} report={report}/>}
  </div>;
}
