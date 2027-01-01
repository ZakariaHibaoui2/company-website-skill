import { notFound } from "next/navigation";

// Any unknown URL under a locale renders the localized not-found page with a 404 status.
export default function CatchAll() {
  notFound();
}
