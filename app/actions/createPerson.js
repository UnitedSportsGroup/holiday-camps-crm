import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { isoToddmmyyyy, toCapitalize } from '@/app/actions/helpers';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';


export async function createPerson(page, person) {

    const checkGender = await fetch(`https://api.genderize.io?name=${person.firstName}`);
    const genderResponse = await checkGender.json();
    const gender = toCapitalize(genderResponse.gender) || 'Male';
    const dob = isoToddmmyyyy(person.dateOfBirth);

    try {

        await page.goto(process.env.TARGET_URL + selectors.createPerson.personPage);
        await page.waitForSelector(selectors.createPerson.firstName);
        await page.type(selectors.createPerson.firstName, person.firstName);
        await page.type(selectors.createPerson.lastName, person.lastName);
        await page.select(selectors.createPerson.systemAccess, person.systemAccess);
        await page.type(selectors.createPerson.email, person?.email || '');
        await page.$eval(selectors.createPerson.sendEmail, el => el.checked = false);
        await page.type(selectors.createPerson.phoneNumber, person.phoneNumber || '');
        await page.select(selectors.createPerson.gender, gender);
        if (dob) {
            await page.click(selectors.createPerson.dateOfBirth);
            await page.type(selectors.createPerson.dateOfBirth, dob);
            await page.keyboard.press('Escape');
        }
        await page.waitForSelector(selectors.createPerson.street);
        await page.type(selectors.createPerson.street, person.street);
        await page.waitForSelector(selectors.createPerson.suburb);
        await page.type(selectors.createPerson.suburb, person.suburb);
        await page.waitForSelector(selectors.createPerson.city);
        await page.type(selectors.createPerson.city, person.city);
        await page.waitForSelector(selectors.createPerson.postCode);
        await page.type(selectors.createPerson.postCode, person.postCode);
        //Save
        await new Promise(resolve => setTimeout(resolve, 1000));
        await Promise.all([
            await page.waitForSelector(selectors.createPerson.saveButton),
            await page.click(selectors.createPerson.saveButton)
        ]);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
    } catch (error) {
        logger.error('createPerson - Failed', { error: error.message });
    }

}