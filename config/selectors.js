import { checkPeople } from "@/app/actions/checkPeople";

// CSS selectors for the target web application you're automating
export const selectors = {
  login: {
    usernameField: '#login-email',
    passwordField: 'input[name="password"]',
    submitButton: 'button.btn-signin',
    dashboardIndicator: '.dashboard'
  },
  
  checkPeople: {
    // Navigation
    emailSearchPage: '/people/preset/all-all_emails',
    emailSearchField: '#peopleTable_filter input[type="search"]',
    peopleTable: '#peopleTable tbody tr',
    
  },

  checkProgram: {
    programSearchPage: '/programs',
    programSearchField: '#program-table_filter input[type="search"]',
    programTable: '#program-table tbody tr',

  },

  createPerson: {
    personPage: '/people/new',
    firstName: '#firstName',
    lastName: '#lastName',
    systemAccess: '#role',
    email: 'input[name="person[email]"]',
    sendEmail: 'input[name="emailLogin"]',
    phoneNumber: 'input[name="person[phone]"]',
    dateOfBirth: 'input.pick-date:nth-of-type(1)',
    gender: 'select[name="person[gender]"]',
    street: 'input[name="person[street]"]',
    suburb: 'input[name="person[suburb]"]',
    city: 'input[name="person[city]"]',
    postCode: 'input[name="person[postCode]"]',
    saveButton: '#saveButton'
  },

  editPerson: {
    navField: '#navbar-search',
    editButton: '#editButton'
  },

  linkPerson: {
    addContactButton: '#addExistingContact',
    editButton: '#editButton'
  },

  linkPerson: {
    existingContactButton: '#addExistingContact',
    addContactButton: '#addContactCollapse',
    existingContactField: '#existingContact',
    saveButton: '#saveButton'
  },

  registerPlayer: {
    programTable: '#program-table tbody tr td a',
    bookAttendeeButton: '#book-attendee',
    attendeeField: 'input.form-control.new-attendee',
    createAttendeeButton: 'button.btn.btn-info[type="submit"]',
    cancelButton: 'button.btn.btn-secondary.btn-default[type="button"]',
    sendEmailCheckbox: 'input[name="emailFee"]',
    paymentCancelButton: '#payment-form .btn-default[data-dismiss="modal"]',
    paymentForm: '#payment-form',
    tableCheckbox: 'table.select-dates input.date-checkbox',
    tableDates: 'table.select-dates tbody tr',
    dateCheckbox: 'input.date-checkbox'
  },

  applyFees: {
    feesTab: '#feesTab',
    feesTabActive: '#fees.active'
  }
};