import "server-only";
import path from "node:path";

/*
  Everything that changes while the site runs lives in ONE folder, beside the database: requests, attachments (uploads/), photos added by
  the staff (photos/, uploaded-photos.json), unsent e-mails (outbox/). Back it up and the site is safe; replace the code and nothing is lost.
  An empty setting counts as absent: .env.example is meant to be copied as it is.
*/
export const DB_FILE = process.env.SITE_DB || path.join(process.cwd(), "data", "site.db");
export const inData = (...p: string[]) => path.join(/* turbopackIgnore: true */ path.dirname(DB_FILE), ...p);
