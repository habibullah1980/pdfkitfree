/**
 * Who runs the site, as shown in the Terms, Refund Policy and Privacy Policy.
 * Paddle compares this with the name on the Paddle account, so it must match exactly.
 */
export const LEGAL_OWNER_NAME: string | null = 'Habibullah';

export const SELLER_DESCRIPTION = LEGAL_OWNER_NAME
  ? `${LEGAL_OWNER_NAME}, a sole proprietor in Pakistan trading as PDFKitFree`
  : 'PDFKitFree, a sole proprietorship in Pakistan';

export const REFUND_DAYS = 14;
export const SUPPORT_EMAIL = 'support@pdfkitfree.online';
