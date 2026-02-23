// CSS selectors for the target web application you're automating
export const selectors = {
  login: {
    usernameField: '#login-email',
    passwordField: 'input[name="password"]',
    submitButton: 'button.btn-signin',
    dashboardIndicator: '.dashboard'
  },
  
  searchData: {
    // Navigation
    emailSearchPage: '/people/preset/all-all_emails',
    emailSearchField: '#peopleTable_filter input[type="search"]',
    successMessage: '.success-message',
    errorMessage: '.error-message',
    
    // Form fields - UPDATE THESE for your target app
    nameField: '#customer-name',
    emailField: '#email',
    phoneField: '#phone',
    dateField: '#appointment-date',
    amountField: '#amount',
    notesField: '#notes',
    statusDropdown: '#status',
    
    // Add more fields as needed
  }
};