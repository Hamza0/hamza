"use client";

import { Button } from "@/components/ui/button";
import { trackEvent, type ContactTrigger as TriggerLocation } from "@/lib/analytics";
import dynamic from "next/dynamic";
import { createContext, forwardRef, useContext, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

const ContactDialog = dynamic(() => import("@/components/contact-dialog"), { ssr: false });
type QuickContact = "general" | "urgent";
const ContactContext = createContext({ available: false, openContact: (_location: TriggerLocation, _trigger: HTMLElement, _quick?: QuickContact) => {} });
export const useContact = () => useContext(ContactContext);

export function ContactProvider({ available, children }: { available: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [quick, setQuick] = useState<QuickContact | undefined>();
  const trigger = useRef<HTMLElement | null>(null);
  const openContact = (location: TriggerLocation, element: HTMLElement, mode?: QuickContact) => {
    if (!available || open) return;
    trigger.current = element;
    setQuick(mode);
    setLoaded(true);
    setOpen(true);
    trackEvent("contact_open", { location, ...(mode ? { category: "project" as const } : {}) });
  };
  return <ContactContext.Provider value={{ available, openContact }}>
    {children}
    {available && loaded && <ContactDialog key={quick ?? "standard"} quick={quick} open={open} onOpenChange={setOpen} restoreFocus={() => trigger.current?.focus({ preventScroll: true })} />}
  </ContactContext.Provider>;
}

export function ContactButton() {
  const { available, openContact } = useContact();
  return available ? <Button type="button" className="mt-2" onClick={event => openContact("section", event.currentTarget)}>Let&apos;s talk</Button> : null;
}

export const DockContactButton = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<"button">>(function DockContactButton({ children, ...props }, ref) {
  const { available, openContact } = useContact();
  return available ? <button {...props} ref={ref} type="button" aria-label="Contact Hamza" onClick={event => { props.onClick?.(event); if (!event.defaultPrevented) openContact("dock", event.currentTarget); }}>{children}</button> : null;
});


// Only the homepage service section uses the shorter project enquiry path.
export function ServiceContactActions() {
  const { available, openContact } = useContact();
  return (
    <div className="mt-4 space-y-2">
      {available ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Button type="button" className="h-11 rounded-full px-5" onClick={event => openContact("section", event.currentTarget, "general")}>Get in touch</Button>
          <Button type="button" variant="outline" className="h-11 rounded-full px-5 shadow-none" onClick={event => openContact("section", event.currentTarget, "urgent")}>Urgent help</Button>
        </div>
      ) : (
        <Button asChild className="h-11 rounded-full px-5"><a href="https://www.linkedin.com/in/mianhamza">Message me on LinkedIn</a></Button>
      )}
      <p className="text-[13px] leading-relaxed text-muted-foreground">Website down, missing enquiries or checkout not working? Let me know if it’s urgent.</p>
    </div>
  );
}
