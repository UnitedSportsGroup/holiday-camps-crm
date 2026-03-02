import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { editPerson } from '@/app/actions/editPerson';

export async function linkPerson(page, parentName, childName) {

    try {

        await editPerson(page, childName);
        await page.waitForSelector(selectors.linkPerson.existingContactButton);
        await page.click(selectors.linkPerson.existingContactButton);
        await page.waitForFunction((contactButton) => {
            const collapse = document.querySelector(contactButton);
            return collapse && collapse.getAttribute('aria-expanded') === 'true';
            },  { timeout: 5000 }, selectors.linkPerson.addContactButton
        );
        await page.waitForSelector(selectors.linkPerson.existingContactField, { visible: true });
        await page.type(selectors.linkPerson.existingContactField, parentName, { delay: 100 });  
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter'); 
        await new Promise(resolve => setTimeout(resolve, 1000));
        await page.waitForSelector(selectors.linkPerson.saveButton);
        await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }),
            page.click(selectors.linkPerson.saveButton)
        ]);

    } catch (error) {
        logger.error('linkPerson - Failed', { error: error.message });
    }

}