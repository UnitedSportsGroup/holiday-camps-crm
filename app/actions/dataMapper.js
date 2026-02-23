'use server';

import { fieldMappings, fieldTransformers } from '@/config/mappings';
import { logger } from '@/lib/logger';

export async function mapData(rows) {
  logger.info(`Mapping ${rows.length} rows`);
  
  const mappedRows = rows.map((row, index) => {
    const mappedRow = {};
    
    // Map fields according to configuration
    Object.keys(row).forEach(key => {
      const mappedKey = fieldMappings[key] || key;
      let value = row[key];
      
      // Apply transformation if exists
      if (fieldTransformers[key]) {
        try {
          value = fieldTransformers[key](value);
        } catch (error) {
          logger.error(`Error transforming field ${key} in row ${index + 1}`, error);
        }
      }
      
      mappedRow[mappedKey] = value;
    });
    
    // Add metadata
    mappedRow._imported_at = new Date().toISOString();
    mappedRow._source = 'api_import';
    
    return mappedRow;
  });
  
  logger.info(`Successfully mapped ${mappedRows.length} rows`);
  return mappedRows;
}