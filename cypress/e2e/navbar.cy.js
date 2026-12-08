describe('Navbar - Escritorio', () => {

    beforeEach(() => {
        cy.viewport(1280, 800) // fuerza el breakpoint xl (menú de escritorio)
        cy.visit('/')
    })

    it('✅ muestra el logo y el nombre institucional', () => {
        cy.get('[data-cy="navbar-logo"]').should('be.visible')
        cy.get('[data-cy="navbar-logo"]').contains('Mariscal')
        cy.get('[data-cy="navbar-logo"]').contains('Castilla')
    })

    it('✅ muestra los 6 enlaces de navegación en escritorio', () => {
        cy.get('[data-cy="nav-links-desktop"]').should('be.visible')
        cy.get('[data-cy="nav-links-desktop"] li').should('have.length', 6)
    })

    it('✅ el botón "Iniciar Sesión" de escritorio redirige a /login', () => {
        cy.get('[data-cy="login-btn-desktop"]').should('be.visible').click()
        cy.url().should('include', '/login')
    })

    it('✅ resalta el enlace activo según la ruta actual', () => {
        cy.visit('/nosotros')
        cy.get('[data-cy="nav-link-desktop-2"]').should('have.class', 'text-red-600')
    })

    it('❌ no muestra el botón de menú móvil en escritorio', () => {
        cy.get('[data-cy="menu-toggle"]').should('not.be.visible')
    })

    it('✅ cada enlace de escritorio navega a su ruta correspondiente', () => {
        const rutas = [
            { cy: 'nav-link-desktop-2', path: '/nosotros' },
            { cy: 'nav-link-desktop-3', path: '/informacion' },
            { cy: 'nav-link-desktop-4', path: '/servicios' },
            { cy: 'nav-link-desktop-5', path: '/contactanos' },
            { cy: 'nav-link-desktop-6', path: '/blog' },
        ]

        rutas.forEach(({ cy: dataCy, path }) => {
            cy.visit('/')
            cy.get(`[data-cy="${dataCy}"]`).click()
            cy.url().should('include', path)
        })
    })

})

describe('Navbar - Móvil', () => {

    beforeEach(() => {
        cy.viewport(375, 667) // fuerza el breakpoint móvil (por debajo de xl)
        cy.visit('/')
    })

    it('✅ muestra el botón de menú hamburguesa', () => {
        cy.get('[data-cy="menu-toggle"]').should('be.visible')
    })

    it('❌ no muestra los enlaces de escritorio', () => {
        cy.get('[data-cy="nav-links-desktop"]').should('not.be.visible')
        cy.get('[data-cy="login-btn-desktop"]').should('not.be.visible')
    })

    it('✅ el menú móvil está oculto por defecto', () => {
        cy.get('[data-cy="mobile-menu"]').should('not.exist')
    })

    it('✅ abre el menú móvil al hacer clic en el botón', () => {
        cy.get('[data-cy="menu-toggle"]').click()
        cy.get('[data-cy="mobile-menu"]').should('be.visible')
        cy.get('[data-cy="mobile-menu"]').within(() => {
            cy.get('[data-cy^="nav-link-mobile-"]').should('have.length', 6)
        })
    })

    it('✅ cierra el menú móvil al hacer clic de nuevo en el botón', () => {
        cy.get('[data-cy="menu-toggle"]').click()
        cy.get('[data-cy="mobile-menu"]').should('be.visible')
        cy.get('[data-cy="menu-toggle"]').click()
        cy.get('[data-cy="mobile-menu"]').should('not.exist')
    })

    it('✅ al hacer clic en un enlace móvil, navega y cierra el menú', () => {
        cy.get('[data-cy="menu-toggle"]').click()
        cy.get('[data-cy="nav-link-mobile-2"]').click()
        cy.url().should('include', '/nosotros')
        cy.get('[data-cy="mobile-menu"]').should('not.exist')
    })

    it('✅ el botón "Iniciar Sesión" móvil redirige a /login y cierra el menú', () => {
        cy.get('[data-cy="menu-toggle"]').click()
        cy.get('[data-cy="login-btn-mobile"]').click()
        cy.url().should('include', '/login')
        cy.get('[data-cy="mobile-menu"]').should('not.exist')
    })

})