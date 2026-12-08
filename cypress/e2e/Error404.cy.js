describe('Blog - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.visit('/blog')
    })

    it('✅ muestra la sección del blog y su título', () => {
        cy.get('[data-cy="blog-section"]').should('be.visible')
        cy.get('[data-cy="blog-title"]').should('be.visible').and('contain', 'Noticias')
    })

    it('✅ muestra los 5 filtros de categoría', () => {
        cy.get('[data-cy="category-filters"] button').should('have.length', 5)
    })

    it('✅ "Todos" está activo por defecto y muestra los 4 artículos', () => {
        cy.get('[data-cy="category-filter-todos"]').should('have.class', 'bg-red-600')
        cy.get('[data-cy="articles-grid"] article').should('have.length', 4)
    })

    it('✅ filtra correctamente por "Cultura y Deporte"', () => {
        cy.get('[data-cy="category-filter-cultura-y-deporte"]').click()
        cy.get('[data-cy="articles-grid"] article').should('have.length', 1)
        cy.get('[data-cy="article-category-1"]').should('contain', 'Cultura y Deporte')
    })

    it('✅ filtra correctamente por "Logros Académicos"', () => {
        cy.get('[data-cy="category-filter-logros-academicos"]').click()
        cy.get('[data-cy="articles-grid"] article').should('have.length', 1)
        cy.get('[data-cy="article-category-4"]').should('contain', 'Logros Académicos')
    })

    it('❌ muestra el mensaje de "sin publicaciones" cuando la categoría no tiene artículos', () => {
        // "Comunicados Oficiales" existe como filtro pero ningún artículo
        // de la lista actual tiene esa categoría exacta
        cy.get('[data-cy="category-filter-comunicados-oficiales"]').click()
        cy.get('[data-cy="no-articles-message"]').should('be.visible')
        cy.get('[data-cy="articles-grid"] article').should('have.length', 0)
    })

    it('✅ cada artículo muestra título, categoría y enlace de lectura', () => {
        cy.get('[data-cy="article-card-1"]').within(() => {
            cy.get('[data-cy="article-title-1"]').should('be.visible')
            cy.get('[data-cy="article-category-1"]').should('be.visible')
            cy.get('[data-cy="article-link-1"]').should('be.visible').and('contain', 'Leer publicación')
        })
    })

    it('✅ el enlace "Leer publicación" navega al detalle del artículo', () => {
        cy.get('[data-cy="article-link-1"]').click()
        cy.url().should('include', '/blog/1')
    })

    it('✅ vuelve a mostrar todos los artículos al hacer clic en "Todos" tras filtrar', () => {
        cy.get('[data-cy="category-filter-cultura-y-deporte"]').click()
        cy.get('[data-cy="articles-grid"] article').should('have.length', 1)

        cy.get('[data-cy="category-filter-todos"]').click()
        cy.get('[data-cy="articles-grid"] article').should('have.length', 4)
    })

    it('✅ muestra la sección de newsletter con input y botón de suscripción', () => {
        cy.get('[data-cy="newsletter-section"]')
            .scrollIntoView()
            .should('be.visible')

        cy.get('[data-cy="newsletter-email-input"]')
            .should('be.visible')
            .and('have.attr', 'type', 'email')
            .and('have.attr', 'placeholder', 'Tu correo electrónico')

        cy.get('[data-cy="newsletter-submit-btn"]')
            .should('be.visible')
            .and('contain', 'Suscribirme')
    })

    it('✅ permite escribir un correo en el campo de newsletter', () => {
        cy.get('[data-cy="newsletter-email-input"]')
            .scrollIntoView()
            .type('padre.familia@correo.com')
            .should('have.value', 'padre.familia@correo.com')
    })

})