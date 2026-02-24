import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';

export async function checkProgram(page, programName) {

    try {

        await page.goto(process.env.TARGET_URL + selectors.checkProgram.programSearchPage);

        // Search
        await page.waitForSelector(selectors.checkProgram.programSearchField);
        await page.type(selectors.checkProgram.programSearchField, programName);
        await new Promise(resolve => setTimeout(resolve, 1000));
        let programExists = false;

        // Get data
        const programs = await page.$$eval(selectors.checkProgram.programTable, rows => 
            rows.map(row => {

                const cells = row.querySelectorAll('td');
                
                return {
                    name: cells[0]?.textContent?.trim() || ''
                };
            })
        );

        for (const program of programs) {
            if (program.name.toLowerCase() === programName.toLowerCase()) {
                programExists = true;
            }
        }
        
        return programExists;

    } catch (error) {
        logger.error('getPeople - Failed', { error: error.message });
    }

}

