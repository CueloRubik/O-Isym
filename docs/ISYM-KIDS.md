# Isym Kids — primera integración Intel

Basado en la incidencia #5 y docs/ROADMAP.md de planning/oisym-roadmap. No se modifica la rama oficial ni el número de versión.

- Experiencia infantil propia para edades hasta 12 años o activación voluntaria desde Ajustes > Mi perfil. Navegación: Mi día, Explorar, Brain Start, Mi colección y Familia.
- Catálogo local de más de 150 actividades, búsqueda sin acentos y categorías. Se añaden como tareas reales, compatibles con el almacenamiento existente.
- Familia: PIN local de 6–12 dígitos con PBKDF2-SHA256 (210000 iteraciones, salt aleatorio); bloqueo de navegación, cambio de perfil y ajustes mientras está en modo Kids. El adulto puede desbloquear, restringir categorías, desactivar creación libre y recompensas, crear actividades y asignarlas por fecha, crear preguntas. No hay cuentas en la nube, telemetría ni servicios externos.
- El PIN es una barrera de interfaz local, no una frontera de seguridad del sistema operativo. No sustituye las cuentas separadas del Mac ni controles del sistema. La configuración inicial requiere supervisión. No se ofrecen mecanismos de recuperación del PIN en Kids.
- Recompensas: monedas virtuales fijas, máximo tres por día en actividades de aprendizaje/creatividad, sin azar, publicidad, dinero real, penalización por pausas o exigencia de ganar descanso. Un mismo ID de tarea no da monedas dos veces. Colección de cuatro ambientes decorativos; opción para desactivar recompensas. Los días organizados son acumulativos y el resumen de siete días no borra historial.
- Brain Start: doce preguntas locales, elección, texto, verdadero/falso, orden y relación; preguntas de familia con pistas y explicaciones. Sin reloj, niveles obligatorios, puntuaciones ni clasificación.
- Datos nuevos bajo profile.kids, normalizados de forma compatible con snapshots antiguos. No se cambia el esquema de archivos.
- Pendiente: revisión visual en Catalina, seguridad con cuentas del SO, miniacademia, contenidos multimedia, itinerarios educativos y gestión familiar multiperfil con cuentas separadas. No declarar una implementación de seguridad parental robusta hasta verificar ese modelo.

Segunda revisión: galería de ambientes con ilustraciones diferenciadas, botón para volver a Kids desde el escritorio autorizado, gestión del plan por fecha y prueba de desbloqueo del PIN. La navegación normal conserva tres grupos visibles; el menú infantil es exclusivo del modo Kids.

## Kids 2
Focus infantil usa el motor y persistencia de sesiones existente, cinco duraciones de 5 a 25 minutos, descanso de cinco minutos, cuatro escenarios locales y música existente. Interfaz con cuatro accesos principales, Brain Start desde Mi día, Familia apartado, contadores iconográficos y llama de animación breve (días acumulados). Ocho ambientes, cuatro gratuitos, sin modificar saldo ni premios antiguos. No se dan monedas por duración de uso, rachas o descansos. Verificación visual de Catalina pendiente.
