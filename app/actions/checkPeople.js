import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';

export async function checkPeople(page, email) {
    try {

        await page.goto(process.env.TARGET_URL + selectors.checkPeople.emailSearchPage);

        // Search
        await page.waitForSelector(selectors.checkPeople.emailSearchField);
        await page.type(selectors.checkPeople.emailSearchField, email);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Get data
        const people = await page.$$eval(selectors.checkPeople.peopleTable, rows => 
            rows.map(row => {

                const cells = row.querySelectorAll('td');
               
                return {
                   name: cells[0]?.textContent?.trim() || '',
                   email: cells[1]?.textContent?.trim() || '',
                };
            })
        );

        return people;

    } catch (error) {
        logger.error('checkPeople - Failed', { error: error.message });
        return { }
    }

}