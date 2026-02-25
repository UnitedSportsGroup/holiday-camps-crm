import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { editPerson } from '@/app/actions/editPerson';
import { isoToddmmyyyy, toCapitalize } from '@/app/actions/utilities';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';


export async function linkPerson(page, parentName, childName) {

    try {

        await editPerson(page, childName);
        await page.waitForSelector('#addExistingContact');
        await page.click('#addExistingContact');
        await page.waitForFunction(() => {
            const collapse = document.querySelector('#addContactCollapse');
            return collapse && collapse.getAttribute('aria-expanded') === 'true';
            }, { timeout: 5000 }
        );
        await page.waitForSelector('#existingContact', { visible: true });
        await page.type('#existingContact', parentName, { delay: 100 });  
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter'); 
        await new Promise(resolve => setTimeout(resolve, 1000));
        await page.waitForSelector('#saveButton');
        await page.click('#saveButton');

    } catch (error) {
        logger.error('createPerson - Failed', { error: error.message });
    }

}