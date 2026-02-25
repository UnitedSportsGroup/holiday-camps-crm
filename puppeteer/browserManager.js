// Remove puppeteer-extra for now, or use dynamic import
import puppeteer from 'puppeteer';
import { logger } from '@/lib/logger';

let browserInstance = null;

export async function getBrowser() {
  if (browserInstance && browserInstance.isConnected()) {
    logger.info('Reusing existing browser instance');
    return browserInstance;
  }
  
  logger.info('Launching new browser');
  
  browserInstance = await puppeteer.launch({
    headless: process.env.HEADLESS === 'true',
    slowMo: process.env.SLOWMO_SPEED,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu'
    ]
  });
  
  return browserInstance;
}

export async function closeBrowser() {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
    logger.info('Browser closed');
  }
}

export async function createPage() {
  const browser = await getBrowser();
  const page = await browser.newPage();
  
  await page.setViewport({ width: 1920, height: 1080 });
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );
  
  return page;
}