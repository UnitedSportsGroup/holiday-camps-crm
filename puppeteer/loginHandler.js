import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import fs from 'fs';
import path from 'path';

const cookiesPath = path.join(process.cwd(), 'cookies', 'session.json');

export async function login(page) {
  try {
    logger.info('Starting login to target application');
    
    // Try loading saved cookies
    if (await loadCookies(page)) {
      await page.goto(`${process.env.TARGET_URL}/login`);
      
      const isLoggedIn = await page.$(selectors.login.dashboardIndicator);
      if (isLoggedIn) {
        logger.info('Using saved session');
        return true;
      }
    }
    
    // Fresh login
    await page.goto(`${process.env.TARGET_URL}/login`);
    
    await page.type(selectors.login.usernameField, process.env.TARGET_USERNAME, { delay: 50 });
    await page.waitForSelector(selectors.login.passwordField);
    await page.type(selectors.login.passwordField, process.env.TARGET_PASSWORD, { delay: 50 });
    
    await Promise.all([
      page.waitForNavigation(),
      page.click(selectors.login.submitButton)
    ]);
    
    await page.waitForSelector(selectors.login.dashboardIndicator);
    
    logger.info('Login successful');
    await saveCookies(page);
    
    return true;
  } catch (error) {
    logger.error('Login failed', { error: error.message });
    throw error;
  }
}

async function saveCookies(page) {
  const cookies = await page.cookies();
  const dir = path.dirname(cookiesPath);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(cookiesPath, JSON.stringify(cookies, null, 2));
}

async function loadCookies(page) {
  if (!fs.existsSync(cookiesPath)) return false;
  
  try {
    const cookies = JSON.parse(fs.readFileSync(cookiesPath, 'utf8'));
    await page.setCookie(...cookies);
    return true;
  } catch {
    return false;
  }
}