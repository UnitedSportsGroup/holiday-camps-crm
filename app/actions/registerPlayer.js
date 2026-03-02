import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { isoToddmmyyyy } from '@/app/actions/helpers';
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
         await new Promise(resolve => setTimeout(resolve, 500));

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

        const sessionStatus = await selectSessions(page, record);

        if (sessionStatus.status === 'success') { 
            await page.waitForSelector('button.btn.btn-info[type="submit"]');
    
            await page.$eval('input[name="emailFee"]', el => {
                el.checked = false;
                el.dispatchEvent(new Event('change', { bubbles: true }));
            });

            const button = await page.evaluateHandle(() => {
                const buttons = [...document.querySelectorAll('button.btn.btn-info[type="submit"]')];
                return buttons.find(b => b.textContent.trim() === 'Book and Create Fee');
            });

            await button.click();
            // Wait for the new modal to appear
            await page.waitForSelector('#payment-form', { visible: true, timeout: 5000 });

            // Click cancel
            await page.click('#payment-form .btn-default[data-dismiss="modal"]');

            // Wait for it to close
            await page.waitForSelector('#payment-form', { hidden: true, timeout: 5000 });
            await new Promise(resolve => setTimeout(resolve, 500));
       } else {
            await page.waitForSelector('button.btn.btn-secondary.btn-default[type="button"]');
            await page.click('button.btn.btn-secondary.btn-default[type="button"]');
       }

        return { 
                 success: true,
                 message: `Registered ${playerName} successfully`
        };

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
                return { value: checkbox ? checkbox.value : 'Timeslot already booked', foundDates };
            }
        }
        return { value: 'Date not found', foundDates };
    }, date, session);

    if (result.value === 'Date not found' || result.value === 'Session time entered incorrectly') {
        logger.error(`Could not find checkbox for ${date} ${session} ${result.value}`);
        return {
            status: 'error', 
            message: `Could not find checkbox for ${date} ${session} ${result.value}`
        };     
    }

    if (!result.value === 'Timeslot already booked') { 
        const checkbox = await page.$(`input.date-checkbox[value="${result.value}"]`);
        await checkbox.scrollIntoView();
        await checkbox.click();
        return {
            status: 'success', 
            message: result.value
        };
    } else {
        logger.info(result.value);
        return {
            status: 'continue', 
            message: result.value
        };
    }
}

async function selectSessions(page, record) {
    const date = isoToddmmyyyy(record.programDate); // '2025-06-15' -> '15/06/2025'
    const type = record.programType.toLowerCase(); 
    let   session;

    //assigning selection, full day needs to be as a or in all, and 1 for each session with its name
    if (type === 'morning' || type === 'full day') {
        session = 'morning';
    }
    if (type === 'afternoon' || type === 'full day') {
        session = 'afternoon';
    }

    const sessionResult = await selectSession(page, date, session);
    if (sessionResult.status === 'error') {
        throw new Error(sessionResult.message);
    }
    return sessionResult;
}

