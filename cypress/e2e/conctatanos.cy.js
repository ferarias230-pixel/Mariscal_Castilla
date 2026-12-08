describe('Contactanos - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.visit('/contactanos')
    })

    it('✅ muestra la sección de contacto', () => {
        cy.get('[data-cy="contact-section"]').should('be.visible')
    })

    it('✅ muestra el número de teléfono correcto', () => {
        cy.get('[data-cy="contact-phone"]')
            .should('be.visible')
            .and('contain', '252531')
    })

    it('✅ muestra el correo electrónico correcto', () => {
        cy.get('[data-cy="contact-email"]')
            .should('be.visible')
            .and('contain', 'iemariscalcastilla@hotmail.com')
    })

    it('✅ el enlace a Identicole (MINEDU) abre en una pestaña nueva con la URL correcta', () => {
        cy.get('[data-cy="minedu-link"]')
            .should('be.visible')
            .and('have.attr', 'href', 'https://identicole.minedu.gob.pe/colegio/03725990')
            .and('have.attr', 'target', '_blank')
            .and('have.attr', 'rel', 'noopener noreferrer')
    })

    it('✅ muestra la dirección de la sede principal', () => {
        cy.get('[data-cy="address-principal"]')
            .should('be.visible')
            .and('contain', 'Calle Arequipa cuadra 9 S/N, El Tambo')
    })

    it('✅ muestra la dirección de la sede alterna', () => {
        cy.get('[data-cy="address-alterna"]')
            .should('be.visible')
            .and('contain', 'La Victoria 295, Huancayo 12004')
    })

    it('✅ el mapa de Google Maps está presente y apunta a la URL esperada', () => {
        cy.get('[data-cy="map-iframe"]')
            .should('exist')
            .and('have.attr', 'src')
            .and('include', 'google.com/maps/embed')
    })

    it('✅ el botón "Abrir Ruta en Navegador" llama a window.open con la URL correcta', () => {
        cy.window().then((win) => {
            cy.stub(win, 'open').as('windowOpen')
        })

        cy.get('[data-cy="route-btn"]').should('be.visible').click()

        cy.get('@windowOpen').should(
            'have.been.calledWith',
            'https://maps.app.goo.gl/ud28w3h5wf465aTQ9',
            '_blank'
        )
    })

})