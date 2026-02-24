import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';

export async function registerPlayer(page, record, playerName) {


    await page.goto(process.env.TARGET_URL + selectors.checkProgram.programSearchPage);
    
    //search in selector
    await page.waitForSelector(selectors.checkProgram.programSearchField);
    await page.type(selectors.checkProgram.programSearchField, record.programName); 
    

    //click selector with the correct name
    await page.waitForSelector('a[href*="/programs/"]');

    const link = await page.evaluateHandle((name) => {
        const anchors = [...document.querySelectorAll('a[href*="/programs/"]')];
        return anchors.find(a => a.closest('tr')?.textContent.includes(name));
    }, record.programName);

    if (link) await link.click();

    //click on book attendee
    await page.waitForSelector('#book-attendee');
    await page.click('#book-attendee');

    //search for player to add
    await page.waitForSelector('.new-attendee');
    await new Promise(resolve => setTimeout(resolve, 500));//delay so click has a chance
    await page.click('.new-attendee');
    await page.focus('.new-attendee');
    await page.keyboard.type(playerName, { delay: 100 });
    await page.keyboard.press('Enter');

    //todo add code for textbox selection
    //ideas, search by date, then get the values attached to checkboxes, lowest is first, tick both for full day, morning for half (lowest number)

    //idea 2, number all ids 1-x, where 1 is day 1 class 1 and x is last day last class, then can do mod div functions to select the correct numbers
    //with a formula. eg test has 2 classses x 5 days of week x2 weeks so 20 classes, wed 08/04 morning would be class 5

    return "made it";
}