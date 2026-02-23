import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';

export async function getPeople(page, email) {
    try {

        await page.goto(process.env.TARGET_URL + selectors.searchData.emailSearchPage);

        // Search
        await page.waitForSelector(selectors.searchData.emailSearchField);
        await page.type(selectors.searchData.emailSearchField, email);
        await new Promise(resolve => setTimeout(resolve, 10000));
        
        // Get data
        const people = await page.$$eval('#peopleTable tbody tr', rows => 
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
        logger.error('getPeople - Failed', { error: error.message });
    }

}