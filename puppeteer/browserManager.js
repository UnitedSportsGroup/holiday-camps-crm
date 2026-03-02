// src/puppeteer/browserManager.js
import puppeteer from 'puppeteer';
import { logger } from '@/lib/logger';

class BrowserManager {

  async getBrowser() {
    logger.info('Launching new browser');
    
    const browser = await puppeteer.launch({
      headless: process.env.HEADLESS === 'true',
      slowMo: parseInt(process.env.SLOW_MO) || 0,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    });

    return browser;
  }

  async closeBrowser(browser) {
    if (!browser) return;

    const pid = browser.process()?.pid;

    try {
      await browser.close();
      logger.info('Browser closed');
    } catch (err) {
      logger.info(`Browser close failed: ${err.message}`);
    }

    if (pid) {
      try {
        process.kill(pid, 'SIGKILL');
        logger.info(`Force killed Chrome PID: ${pid}`);
      } catch (_) {
        // already gone, ignore
      }
    }
  }

  async createPage(browser) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    return page;
  }

}

export const browserManager = new BrowserManager();