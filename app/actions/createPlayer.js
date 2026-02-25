import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';
import { createPerson } from '@/app/actions/createPerson';
import { linkPerson } from '@/app/actions/linkPerson';

export async function createPlayer(page, record, parentName) {

    const parts = record.playerDetails.playerName.split(' ');
    const firstName = parts[0];
    const lastName = parts[parts.length - 1];
    const person = {
       firstName: firstName,
       lastName: lastName,
       systemAccess: '0', //no login
       dateOfBirth: record.playerDetails.dateOfBirth,
       street: record.playerDetails.street,
       suburb: record.playerDetails.suburb,
       city: record.playerDetails.city,
       postCode: record.playerDetails.postCode
    }
    
    await createPerson(page, person);
    console.log("Linking Player");
    await linkPerson(page, parentName, record.playerDetails.playerName);

}