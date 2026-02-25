import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import path from 'path';
import { createPerson } from '@/app/actions/createPerson';

export async function createParent(page, record) {

    const parts = record.playerDetails.parentName.split(' ');
    const firstName = parts[0];
    const lastName = parts[parts.length - 1];

    const person = {
       firstName: firstName,
       lastName: lastName,
       systemAccess: '1', //Standard User
       email: record.playerDetails.emailAddress,
       phoneNumber: record.playerDetails.phoneNumber,
       street: record.playerDetails.street,
       suburb: record.playerDetails.suburb,
       city: record.playerDetails.city,
       postCode: record.playerDetails.postCode
    }
    
    await createPerson(page, person);

}