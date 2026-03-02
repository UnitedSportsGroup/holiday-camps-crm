import { logger } from '@/lib/logger';
import { browserManager } from '@/puppeteer/browserManager';
import { login } from '@/puppeteer/loginHandler';
import { matchData } from '@/app/actions/matchData';
import { createParent } from '@/app/actions/createParent';
import { createPlayer } from '@/app/actions/createPlayer';
import { registerPlayer } from '@/app/actions/registerPlayer';
import { applyFees } from '@/app/actions/applyFees';

export async function processRecords(records) {
  logger.info(`Processing ${records.length} records`);
  
  const results = {
    successful: [],
    failed: []
  };
  
  let page;
  let browser;
  
  try {
    browser = await browserManager.getBrowser();
    page = await browserManager.createPage(browser);
    await login(page);
    
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      
      try {
        logger.info(`Processing record ${i + 1}/${records.length}`);
        
        const processData = await matchData(page, record);
        let   status = true;
        console.log("Data: ", processData);
        if (processData.success) {
          if (!processData.matchData.parentExists) {
              console.log("Creating Parent");
              await createParent(page, record);
              console.log("Creating Player");
              await createPlayer(page, record, processData.matchData.parentName);
          }
              
          if (!processData.matchData.playerExists && processData.matchData.parentExists) {
              console.log("Creating Player");
              await createPlayer(page, record, processData.matchData.parentName);
          }

          if (processData.matchData.programExists) {
            const registerStatus = await registerPlayer(page, record, processData.matchData.playerName);
              if (registerStatus.success) {
                await applyFees(page, processData.matchData.playerName, record.programName);
              } else {
                console.error("Failed to register: ", processData.matchData.playerName);
              }
          } else {
              console.error("Program doesn't exist ", record.programName);
          }
        } else {
          throw new Error(processData.matchData.message);
        }
        
        results.successful.push({
          row: i + 1,
          data: record
        });
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        logger.error(`Failed to process record ${i + 1}`, {
          error: error.message,
          record
        });
        
        results.failed.push({
          row: i + 1,
          error: error.message,
          data: record
        });
      }
    }
    
  } catch (error) {
    logger.error('Fatal error during processing', { error: error.message });
    throw error;
  } finally {
    if (page) {
      await browserManager.closeBrowser(browser);
      logger.info('Page closed');
    }
  }
  
  logger.info('Processing complete', {
    successful: results.successful.length,
    failed: results.failed.length
  });
  
  return results;
}