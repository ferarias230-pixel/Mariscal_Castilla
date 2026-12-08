describe('WhatsappButton - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.visit('/')
    })

    it('✅ el botón de WhatsApp es visible', () => {
        cy.get('[data-cy="whatsapp-btn"]').should('be.visible')
    })

    it('✅ tiene el enlace correcto con número y mensaje predefinido', () => {
        const numeroEsperado = '51987654321'
        const mensajeEsperado = '¡Hola! Estoy interesado en sus servicios.'
        const linkEsperado = `https://wa.me/${numeroEsperado}?text=${encodeURIComponent(mensajeEsperado)}`

        cy.get('[data-cy="whatsapp-btn"]')
            .should('have.attr', 'href', linkEsperado)
    })

    it('✅ abre en una pestaña nueva de forma segura', () => {
        cy.get('[data-cy="whatsapp-btn"]')
            .should('have.attr', 'target', '_blank')
            .and('have.attr', 'rel', 'noopener noreferrer')
    })

    it('✅ el botón permanece visible en distintas páginas (fixed)', () => {
        cy.get('[data-cy="whatsapp-btn"]').should('be.visible')
        cy.visit('/nosotros')
        cy.get('[data-cy="whatsapp-btn"]').should('be.visible')
        cy.visit('/contactanos')
        cy.get('[data-cy="whatsapp-btn"]').should('be.visible')
    })

    it('✅ permanece visible al hacer scroll (posición fixed)', () => {
        cy.scrollTo('bottom')
        cy.get('[data-cy="whatsapp-btn"]').should('be.visible')
    })

})