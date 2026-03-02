import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { isoToddmmyyyy, toCapitalize } from '@/app/actions/helpers';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';

// This function finds a person and puts them into edit mode.

export async function editPerson(page, personName) {

    try {

        await page.waitForSelector(selectors.editPerson.navField);
        await page.type(selectors.editPerson.navField, personName, { delay: 100 });

        const hasResults = await page.$$eval('.typeahead.dropdown-menu li', items => items.length > 0);

        if (!hasResults) {
            console.log("User Doesn't Exist");
            return {
                success: false,
                message: `Person - ${personName} not found`
            };
        }

        // Click first result and wait for navigation
        await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle2' }),
            page.keyboard.press('ArrowDown'), // Select first result
            page.keyboard.press('Enter')       // Confirm selection
        ]);
        await page.waitForSelector(selectors.editPerson.editButton);
        await page.click(selectors.editPerson.editButton);

        return {
            success: true,
            message: "Person Selected"
        };

    } catch (error) {
        logger.error('editPerson - Failed', { error: error.message });
        return {
                success: false,
                message: `Person - ${personName} not found` || error.message
            };
    }

}