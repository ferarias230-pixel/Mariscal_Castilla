Cypress.Commands.add('login', (email, password) => {
  // Sembramos el usuario en localStorage ANTES de visitar /login,
  // porque Login.jsx valida las credenciales contra localStorage.getItem('users')
  cy.fixture('users').then((users) => {
    const existingUsers = [users.validUser]
    window.localStorage.setItem('users', JSON.stringify(existingUsers))
  })

  cy.visit('/login')
  cy.get('[data-cy="email-input"]').clear().type(email)
  cy.get('[data-cy="password-input"]').clear().type(password)
  cy.get('[data-cy="submit-btn"]').click()
})