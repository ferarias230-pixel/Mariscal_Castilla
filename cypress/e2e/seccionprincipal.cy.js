describe('HeroInscripcion - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.visit('/') // ajusta esta ruta si vive en otra página
    })

    it('✅ muestra la sección y el título principal', () => {
        cy.get('[data-cy="hero-inscripcion-section"]').should('be.visible')
        cy.get('[data-cy="hero-inscripcion-title"]').should('be.visible').and('contain', 'futuro')
    })

    it('✅ muestra el badge de admisión y la fecha de inicio', () => {
        cy.get('[data-cy="badge-admision"]').should('be.visible').and('contain', 'Admisión 2026')
        cy.get('[data-cy="fecha-inicio"]').should('be.visible').and('contain', 'Marzo 2026')
    })

    it('✅ muestra las tarjetas de "educación gratuita" y "nivel secundaria"', () => {
        cy.get('[data-cy="feature-gratuita"]').should('be.visible').and('contain', 'Gratuita')
        cy.get('[data-cy="feature-secundaria"]').should('be.visible').and('contain', 'Secundaria')
    })

    it('✅ muestra la imagen ilustrativa del hero', () => {
        cy.get('[data-cy="hero-inscripcion-image"]')
            .should('be.visible')
            .and('have.attr', 'alt', 'Estudiantes en el aula de clases')
    })

    it('✅ muestra la barra de llamado a la acción para padres', () => {
        cy.get('[data-cy="cta-bar"]').scrollIntoView().should('be.visible')
        cy.get('[data-cy="cta-title"]').should('contain', 'vacante de tu hijo')
        cy.get('[data-cy="cta-subtitle"]').should('contain', 'El Tambo')
        cy.get('[data-cy="cta-button"]').should('be.visible').and('contain', 'Traslados y Matrícula')
    })

    it('✅ muestra la sección de áreas curriculares con su título', () => {
        // whileInView + opacity inicial 0: forzamos scroll para disparar la animación
        cy.get('[data-cy="areas-section"]').scrollIntoView().should('be.visible')
        cy.get('[data-cy="areas-title"]').should('be.visible').and('contain', 'Áreas Curriculares Destacadas')
    })

    it('✅ muestra las 4 tarjetas de áreas curriculares', () => {
        cy.get('[data-cy="areas-grid"]').scrollIntoView()
        cy.get('[data-cy="areas-grid"]').children().should('have.length', 4)
    })

    it('✅ cada tarjeta de área muestra el título correcto', () => {
        cy.get('[data-cy="areas-grid"]').scrollIntoView()
        cy.get('[data-cy="area-titulo-0"]').should('contain', 'Ciencias y Tecnología')
        cy.get('[data-cy="area-titulo-1"]').should('contain', 'Letras y Comunicación')
        cy.get('[data-cy="area-titulo-2"]').should('contain', 'Formación Cívica')
        cy.get('[data-cy="area-titulo-3"]').should('contain', 'Arte, Banda y Deporte')
    })

})