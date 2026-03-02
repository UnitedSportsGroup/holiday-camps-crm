import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import { editPerson } from '@/app/actions/editPerson';
import { isoToddmmyyyy } from '@/app/actions/helpers';
import path from 'path';

async function selectFeesTab(page) {
  try {
    // Check if fees tab exists
    const feesTab = await page.$(selectors.applyFees.feesTab);
    
    if (!feesTab) {
      console.log('Fees tab does not exist');
      return false;
    }
    
    // Check if it's visible (not display:none or visibility:hidden)
    const isVisible = await page.$eval(selectors.applyFees.feesTab, el => {
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && 
             style.visibility !== 'hidden' && 
             el.offsetParent !== null;
    });
    
    if (!isVisible) {
      console.log('Fees tab exists but is hidden');
      return false;
    }
    
    // Click the fees tab
    await page.click(selectors.applyFees.feesTab);
    
    // Wait for tab content to load
    await page.waitForSelector(selectors.applyFees.feesTabActive, { timeout: 5000 });
    
    console.log('Fees tab selected');
    return true;
    
  } catch (error) {
    console.error('Error selecting fees tab:', error.message);
    return false;
  }
}

async function applyPayments(page, programName) {
  try {
    // Find all rows with matching program name
    const buttonValues = await page.$$eval('#feesTable tbody tr', (rows, targetProgram) => {
      const matchingRows = rows.filter(row => {
        const nameLink = row.querySelector('a[href^="/fees"]');
        return nameLink && nameLink.textContent.includes(targetProgram);
      });
      
      // Get the button values from matching rows
      return matchingRows.map(row => {
        const button = row.querySelector('button.add-transaction');
        return button ? button.value : null;
      }).filter(val => val !== null);
    }, programName);
    
    console.log(`Found ${buttonValues.length} outstanding payments for ${programName}`);
    
    if (buttonValues.length === 0) {
      console.log('No outstanding payments found');
      return { success: true, processed: 0 };
    }
    
    // Process each payment
    for (let i = 0; i < buttonValues.length; i++) {
      const buttonValue = buttonValues[i];
      console.log(`Processing payment ${i + 1}/${buttonValues.length}, value: ${buttonValue}`);
      
      // Click the button
      await page.click(`button.add-transaction[value="${buttonValue}"]`);
      
      // Wait for modal to appear
      await page.waitForSelector('.modal-body', { visible: true, timeout: 5000 });
      
      // Fill payment form
      await fillPaymentModal(page);
      
      // Submit and wait for modal to close
      await page.click('.modal button[type="submit"]'); // Adjust selector for actual submit button
      await page.waitForSelector('.modal-body', { hidden: true, timeout: 5000 });
      
      // Small delay between payments
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log(`Processed ${buttonValues.length} payments`);
    return { success: true, processed: buttonValues.length };
    
  } catch (error) {
    console.error('Failed to apply payments:', error.message);
    throw error;
  }
}

async function fillPaymentModal(page) {
  // Select payment method (Cash = 1)
  await page.select('select[name="method"]', '0'); // Cash
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Amount is pre-filled, leave it
  
  // Set payment date to today
  const today = new Date();
  const displayDate = isoToddmmyyyy(today);

  // Fill the visible date picker
  await page.waitForSelector('.hide-gateway', { visible: true, timeout: 5000 });

  // Use the more specific selector scoped to hide-gateway
  await page.waitForSelector('.hide-gateway input.pick-date', { visible: true, timeout: 5000 });
  await page.$eval('.hide-gateway input.pick-date', el => el.value = '');
  await page.click('.hide-gateway input.pick-date');
  await page.type('.hide-gateway input.pick-date', displayDate);
  await page.keyboard.press('Escape');
  await new Promise(resolve => setTimeout(resolve, 500));

  await page.waitForSelector('.hide-gateway input[name="notes"]', { visible: true });
  await page.type('.hide-gateway input[name="notes"]', 'Payment via Shopify automation');
  
  console.log(`Filled payment form with date: ${displayDate}`);
}

export async function applyFees(page, playerName, programName, programDate) {
    try {
        console.log("applying Fees");
        const playerStatus = await editPerson(page, playerName);

        if (playerStatus.success) {

            const feesTabSelected = await selectFeesTab(page);
            if (feesTabSelected) {
                await applyPayments(page, programName);
            } else {
              console.log('Skipping fees - tab not available');
            }

        } else {
            throw new Error(playerStatus.message);
        }

    } catch (error) {
        console.log("error applying Fees", error.message);

    }
}