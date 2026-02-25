import { logger } from '@/lib/logger';
import { createPage } from '@/puppeteer/browserManager';
import { login } from '@/puppeteer/loginHandler';
import { matchData } from '@/app/actions/matchData';
import { createParent } from '@/app/actions/createParent';
import { createPlayer } from '@/app/actions/createPlayer';
import { registerPlayer } from '@/app/actions/registerPlayer';

export async function processRecords(records) {
  logger.info(`Processing ${records.length} records`);
  
  const results = {
    successful: [],
    failed: []
  };
  
  let page;
  
  try {
    page = await createPage();
    await login(page);
    
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      
      try {
        logger.info(`Processing record ${i + 1}/${records.length}`);
        
        const processData = await matchData(page, record);
        console.log("Data: ", processData);

        if (!processData.parentExists) {
            console.log("Creating Parent");
            await createParent(page, record);
            console.log("Creating Player");
            await createPlayer(page, record, processData.parentName);
        }
            
        if (!processData.playerExists && processData.parentExists) {
            console.log("Creating Player");
            await createPlayer(page, record, processData.parentName);
        }

        if (processData.programExists) {
            await registerPlayer(page, record, processData.playerName);
        } else {
            console.error("Program doesn't exist ", record.programName);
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
      await page.close();
    }
  }
  
  logger.info('Processing complete', {
    successful: results.successful.length,
    failed: results.failed.length
  });
  
  return results;
}