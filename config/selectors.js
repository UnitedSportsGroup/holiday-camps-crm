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

  }
};