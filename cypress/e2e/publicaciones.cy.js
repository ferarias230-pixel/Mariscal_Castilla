describe('Publicaciones - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.visit('/') // ajusta esta ruta si Publicaciones vive en otra página
    })

    it('✅ muestra la sección y el título de bienvenida', () => {
        cy.get('[data-cy="publicaciones-section"]').should('be.visible')
        cy.get('[data-cy="publicaciones-title"]').should('contain', 'Mariscal Castilla')
    })

    it('✅ muestra el bloque de ubicación institucional', () => {
        cy.get('[data-cy="publicaciones-ubicacion"]')
            .should('be.visible')
            .and('contain', 'El Tambo - Huancayo, Junín')
    })

    it('✅ muestra la frase destacada institucional', () => {
        cy.get('[data-cy="publicaciones-frase-destacada"]')
            .should('be.visible')
            .and('contain', 'Formando los líderes del mañana')
    })

    it('✅ muestra las 4 tarjetas de pilares educativos', () => {
        cy.get('[data-cy="pilares-grid"]').children().should('have.length', 4)
    })

    it('✅ cada tarjeta muestra su título y etiqueta correctos', () => {
        cy.get('[data-cy="pilar-titulo-0"]').should('contain', 'NIVEL INICIAL')
        cy.get('[data-cy="pilar-tag-0"]').should('contain', 'Académico')

        cy.get('[data-cy="pilar-titulo-1"]').should('contain', 'NIVEL PRIMARIA')
        cy.get('[data-cy="pilar-tag-1"]').should('contain', 'Modalidad')

        cy.get('[data-cy="pilar-titulo-2"]').should('contain', 'NIVEL SECUNDARIA')
        cy.get('[data-cy="pilar-tag-2"]').should('contain', 'Formación')

        cy.get('[data-cy="pilar-titulo-3"]').should('contain', 'MODALIDAD CEBA')
        cy.get('[data-cy="pilar-tag-3"]').should('contain', 'Convivencia')
    })

    it('✅ el modal está cerrado por defecto', () => {
        cy.get('[data-cy="pilar-modal"]').should('not.exist')
    })

    it('✅ al hacer clic en una tarjeta, abre el modal con la información correcta', () => {
        cy.get('[data-cy="pilar-card-0"]').click()

        cy.get('[data-cy="pilar-modal"]').should('be.visible')
        cy.get('[data-cy="pilar-modal-titulo"]').should('contain', 'NIVEL INICIAL')
        cy.get('[data-cy="pilar-modal-tag"]').should('contain', 'Académico')
        cy.get('[data-cy="pilar-modal-contenido"]').should('be.visible')
    })

    it('✅ cierra el modal al hacer clic en el botón "✕"', () => {
        cy.get('[data-cy="pilar-card-0"]').click()
        cy.get('[data-cy="pilar-modal"]').should('be.visible')

        cy.get('[data-cy="pilar-modal-close-btn"]').click()
        cy.get('[data-cy="pilar-modal"]').should('not.exist')
    })

    it('✅ cierra el modal al hacer clic en "Regresar al Inicio"', () => {
        cy.get('[data-cy="pilar-card-0"]').click()
        cy.get('[data-cy="pilar-modal-return-btn"]').click()
        cy.get('[data-cy="pilar-modal"]').should('not.exist')
    })

    it('✅ cierra el modal al hacer clic fuera de él (backdrop)', () => {
        cy.get('[data-cy="pilar-card-0"]').click()
        cy.get('[data-cy="pilar-modal-backdrop"]').click({ force: true })
        cy.get('[data-cy="pilar-modal"]').should('not.exist')
    })

    it('✅ cada tarjeta abre el modal con su propio contenido correspondiente', () => {
        for (let i = 0; i < 4; i++) {
            cy.get(`[data-cy="pilar-titulo-${i}"]`).invoke('text').then((tituloEsperado) => {
                cy.get(`[data-cy="pilar-card-${i}"]`).click()
                cy.get('[data-cy="pilar-modal-titulo"]').should('contain', tituloEsperado)
                cy.get('[data-cy="pilar-modal-close-btn"]').click()
            })
        }
    })

})