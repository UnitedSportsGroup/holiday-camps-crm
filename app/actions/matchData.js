import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import { checkPeople } from '@/app/actions/checkPeople';
import { checkProgram } from '@/app/actions/checkProgram';
import path from 'path';

export async function matchData(page, record) {
    try {

        const searchEmail = record.playerDetails.emailAddress;
        const programName = record.programName;
        const programExists = await checkProgram(page, programName);
        const peopleData = await checkPeople(page, searchEmail);
        let playerName = record.playerDetails.playerName;
        let parentName = record.playerDetails.parentName;   
        let parentExists = false;
        let playerExists = false;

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
        
        return {
            success: true,
            message: "Matching Complete",
            matchData: {
                programExists: programExists,
                parentName: parentName,
                parentExists: parentExists,
                playerName: playerName,
                playerExists: playerExists
            }
        }

    } catch (error) {
        logger.error('SearchData - Failed', { error: error.message });

        return {
            success: false,
            message: error.message || 'Match Data Failed'
        }
    }
}