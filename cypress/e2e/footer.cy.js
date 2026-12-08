describe('Footer - Pruebas automatizadas', () => {

    beforeEach(() => {
        cy.visit('/')
    })

    it('✅ muestra el footer institucional', () => {
        cy.get('[data-cy="footer"]').should('be.visible')
    })

    it('✅ muestra los 5 enlaces de secciones rápidas', () => {
        cy.get('[data-cy="footer-sections"] li').should('have.length', 5)
    })

    it('✅ el enlace "Inicio" navega a la ruta raíz', () => {
        cy.get('[data-cy="footer-link-inicio"]').click()
        cy.url().should('eq', Cypress.config().baseUrl + '/')
    })

    it('✅ el enlace "Nosotros" navega a /nosotros', () => {
        cy.get('[data-cy="footer-link-nosotros"]').click()
        cy.url().should('include', '/nosotros')
    })

    it('✅ el enlace "Servicios Educativos" navega a /servicios', () => {
        cy.get('[data-cy="footer-link-servicios"]').click()
        cy.url().should('include', '/servicios')
    })

    it('✅ el enlace "Blog y Actualidad" navega a /blog', () => {
        cy.get('[data-cy="footer-link-blog"]').click()
        cy.url().should('include', '/blog')
    })

    it('✅ el enlace "Contacto" navega a /contactanos', () => {
        cy.get('[data-cy="footer-link-contacto"]').click()
        cy.url().should('include', '/contactanos')
    })

    it('✅ muestra los 5 enlaces de cursos de Formación Integral', () => {
        cy.get('[data-cy="footer-cursos"] li').should('have.length', 5)
    })

    it('✅ al hacer clic en un curso, navega a /servicios y abre el modal correspondiente', () => {
        cy.get('[data-cy="footer-curso-link-educacion-para-el-trabajo"]').click()

        cy.url().should('include', '/servicios')
        cy.get('[data-cy="servicio-modal"]').should('be.visible')
        cy.get('[data-cy="servicio-modal-titulo"]').should('contain', 'Educación para el Trabajo')
    })

    it('✅ muestra el teléfono y correo de contacto', () => {
        cy.get('[data-cy="footer-phone"]').should('be.visible').and('contain', '252531')
        cy.get('[data-cy="footer-email"]').should('be.visible').and('contain', 'iemariscalcastilla@hotmail.com')
    })

    it('✅ muestra los 3 íconos de redes sociales', () => {
        cy.get('[data-cy="footer-social-links"]').children().should('have.length', 3)
        cy.get('[data-cy="social-facebook"]').should('be.visible')
        cy.get('[data-cy="social-instagram"]').should('be.visible')
        cy.get('[data-cy="social-youtube"]').should('be.visible')
    })

    it('✅ muestra las direcciones de ambas sedes', () => {
        cy.get('[data-cy="footer-address-principal"]').should('contain', 'Calle Arequipa cuadra 9 S/N')
        cy.get('[data-cy="footer-address-alterna"]').should('contain', 'La Victoria 295, Huancayo 12004')
    })

    it('✅ muestra la línea de derechos reservados', () => {
        cy.get('[data-cy="footer-copyright"]')
            .should('be.visible')
            .and('contain', '2026')
            .and('contain', 'Mariscal Castilla')
    })

})