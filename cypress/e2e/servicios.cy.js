describe('Servicios - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.visit('/servicios')
    })

    it('✅ muestra la sección y el título principal', () => {
        cy.get('[data-cy="servicios-section"]').should('be.visible')
        cy.get('[data-cy="servicios-title"]').should('be.visible').and('contain', 'Educativa')
    })

    it('✅ muestra las 8 tarjetas de servicios', () => {
        cy.get('[data-cy="servicios-grid"]').children().should('have.length', 8)
    })

    it('✅ el modal está cerrado por defecto', () => {
        cy.get('[data-cy="servicio-modal"]').should('not.exist')
    })

    it('✅ al hacer clic en una tarjeta, abre el modal con la información correcta', () => {
        cy.get('[data-cy="servicio-titulo-0"]').invoke('text').then((tituloEsperado) => {
            cy.get('[data-cy="servicio-card-0"]').click()

            cy.get('[data-cy="servicio-modal"]').should('be.visible')
            cy.get('[data-cy="servicio-modal-titulo"]').should('contain', tituloEsperado)
        })
    })

    it('✅ el modal muestra la descripción y los 4 detalles del servicio', () => {
        cy.get('[data-cy="servicio-card-0"]').click()

        cy.get('[data-cy="servicio-modal-descripcion"]').should('be.visible')
        // Se selecciona solo los <p> dentro de cada <div> de detalle,
        // excluyendo el <p> de la etiqueta "Unidades y Competencias clave:"
        cy.get('[data-cy="servicio-modal-detalles"] > div p').should('have.length', 4)
    })

    it('✅ bloquea el scroll del body mientras el modal está abierto', () => {
        cy.get('[data-cy="servicio-card-0"]').click()
        cy.get('body').should('have.css', 'overflow', 'hidden')
    })

    it('✅ cierra el modal al hacer clic en el botón "✕"', () => {
        cy.get('[data-cy="servicio-card-0"]').click()
        cy.get('[data-cy="servicio-modal"]').should('be.visible')

        cy.get('[data-cy="servicio-modal-close-btn"]').click()
        cy.get('[data-cy="servicio-modal"]').should('not.exist')
    })

    it('✅ cierra el modal al hacer clic en el botón "Regresar al menú"', () => {
        cy.get('[data-cy="servicio-card-0"]').click()
        cy.get('[data-cy="servicio-modal-return-btn"]').click()
        cy.get('[data-cy="servicio-modal"]').should('not.exist')
    })

    it('✅ cierra el modal al hacer clic fuera de él (backdrop)', () => {
        cy.get('[data-cy="servicio-card-0"]').click()
        cy.get('[data-cy="servicio-modal-backdrop"]').click({ force: true })
        cy.get('[data-cy="servicio-modal"]').should('not.exist')
    })

    it('✅ restaura el scroll del body al cerrar el modal', () => {
        cy.get('[data-cy="servicio-card-0"]').click()
        cy.get('[data-cy="servicio-modal-close-btn"]').click()
        cy.get('body').should('have.css', 'overflow', 'visible')
    })

    it('✅ cada tarjeta abre el modal con su propio título correspondiente', () => {
        for (let i = 0; i < 8; i++) {
            cy.get(`[data-cy="servicio-titulo-${i}"]`).invoke('text').then((tituloEsperado) => {
                cy.get(`[data-cy="servicio-card-${i}"]`).click()
                cy.get('[data-cy="servicio-modal-titulo"]').should('contain', tituloEsperado)
                cy.get('[data-cy="servicio-modal-close-btn"]').click()
            })
        }
    })

})