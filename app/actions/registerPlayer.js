import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { isoToddmmyyyy } from '@/app/actions/helpers';
import { waitForSelectorWithRetry } from '@/app/actions/helpers';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';

export async function registerPlayer(page, record, playerName) {

    try { 
        await page.goto(process.env.TARGET_URL + selectors.checkProgram.programSearchPage, { waitUntil: 'networkidle0', timeout: 10000 });

        //search in selector
        await page.waitForSelector(selectors.checkProgram.programSearchField, { 
            visible: true, 
            timeout: 10000 
        });
        await page.type(selectors.checkProgram.programSearchField, record.programName);

        //click selector with the correct name
        await page.waitForSelector(selectors.registerPlayer.programTable);
        await new Promise(resolve => setTimeout(resolve, 500));

        const clicked = await page.evaluate((name, selectorProgram) => {
        const anchors = [...document.querySelectorAll(selectorProgram)];
        const anchor = anchors.find(a => a.closest('tr')?.textContent.includes(name));
        if (anchor) {
            anchor.click();
            return true;
        }
        return false;
        }, record.programName, selectors.registerPlayer.programTable);

        if (!clicked) {
            throw new Error(`Program "${record.programName}" not found in table`);
        }

        // Wait for network to settle after the AJAX load
        await page.waitForNetworkIdle({ timeout: 10000 });

        //click on book attendee
        await page.waitForSelector(selectors.registerPlayer.bookAttendeeButton);
        //await page.click(selectors.registerPlayer.bookAttendeeButton);
        await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }).catch(() => {}),
            page.click(selectors.registerPlayer.bookAttendeeButton)
        ]);

        // Wait for the page to fully render after click
        await page.waitForNetworkIdle({ timeout: 10000 });
        await new Promise(resolve => setTimeout(resolve, 300));
       // await page.waitForSelector(selectors.registerPlayer.attendeeField, { timeout: 10000 });
        await waitForSelectorWithRetry(page, selectors.registerPlayer.attendeeField);
        await page.click(selectors.registerPlayer.attendeeField);
        await page.focus(selectors.registerPlayer.attendeeField);
        await page.keyboard.type(playerName, { delay: 100 });
        await page.keyboard.press('Enter');

        console.log("Creating Sessions");
        const sessionStatus = await selectSessions(page, record);

        if (sessionStatus.status === 'success') { 
            console.log("sessions created");
            await page.waitForSelector(selectors.registerPlayer.createAttendeeButton);
    
            await page.$eval(selectors.registerPlayer.sendEmailCheckbox, el => {
                el.checked = false;
                el.dispatchEvent(new Event('change', { bubbles: true }));
            });

            const button = await page.evaluateHandle((createButton) => {
                const buttons = [...document.querySelectorAll(createButton)];
                return buttons.find(b => b.textContent.trim() === 'Book and Create Fee');
            },selectors.registerPlayer.createAttendeeButton);

            await button.click();
            // Wait for the new modal to appear
            await page.waitForSelector(selectors.registerPlayer.paymentForm, { visible: true, timeout: 5000 });

            // Click cancel
            await page.click(selectors.registerPlayer.paymentCancelButton);

            // Wait for it to close
            await page.waitForSelector(selectors.registerPlayer.paymentForm, { hidden: true, timeout: 5000 });
            await new Promise(resolve => setTimeout(resolve, 500));
       } else {
            await page.waitForSelector(selectors.registerPlayer.cancelButton);
            await page.click(selectors.registerPlayer.cancelButton);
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
    await page.waitForSelector(selectors.registerPlayer.tableCheckbox, { timeout: 10000 });

    const result = await page.evaluate((date, session, table) => {
        const rows = document.querySelectorAll(table);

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
    }, date, session, selectors.registerPlayer.tableDates);

    if (result.value === 'Date not found' || result.value === 'Session time entered incorrectly') {
        logger.error(`Could not find checkbox for ${date} ${session} ${result.value}`);
        return {
            status: 'error', 
            message: `Could not find checkbox for ${date} ${session} ${result.value}`
        };     
    }

    if (result.value !== 'Timeslot already booked') { 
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
    let   sessionStatus = 'continue';
    let   sessionResult;

    //assigning selection, full day needs to be as a or in all, and 1 for each session with its name
    if ( type === 'full day') {
        sessionResult = await selectSession(page, date, 'morning');
        if (sessionResult.status !== 'continue') {
            sessionStatus = sessionResult.status;
        }
        sessionResult = await selectSession(page, date, 'afternoon');
    } else {
        sessionResult = await selectSession(page, date, type);
    }
    
    if (sessionResult.status !== 'continue') {
        sessionStatus = sessionResult.status;
    }

    if (sessionStatus === 'error') {
        throw new Error(sessionResult.message);
    }
    return sessionResult;
}

