describe('Información Institucional - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.visit('/informacion')
    })

    it('✅ muestra la sección y el título principal', () => {
        cy.get('[data-cy="info-section"]').should('be.visible')
        cy.get('[data-cy="info-title"]').should('be.visible').and('contain', 'Institucional')
    })

    it('✅ muestra las 3 pestañas de navegación', () => {
        cy.get('[data-cy="info-tabs"] button').should('have.length', 3)
    })

    it('✅ "Niveles de Estudio" está activo por defecto y muestra 2 tarjetas', () => {
        cy.get('[data-cy="tab-niveles"]').should('have.class', 'bg-white')
        cy.get('[data-cy="panel-niveles"]').should('be.visible')
        cy.get('[data-cy="nivel-card-0"]').should('be.visible')
        cy.get('[data-cy="nivel-card-1"]').should('be.visible')
    })

    it('✅ muestra los datos correctos de cada nivel educativo', () => {
        cy.get('[data-cy="nivel-grado-0"]').should('contain', 'Educación Secundaria Común')
        cy.get('[data-cy="nivel-grado-1"]').should('contain', 'Variante Técnica (EPT)')
    })

    it('✅ cambia a la pestaña "Plana Docente" y muestra su contenido', () => {
        cy.get('[data-cy="tab-docentes"]').click()

        cy.get('[data-cy="tab-docentes"]').should('have.class', 'bg-white')
        cy.get('[data-cy="panel-docentes"]').should('be.visible')
        cy.get('[data-cy="docentes-count"]').should('contain', '154')

        // El panel de niveles ya no debe estar presente
        cy.get('[data-cy="panel-niveles"]').should('not.exist')
    })

    it('✅ cambia a la pestaña "Cuerpo Directivo" y muestra las 4 tarjetas', () => {
        cy.get('[data-cy="tab-directiva"]').click()

        cy.get('[data-cy="tab-directiva"]').should('have.class', 'bg-white')
        cy.get('[data-cy="panel-directiva"]').should('be.visible')

        for (let i = 0; i < 4; i++) {
            cy.get(`[data-cy="directiva-card-${i}"]`).should('be.visible')
        }
    })

    it('✅ muestra correctamente el nombre y cargo del Director General', () => {
        cy.get('[data-cy="tab-directiva"]').click()
        cy.get('[data-cy="directiva-cargo-0"]').should('contain', 'Director General')
        cy.get('[data-cy="directiva-nombre-0"]').should('contain', 'Walter Orlando Lazo Reyes')
    })

    it('✅ permite navegar libremente entre las 3 pestañas sin errores', () => {
        cy.get('[data-cy="tab-docentes"]').click()
        cy.get('[data-cy="panel-docentes"]').should('be.visible')

        cy.get('[data-cy="tab-directiva"]').click()
        cy.get('[data-cy="panel-directiva"]').should('be.visible')

        cy.get('[data-cy="tab-niveles"]').click()
        cy.get('[data-cy="panel-niveles"]').should('be.visible')
    })

})