import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { isoToddmmyyyy, toCapitalize } from '@/app/actions/utilities';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';


export async function createPerson(page, person) {

    const checkGender = await fetch(`https://api.genderize.io?name=${person.firstName}`);
    const genderResponse = await checkGender.json();
    const gender = toCapitalize(genderResponse.gender) || 'Male';
    const dob = isoToddmmyyyy(person.dateOfBirth);

    try {

        await page.goto(process.env.TARGET_URL + selectors.createPerson.personPage);
        console.log("0000");
        await page.waitForSelector(selectors.createPerson.firstName);
        console.log("1");
        await page.type(selectors.createPerson.firstName, person.firstName);
        console.log("2");
        await page.type(selectors.createPerson.lastName, person.lastName);
        console.log("3");
        await page.select(selectors.createPerson.systemAccess, person.systemAccess);
        console.log("4");
        await page.type(selectors.createPerson.email, person?.email || '');
        await page.type(selectors.createPerson.phoneNumber, person.phoneNumber || '');
        console.log("5");
        await page.select(selectors.createPerson.gender, gender);
        if (dob) {
            await page.click(selectors.createPerson.dateOfBirth);
            console.log("6");
            await page.type(selectors.createPerson.dateOfBirth, dob);
            console.log("7");
            await page.keyboard.press('Escape');
        }
        console.log("8");
        await page.waitForSelector(selectors.createPerson.street);
        console.log("9");
        await page.type(selectors.createPerson.street, person.street);
        console.log("10");
        await page.waitForSelector(selectors.createPerson.suburb);
        await page.type(selectors.createPerson.suburb, person.suburb);
        await page.waitForSelector(selectors.createPerson.city);
        await page.type(selectors.createPerson.city, person.city);
        await page.waitForSelector(selectors.createPerson.postCode);
        await page.type(selectors.createPerson.postCode, person.postCode);
        console.log("1");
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