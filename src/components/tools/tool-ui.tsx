"use client";
import { useState, type ReactNode } from "react";
import { Check, Clipboard, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NoteContactCTA } from "@/components/note-contact-cta";
export const toolField = "h-14 w-full min-w-0 rounded-2xl border bg-background px-4 text-[17px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70";
export const toolLink = "inline-flex min-h-11 items-center gap-1.5 rounded-sm text-[14px] font-medium text-[hsl(var(--note-accent))] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring";
export function ToolCopy({ value, label = "Copy report" }: { value: string; label?: string }) {
  const [status, setStatus] = useState("");
  return <div className="flex flex-wrap items-center gap-x-3">
    <button type="button" className={toolLink} onClick={async () => {
      try { await navigator.clipboard.writeText(value); setStatus("Copied"); }
      catch { setStatus("Copy unavailable in this browser."); }
    }}>{status === "Copied" ? <Check size={15} aria-hidden="true" /> : <Clipboard size={15} aria-hidden="true" />}{label}</button>
    <span role="status" className="text-xs text-muted-foreground">{status}</span>
  </div>;
}
export function ToolHelp({ title, message }: { title: string; message: string }) {
  const [open,setOpen] = useState(false);
  return <section className="border-b pb-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-[15px] font-medium">Need help with this?</p>
      <button type="button" aria-expanded={open} aria-controls="tool-enquiry" onClick={() => setOpen(v => !v)} className={toolLink}>{open ? "Close" : "Get help"}</button>
    </div>
    {open && <div id="tool-enquiry"><NoteContactCTA title="Tell me what you need" description="Share the issue or paste your report." context={title} starters={[{label:"I need help with this",message}]} /></div>}
  </section>;
}
export function ToolAddressField({ value,onChange,busy,label="Website address",error,domain=false }: { value:string;onChange:(value:string)=>void;busy?:boolean;label?:string;error?:string;domain?:boolean }) {
  return <div>
    <label htmlFor="tool-address" className="block text-[15px] font-semibold">{label}</label>
    <div className="relative mt-2.5">
      <Globe size={20} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"/>
      <input id="tool-address" inputMode="url" autoCapitalize="none" autoComplete="off" spellCheck={false} required maxLength={2048} value={value} onChange={event=>onChange(event.target.value)} disabled={busy} aria-invalid={!!error} placeholder={domain ? "yourbusiness.com" : "https://yourbusiness.com"} className={toolField+" pl-12"} />
    </div>
  </div>;
}
export function ToolSurface({ children }: { children: ReactNode }) {
  return <section className="email-check-surface rounded-[28px] p-5 sm:p-7">{children}</section>;
}
export function ToolSubmit({ busy, disabled, label }: { busy?:boolean;disabled?:boolean;label:string }) {
  return <Button type="submit" disabled={busy||disabled} className="mt-4 h-12 w-full rounded-full text-base font-semibold">{busy ? "Checking…" : label}</Button>;
}
