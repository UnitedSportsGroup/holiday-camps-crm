import { logger } from '@/lib/logger';
import { selectors } from '@/config/selectors';
import { fieldMappings, fieldTransformers } from '@/config/mappings';
import { getPeople } from '@/app/actions/getPeople';
import path from 'path';

export async function matchData(page, record) {
    try {

        const searchEmail = record.playerDetails.emailAddress
        const peopleData = await getPeople(page, searchEmail);

        return peopleData


    } catch (error) {
        logger.error('SearchData - Failed', { error: error.message });
    }
}