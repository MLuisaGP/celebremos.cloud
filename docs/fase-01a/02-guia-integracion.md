# Guía técnica para dirección creativa y movimiento futuro

01A implementa familia technical-neutral, no Editorial. Los IDs editorial/nocturna/intima/de-autor en el registro son declaraciones de exploración, no una implementación o decisión artística aprobada.

## Integrar una familia después de aprobación

1. Proponer manifest de familia con versión exacta, tipos/variantes de sección, tokens tipados, perfil/navegación compatibles y módulos soportados. No copiar HTML de v0.5 como runtime.
2. Mantener ExperienceConfig y content como única fuente de autoría. Un cambio visual no debe modificar selección comercial, formularios simulados ni grants.
3. Aportar markup/estilos de presentación aislados por raíz y usar los mismos servicios funcionales del módulo. Nunca importar main.js ni estilos/animaciones globales del comercial.
4. Registrar la implementación por código revisado, con IDs conocidos; el JSON no decide imports, callbacks, selectores o código.
5. Assets mediante manifest versionado con derechos, hash y metadatos medidos. No quemar nombres/fecha del evento en recursos reutilizables y no cargar referencias pending.
6. Repetir unitarias, DOM, aislamiento y pruebas responsive/a11y/visuales antes de marcar una familia lista. No promover módulos de planned a verified por cambiar CSS.

## Punto de extensión cinematográfico

El plan mantiene un sceneId estable asociado a un sectionId. Eso limita el target semántico de la escena, **no la cantidad de momentos visuales internos**. Una futura implementación registrada puede montar capas/revelaciones/timelines sobre la misma raíz de sección, obtenida con getSectionRoot(sectionId), sin clonar contenido o secciones para cada beat.

El futuro adaptador de escena recibirá contexto de sección/datos/servicios/señal de cancelación y devolverá handles de actualización/pausa/cancelación/dispose. Sus momentos y timelines son código/presets registrados del build, no instrucciones ejecutables del cliente. La forma exacta de cualquier nuevo campo serializado requiere cambio versionado del contrato y pruebas de migración; no se añade libremente un objeto moments en draft.2.

Un controller de 01B será dueño del reloj y pauseReasons; el renderer sigue siendo dueño del DOM semántico y del estado de módulos. Las notificaciones de montaje/desmontaje y señales de cancelación que hagan falta se incorporarán con pruebas en 01B. La raíz puede desaparecer tras un toggle o actualización de contenido: el futuro adaptador debe cancelar su trabajo antes de reutilizarla. getSectionRoot entrega null si no está montada y nunca autoriza funcionalidades.

No hay que reescribir validador, datos, precios o servicios funcionales para cambiar un preset de apariencia. La implementación actual deja una raíz estable al cambiar tokens/perfil, como comprueban los tests; no implementa un scheduler, MotionEngine o AudioEngine por adelantado.

## Interacción, foco y contenido

mount/update validan antes de modificar DOM; un documento inválido conserva snapshot/DOM anterior. Tokens/perfiles conservan el nodo del formulario cuando sus datos no cambian. Toggle off conserva content y estado simulado en la instancia y retira handlers/anchors; toggle on lo restablece. destroy libera todo el estado efímero y requiere instancia nueva.

Todo texto editable se renderiza con textContent. Nuevos componentes deben conservar etiquetas, foco y servicios simulados/productivos separados; nunca introducir innerHTML con contenido de cliente. La evaluación de accesibilidad real de la plantilla pertenece a la revisión correspondiente y no está aprobada por el doble DOM.
