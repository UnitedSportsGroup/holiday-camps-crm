import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import { getPeople } from '@/app/actions/getPeople';
import path from 'path';

export async function matchData(page, record) {
    try {

        const searchEmail = record.playerDetails.emailAddress;
        const peopleData = await getPeople(page, searchEmail);
        let playerName = record.playerDetails.playerName;
        let parentName = record.playerDetails.parentName;   
        let parentExists = false;
        let playerExists = false;
        let programExists = true;

        if (programExists) {
            for (const person of peopleData) {
                if (person.name.toLowerCase() === parentName.toLowerCase()) {
                    parentExists = true;
                    parentName = person.name;
                }
                if (person.name.toLowerCase() === playerName.toLowerCase()) {
                    playerExists = true;
                    playerName = person.name;
                }
            }
        } 
        
        return {
            programExists: programExists,
            parentName: parentName,
            parentExists: parentExists,
            playerName: playerName,
            playerExists: playerExists
        }

    } catch (error) {
        logger.error('SearchData - Failed', { error: error.message });
    }
}