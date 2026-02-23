// Maps incoming JSON fields to target app form fields
export const fieldMappings = {
  // incoming field → target selector
  'programName': 'programName',
  'programDate': 'programDate',
  'programType': 'programType',
  'playerDetails': {
       'playerName': 'playerName',
       'parentName': 'parentName',
       'dateOfBirth': 'dateOfBirth',
       'emailAddress': 'emailAddress',
       'address1': 'address1',
       'suburb': 'subsurb',
       'city': 'city',
       'postCode': 'postCode',
       'phoneNumber': 'phoneNumber'
  }
};

// Validation rules
export const requiredFields = ['playerDetails.emailAddress'];

// Field transformations before entering into forms
export const fieldTransformers = {
  'playerDetails.phoneNumber': (value) => value?.replace(/[^0-9]/g, ''),
  'programDate': (value) => {
    // Convert to format expected by target app
   const date = new Date(value);
   return date.toISOString().split('T')[0];
  }, 
  'playerDetails.dateOfBirth': (value) => {
    // Convert to format expected by target app
   const date = new Date(value);
   return date.toISOString().split('T')[0]; 
  }
};