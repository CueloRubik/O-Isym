# Studio — Mac Intel

Primera revisión de navegación, inicio, listas y Focus. El modo inmersivo reutiliza el reloj y audio existentes. Escape sale sin terminar la sesión. Fondos seleccionables guardados localmente por perfil, no en archivos .oisym.

Ilustraciones desk.svg y night.svg originales. Fotos: Martin Adams (https://unsplash.com/photos/MpTdvXlAsVE), Tj Holowaychuk (https://unsplash.com/photos/iGrsa9rL11o), licencia https://unsplash.com/license, procedentes de https://github.com/elementary/wallpapers/blob/main/LICENSE.md. No se incorporan las capturas de referencia.

Referencias: https://developer.apple.com/design/human-interface-guidelines/sidebars y https://developer.apple.com/design/human-interface-guidelines/going-full-screen.

Validar manualmente en Catalina: ventanas estrechas, temas claros y oscuros, sesión activa y en pausa, alarmas, música, salida Escape, persistencia. No se modifica la versión ni los instaladores.

Segunda revisión: iconos de navegación vectoriales redibujados, estilo bicolor por defecto y microinteracciones; referencia adicional https://help.opera.com/en/latest/browser-window/ y https://www.opera.com/gx/features/workspaces .

## Compact Studio v2

Cambio estructural: navegación y barra superior fijas; desplazamiento localizado cuando el contenido excede el espacio. Tareas: título editable y menú contextual. Pizarrones: lienzo flexible y herramientas agrupadas. Focus: escena a la izquierda y ajustes básicos a la derecha; audio avanzado e historial emergentes. Estadísticas: gráficas semanales de columnas, métricas integradas. Cuatro paletas nuevas, con Papelería cálida y Noche tinta como valores iniciales para perfiles nuevos; no se sobrescriben colores personalizados existentes. Se preservan datos, acciones y compatibilidad con Electron 28. Validación visual en Catalina pendiente.

Se amplió el entorno de pruebas del renderer para cargar Studio, se actualizaron las expectativas del tema inicial y se ajustó la posición de menús emergentes al espacio visible.

## Curated Studio

Seis ambientes multicolor prediseñados, claros y oscuros. Los perfiles antiguos se representan mediante el ambiente más cercano; los colores libres dejan de afectar el renderer. El formato anterior sigue siendo legible. El selector de ambiente guarda automáticamente y mantiene sus garantías de recuperación. Creación de perfiles en una sola vista, galería de avatares, ajustes con iconografía y controles booleanos tipo interruptor. Se conservan preferencias funcionales. Gradientes estáticos y sombras ligeras sin blur animado para Intel. Pruebas visuales en Catalina pendientes.

Los selectores de Ajustes y edición de perfil tienen menús propios de la interfaz y conservan los valores de formulario originales. Se añadieron pruebas de contraste y controles visuales.
