# Formulario de postulación en Google Forms

Script de Google Apps Script que crea el formulario de postulación del Programa de Formación "Impulso Emprendedor Verde Los Ríos", con los antecedentes exigidos en las Bases de Postulación (Capítulo III, Segundo).

## Archivos

| Archivo | Contenido |
|---|---|
| `Codigo.gs` | Script que crea el formulario, la planilla de respuestas y el cierre automático |
| `appsscript.json` | Manifiesto del proyecto (zona horaria America/Santiago, entorno V8) |

## Cómo ejecutarlo

1. Abra https://script.google.com con la cuenta institucional que será dueña del formulario y cree un **Nuevo proyecto**.
2. Reemplace el contenido de `Código.gs` por el de `Codigo.gs`.
3. En **Configuración del proyecto**, active "Mostrar el archivo de manifiesto appsscript.json" y reemplace su contenido por el de `appsscript.json`.
4. Complete el bloque `CONFIG` al inicio del script:
   - `URL_BASES`: enlace público a las bases.
   - `CORREO_CONTACTO`: correo de consultas.
   - `FECHA_CIERRE`: fecha y hora de cierre (por ejemplo, `'2027-03-01T23:59:00'`), o `null` para cerrarlo a mano.
   - `ID_CARPETA_DRIVE` (opcional): ID de la carpeta de Drive donde guardar el formulario y la planilla.
   - `RECOPILAR_CORREO`: `true` exige iniciar sesión con Google para responder; `false` lo deja abierto.
5. Seleccione la función `crearFormulario` y presione **Ejecutar**. Autorice los permisos que solicita Google la primera vez.
6. En el **Registro de ejecución** aparecerán el enlace para postular, el enlace de edición y el de la planilla de respuestas.
7. Abra el enlace de edición, revise el formulario y confirme que esté **Publicado** (botón "Publicar" en la parte superior, si aparece).

Ejecute `crearFormulario` una sola vez: cada ejecución crea un formulario nuevo.

## Estructura del formulario

1. **Datos de la persona postulante**: nombre, RUT, nacionalidad, edad (18 o más), género, región, comuna, teléfono y correo.
2. **Datos del emprendimiento**: nombre, comuna y estado de formalización.
   - Si es **persona jurídica**, se abre una sección con la razón social, el RUT de la empresa, el tipo de sociedad, la fecha de inicio de actividades, el tramo de ventas y su rol en la empresa.
   - Luego, para todas las postulaciones: sector económico, sectores estratégicos, descripción del producto o servicio, relación con el capital natural, prácticas de sostenibilidad y pregunta para la bonificación por equidad de género.
3. **Motivación y disponibilidad**: motivación, desafíos, disponibilidad presencial en Valdivia, computador, medio por el que se enteró de la convocatoria y solicitud de beca de movilización.
   - Si solicita beca, se abre una sección para fundamentarla.
4. **Declaraciones obligatorias**: aceptación de las bases, veracidad de la información, compromiso de asistencia y autorización de uso de datos personales.

## Cierre de postulaciones

- Con `FECHA_CIERRE` definida, el formulario se cierra solo en esa fecha.
- Para cerrarlo a mano, ejecute la función `cerrarPostulaciones`.
- Para cambiar la fecha después de crear el formulario, ejecute `programarCierre('AAAA-MM-DDTHH:MM:SS')` desde el editor (por ejemplo, desde una función auxiliar).
