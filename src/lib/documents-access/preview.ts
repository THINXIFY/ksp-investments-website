import { isMailConfigured } from "@/lib/mailer";
import { documentsAvailable } from "@/lib/documents-access/documents";

/** Fixed code accepted in preview mode, shown in the dialog. */
export const PREVIEW_CODE = "123456";

/**
 * Local preview of the private documents flow. Active only on the development server (`next dev`) and only while
 * email delivery or the KSP documents are not set up. In preview the full flow runs against the real challenge store,
 * but the code is PREVIEW_CODE and no email is ever sent. A production build (`NODE_ENV=production`) never enters it.
 */
export async function isPreview(): Promise<boolean> {
  if (process.env.NODE_ENV !== "development") return false;
  return !isMailConfigured() || !(await documentsAvailable());
}
