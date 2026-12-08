describe('Nosotros - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.visit('/nosotros')
    })

    it('✅ muestra la sección de Nosotros', () => {
        cy.get('[data-cy="nosotros-section"]').should('be.visible')
    })

    it('✅ muestra el título principal', () => {
        cy.get('[data-cy="nosotros-title"]')
            .should('be.visible')
            .and('contain', 'Nuestra')
            .and('contain', 'Historia')
    })

    it('✅ muestra el texto introductorio institucional', () => {
        cy.get('[data-cy="nosotros-intro"]')
            .should('be.visible')
            .and('contain', 'Institución Educativa Mariscal Castilla')
    })

    it('✅ muestra el nombre de la directora', () => {
        cy.get('[data-cy="director-name"]')
            .should('be.visible')
            .and('contain', 'María Esther Márquez Rondán')
    })

    it('✅ muestra la UGEL de jurisdicción', () => {
        cy.get('[data-cy="ugel-name"]')
            .should('be.visible')
            .and('contain', 'UGEL Huancayo')
    })

    it('✅ muestra el distrito', () => {
        cy.get('[data-cy="district-name"]')
            .should('be.visible')
            .and('contain', 'El Tambo')
    })

    it('✅ muestra la región', () => {
        cy.get('[data-cy="region-name"]')
            .should('be.visible')
            .and('contain', 'Junín')
    })

    it('✅ el grid administrativo contiene los 4 datos institucionales', () => {
        cy.get('[data-cy="admin-data-grid"]').children().should('have.length', 4)
    })

    it('✅ muestra el autor de la letra del himno', () => {
        cy.get('[data-cy="himno-letra"]')
            .should('be.visible')
            .and('contain', 'Isaí Obed Púñez Robles')
    })

    it('✅ muestra el autor de la música del himno', () => {
        cy.get('[data-cy="himno-musica"]')
            .should('be.visible')
            .and('contain', 'Inti Leonardo Púñez Vallejo')
    })

    it('✅ muestra el reproductor del himno con su botón "Escuchar"', () => {
        cy.get('[data-cy="himno-player"]').should('be.visible')
        cy.get('[data-cy="himno-play-btn"]')
            .should('be.visible')
            .and('contain', 'Escuchar')
    })

    it('✅ muestra la insignia de tradición institucional', () => {
        // Esta sección usa whileInView (Framer Motion), por lo que solo se
        // anima a opacity:1 cuando entra al viewport. Forzamos el scroll.
        cy.get('[data-cy="badge-tradicion"]')
            .scrollIntoView()
            .should('be.visible')
            .and('contain', 'década de 1970')
    })

    it('✅ muestra el lema institucional', () => {
        cy.get('[data-cy="lema-institucional"]')
            .scrollIntoView()
            .should('be.visible')
            .and('contain', 'Formando los líderes del mañana')
    })

})