describe('Login - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.fixture('users').as('users')
    })

    it('✅ login exitoso con credenciales válidas', function () {
        cy.login(this.users.validUser.email, this.users.validUser.password)
        cy.url().should('include', '/dashboard')
    })

    it('❌ no permite enviar con campos vacíos', () => {
        cy.visit('/login')
        cy.get('[data-cy="submit-btn"]').click()
        cy.url().should('include', '/login')
    })

    it('🔒 el campo contraseña está oculto por defecto', () => {
        cy.visit('/login')
        cy.get('[data-cy="password-input"]').should('have.attr', 'type', 'password')
    })

    it('🔒 el botón ojo alterna la visibilidad de la contraseña', () => {
        cy.visit('/login')
        cy.get('[data-cy="password-input"]').should('have.attr', 'type', 'password')
        cy.get('[data-cy="password-input"]').siblings('button').click()
        cy.get('[data-cy="password-input"]').should('have.attr', 'type', 'text')
    })

})
describe('🛡️ Seguridad - Inyección SQL', () => {

    const sqlPayloads = [
        "' OR '1'='1",
        "' OR 1=1--",
        "'; DROP TABLE users;--",
        "' UNION SELECT * FROM users--",
        "admin'--",
    ]

    sqlPayloads.forEach((payload) => {
        it('❌ debe rechazar payload en contraseña: ${payload}', () => {
            cy.visit('/login')

            // Email válido para que el form pueda enviarse
            cy.get('[data-cy="email-input"]').type('test@test.com')

            // El payload va en la contraseña
            cy.get('[data-cy="password-input"]').type(payload, { parseSpecialCharSequences: false })
            cy.get('[data-cy="submit-btn"]').click()

            // No debe redirigir al dashboard
            cy.url().should('include', '/login')

            // Debe mostrar error
            cy.get('[data-cy="error-message"]')
                .should('be.visible')
                .and('contain', 'Credenciales inválidas')
        })
    })

})