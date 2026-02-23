// Remove 'use server' directive
import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';

export async function fillForm(page, record) {
  try {
    logger.info('Filling form for record', { record });
    
    // Navigate to new record form
    const newRecordButton = await page.$(selectors.dataEntry.newRecordButton);
    if (newRecordButton) {
      await newRecordButton.click();
      await page.waitForTimeout(1000);
    }
    
    // Fill each field
    for (const [jsonField, selectorKey] of Object.entries(fieldMappings)) {
      let value = record[jsonField];
      
      if (value === undefined || value === null) {
        continue;
      }
      
      if (fieldTransformers[jsonField]) {
        value = fieldTransformers[jsonField](value);
      }
      
      const selector = selectors.dataEntry[selectorKey];
      
      if (!selector) {
        logger.warn(`No selector found for ${selectorKey}`);
        continue;
      }
      
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        
        const fieldType = await page.$eval(selector, el => el.tagName.toLowerCase());
        
        if (fieldType === 'select') {
          await page.select(selector, value.toString());
        } else if (fieldType === 'textarea' || fieldType === 'input') {
          await page.click(selector, { clickCount: 3 });
          await page.keyboard.press('Backspace');
          await page.type(selector, value.toString(), { delay: 50 });
        }
        
        logger.info(`Filled ${jsonField}`, { value });
        
      } catch (error) {
        logger.error(`Failed to fill ${jsonField}`, { error: error.message });
        throw error;
      }
    }
    
    await page.click(selectors.dataEntry.saveButton);
    
    try {
      await page.waitForSelector(selectors.dataEntry.successMessage, { timeout: 5000 });
      logger.info('Form submitted successfully');
      return { success: true };
    } catch {
      const errorElement = await page.$(selectors.dataEntry.errorMessage);
      if (errorElement) {
        const errorText = await page.evaluate(el => el.textContent, errorElement);
        throw new Error(`Form submission failed: ${errorText}`);
      }
      throw new Error('Form submission timeout');
    }
    
  } catch (error) {
    logger.error('Form filling failed', { error: error.message });
    
    if (process.env.SCREENSHOT_ON_ERROR === 'true') {
      const screenshotPath = path.join(
        process.cwd(),
        'screenshots',
        `error-${Date.now()}.png`
      );
      await page.screenshot({ path: screenshotPath, fullPage: true });
      logger.info('Error screenshot saved', { path: screenshotPath });
    }
    
    throw error;
  }
}