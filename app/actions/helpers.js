import { logger } from "@/lib/logger";
export function isoToddmmyyyy(isoDate) {
  if (!isoDate) {
    return ''; // or return null, or return a default date
  }
  const date = new Date(isoDate);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function toCapitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export async function waitForSelectorWithRetry(page, selector, options = {}, retries = 3, delay = 500) {
  for (let i = 0; i < retries; i++) {
    try {
      await page.waitForSelector(selector, { visible: true, timeout: 10000, ...options });
      return;
    } catch (err) {
      if (i === retries - 1) throw err;
      logger.info(`Selector ${selector} not found, attempt ${i + 1}/${retries}, retrying...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}