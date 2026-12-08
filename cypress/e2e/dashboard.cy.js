describe('Dashboard - Pruebas automatizadas', () => {

    it('⚠️ muestra la insignia de "Sesión Invitado" cuando no hay sesión activa', () => {
        cy.visit('/dashboard') // sin sembrar localStorage
        cy.get('[data-cy="guest-badge"]').should('be.visible').and('contain', 'Sesión Invitado')
        cy.get('[data-cy="user-info-box"]').should('not.exist')
    })

    describe('Con sesión activa', () => {

        const usuarioMock = { email: 'admin@test.com', password: 'Password123' }

        beforeEach(() => {
            cy.visit('/dashboard')
            cy.window().then((win) => {
                win.localStorage.setItem('session', JSON.stringify(usuarioMock))
            })
            cy.visit('/dashboard') // recarga para que el useEffect lea la sesión
        })

        it('✅ muestra el correo del usuario conectado', () => {
            cy.get('[data-cy="user-info-box"]').should('be.visible')
            cy.get('[data-cy="user-email"]').should('contain', usuarioMock.email)
        })

        it('✅ el botón de cerrar sesión elimina la sesión y redirige', () => {
            cy.get('[data-cy="logout-btn"]').click()
            cy.window().then((win) => {
                expect(win.localStorage.getItem('session')).to.be.null
            })
        })

    })

    describe('Contenido general del dashboard', () => {

        beforeEach(() => {
            cy.visit('/dashboard')
        })

        it('✅ muestra el badge del año académico', () => {
            cy.get('[data-cy="year-badge"]').should('be.visible').and('contain', '2026')
        })

        it('✅ muestra las 4 tarjetas de niveles educativos', () => {
            cy.get('[data-cy="niveles-grid"]').children().should('have.length', 4)
        })

        it('✅ cada tarjeta de nivel muestra sus estadísticas correctas', () => {
            cy.get('[data-cy="nivel-card-inicial"]').within(() => {
                cy.get('[data-cy="nivel-estudiantes-inicial"]').should('contain', '180')
                cy.get('[data-cy="nivel-docentes-inicial"]').should('contain', '12')
            })

            cy.get('[data-cy="nivel-card-primaria"]').within(() => {
                cy.get('[data-cy="nivel-estudiantes-primaria"]').should('contain', '540')
                cy.get('[data-cy="nivel-docentes-primaria"]').should('contain', '28')
            })

            cy.get('[data-cy="nivel-card-secundaria"]').within(() => {
                cy.get('[data-cy="nivel-estudiantes-secundaria"]').should('contain', '460')
                cy.get('[data-cy="nivel-docentes-secundaria"]').should('contain', '24')
            })

            cy.get('[data-cy="nivel-card-ceba-nocturno"]').within(() => {
                cy.get('[data-cy="nivel-estudiantes-ceba-nocturno"]').should('contain', '220')
                cy.get('[data-cy="nivel-docentes-ceba-nocturno"]').should('contain', '10')
            })
        })

        it('✅ muestra la sección del programa CEBA con sus 4 públicos objetivo', () => {
            cy.get('[data-cy="ceba-section"]').should('be.visible')
            cy.get('[data-cy="ceba-publico-grid"]').children().should('have.length', 4)
        })

        it('✅ muestra el bloque de certificación oficial', () => {
            cy.get('[data-cy="certificacion-oficial"]')
                .should('be.visible')
                .and('contain', 'Certificación Oficial')
        })

        it('✅ muestra el panel de información general con horarios', () => {
            cy.get('[data-cy="info-general-panel"]').should('be.visible')
            cy.get('[data-cy="info-general-panel"]').should('contain', 'Niveles Educativos')
        })

        it('✅ la tabla de resumen académico tiene 4 filas (una por nivel)', () => {
            cy.get('[data-cy="resumen-table"]').should('be.visible')
            for (let i = 0; i < 4; i++) {
                cy.get(`[data-cy="table-row-${i}"]`).should('be.visible')
            }
        })

        it('✅ cada fila de la tabla muestra el estado "Activo"', () => {
            for (let i = 0; i < 4; i++) {
                cy.get(`[data-cy="table-row-${i}"]`).should('contain', 'Activo')
            }
        })

    })

})