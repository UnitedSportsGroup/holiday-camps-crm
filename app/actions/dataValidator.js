// Remove 'use server' directive
import { requiredFields } from '@/config/mappings';

export async function validateData(rows) {
  const errors = [];
  const validRows = [];
  
  rows.forEach((row, index) => {
    const rowErrors = [];
    
    requiredFields.forEach(field => {
      const value = getNestedValue(row, field);

      if (value === undefined || value === null || value === '') {
        rowErrors.push(`Missing required field: ${field}`);
      }
    });
    
    const email = getNestedValue(row, 'playerDetails.emailAddress');
    if (email && !isValidEmail(email)) {
      rowErrors.push('Invalid email format in playerDetails.emailAddress');
    }
    
    if (rowErrors.length > 0) {
      errors.push({
        row: index + 1,
        errors: rowErrors,
        data: row
      });
    } else {
      validRows.push(row);
    }
  });
  
  return {
    valid: validRows,
    invalid: errors,
    summary: {
      total: rows.length,
      valid: validRows.length,
      invalid: errors.length
    }
  };
}

function getNestedValue(obj, path) {
  return path.split('.').reduce((current, key) => {
    return current?.[key];
  }, obj);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}