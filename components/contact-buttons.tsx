import type {Property} from "@/types/property";
import {listingText} from "@/lib/listing-text";

// Opens the AI agent on a conversation about this listing.
export function askAboutListing(p:Property){
  const agent=p.agent;
  window.dispatchEvent(new CustomEvent("estatein:ai-open",{detail:agent?.agencySlug?{scope:"agency",propertySlug:p.slug,agencySlug:agent.agencySlug,agencyName:agent.agencyName}:{scope:"system",propertySlug:p.slug}}));
}

// Call the listing's agent, or ask the AI agent about the listing. The call button needs a phone number.
export function ContactButtons({phone,language,onAsk,className=""}:{phone?:string;language:string;onAsk:()=>void;className?:string}){
  const number=phone?.replace(/[^\d+]/g,"");
  const text=listingText(language);
  return <div className={`contactButtons ${className}`}>
    {number&&<a className="contactCall" href={`tel:${number}`}>📞 {text.call}</a>}
    <button type="button" className="contactAsk" onClick={onAsk}>💬 {text.ask}</button>
  </div>;
}
