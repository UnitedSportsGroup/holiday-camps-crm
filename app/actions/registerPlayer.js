import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { isoToddmmyyyy } from '@/app/actions/utilities';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';

export async function registerPlayer(page, record, playerName) {

    try {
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


        /* Usage examples:
        await selectSession(page, '06/04/2026', 'morning');
        
        await selectSession(page, '14/04/2026', 'afternoon');
        */

        // Usage:
        await selectSessions(page, record);

        return { success: true };
        
    } catch (error) {
        return {
            success: false,
            message: error.message || 'Registration Failed'
        };
    }
}


async function selectSession(page, date, session) {
    await page.waitForSelector('table.select-dates input.date-checkbox', { timeout: 10000 });

    const result = await page.evaluate((date, session) => {
        const rows = document.querySelectorAll('table.select-dates tbody tr');

        // Debug: log all dates found in the table
        const foundDates = Array.from(rows).map(row => {
            const cells = row.querySelectorAll('td');
            return cells[1] ? cells[1].textContent.trim() : 'no cell';
        });

        for (const row of rows) {
            const cells = row.querySelectorAll('td');
            if (cells[1] && cells[1].textContent.trim() === date) {
                //assigning naming to index, indexes for boxes will start at 2 and go sequencially from there
                let cellIndex = 0;
                if (session === 'morning') {
                    cellIndex = 2;
                }
                if (session === 'afternoon'){
                    cellIndex = 3;
                }
                //insert extra time slots and namings here, continuing with cellindex 4

                //if 0 data entered was incorrect
                if (cellIndex === 0){
                    return { value: 'Session time entered incorrectly', session };
                }

                const checkbox = cells[cellIndex].querySelector('input.date-checkbox');
                return { value: checkbox ? checkbox.value : 'Timeslot not found', foundDates };
            }
        }
        return { value: 'Date not found', foundDates };
    }, date, session);

    if (result.value === 'Date not found' || result.value === 'Timeslot not found' || result.value === 'Session time entered incorrectly') {
        logger.error(`Could not find checkbox for ${date} ${session} ${result.value}`);
        throw new Error(`Could not find checkbox for ${date} ${session} ${result.value}`);
        
    }

    const checkbox = await page.$(`input.date-checkbox[value="${result.value}"]`);
    await checkbox.scrollIntoView();
    await checkbox.click();
}

async function selectSessions(page, record) {
    const date = isoToddmmyyyy(record.programDate); // '2025-06-15' -> '15/06/2025'
    const type = record.programType.toLowerCase(); 

    //assigning selection, full day needs to be as a or in all, and 1 for each session with its name
    if (type === 'morning' || type === 'full day') {
        await selectSession(page, date, 'morning');
    }
    if (type === 'afternoon' || type === 'full day') {
        await selectSession(page, date, 'afternoon');
    }
}

