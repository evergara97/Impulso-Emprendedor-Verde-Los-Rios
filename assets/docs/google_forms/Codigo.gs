/**
 * Formulario de postulación – Programa de Formación "Impulso Emprendedor Verde Los Ríos"
 * Instrumento Viraliza Formación (CORFO) · Universidad San Sebastián (CEDES – VcM)
 *
 * Crea el formulario de Google Forms con los antecedentes exigidos en las Bases de
 * Postulación (Capítulo III, Segundo), una planilla de respuestas vinculada y,
 * opcionalmente, un cierre automático de postulaciones.
 *
 * Uso: completar CONFIG, ejecutar crearFormulario() y revisar el registro de ejecución.
 */

// ===================== CONFIGURACIÓN =====================
const CONFIG = {
  TITULO: 'Postulación Programa de Formación "Impulso Emprendedor Verde Los Ríos" 2027',
  URL_BASES: '[URL de las bases por confirmar]',
  CORREO_CONTACTO: '[correo de contacto por confirmar]',
  // Cierre automático: 'AAAA-MM-DDTHH:MM:SS' en hora de Chile, o null para cerrar manualmente.
  FECHA_CIERRE: null, // ej.: '2027-03-01T23:59:00'
  // Carpeta de Google Drive donde guardar el formulario y la planilla (ID de la URL), o null.
  ID_CARPETA_DRIVE: null,
  // true pide iniciar sesión con cuenta Google y registra el correo de quien responde.
  RECOPILAR_CORREO: false,
};

const COMUNAS_LOS_RIOS = [
  'Valdivia', 'Corral', 'Lanco', 'Los Lagos', 'Máfil', 'Mariquina', 'Paillaco', 'Panguipulli',
  'La Unión', 'Futrono', 'Lago Ranco', 'Río Bueno',
];

const REGIONES = [
  'Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso',
  'Metropolitana de Santiago', "Libertador General Bernardo O'Higgins", 'Maule', 'Ñuble',
  'Biobío', 'La Araucanía', 'Los Ríos', 'Los Lagos', 'Aysén del General Carlos Ibáñez del Campo',
  'Magallanes y de la Antártica Chilena',
];

const SECTORES_ESTRATEGICOS = [
  'Turismo de naturaleza', 'Economía circular', 'Agroalimentación sostenible', 'Bioeconomía',
  'Restauración ecológica', 'Soluciones basadas en la naturaleza',
  'Uso eficiente de recursos y servicios ecosistémicos',
  'Ninguno de los anteriores',
];

const SECTORES_ECONOMICOS = [
  'Agroalimentos', 'Silvoagropecuario o forestal', 'Acuicultura o pesca', 'Turismo',
  'Manufactura local', 'Comercio', 'Servicios', 'Tecnología', 'Construcción', 'Energía',
];

// ===================== CREACIÓN DEL FORMULARIO =====================
function crearFormulario() {
  const form = FormApp.create(CONFIG.TITULO);
  form
    .setDescription(
      'La Universidad San Sebastián, a través del Centro de Economía para el Desarrollo Sostenible (CEDES) ' +
      'y de Vinculación con el Medio (VcM), en el marco del instrumento Viraliza Formación de CORFO, ' +
      'invita a personas emprendedoras de la Región de Los Ríos a postular al Programa de Formación ' +
      '"Impulso Emprendedor Verde Los Ríos".\n\n' +
      '• Programa gratuito y presencial de 40 horas lectivas (10 sesiones de 4 horas).\n' +
      '• Sábados entre el 20 de marzo y el 12 de junio de 2027, en Valdivia.\n' +
      '• 35 cupos. Certificación con al menos 90% de asistencia.\n\n' +
      'Antes de postular, lea las bases: ' + CONFIG.URL_BASES + '\n' +
      'Consultas: ' + CONFIG.CORREO_CONTACTO + '\n\n' +
      'Las preguntas marcadas con * son obligatorias. No se aceptarán postulaciones incompletas ni fuera de plazo.'
    )
    .setConfirmationMessage(
      'Su postulación fue recibida. La organización revisará su admisibilidad y comunicará los resultados ' +
      'por correo electrónico en las fechas indicadas en las bases. Consultas: ' + CONFIG.CORREO_CONTACTO
    )
    .setProgressBar(true)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setCollectEmail(CONFIG.RECOPILAR_CORREO);

  // ---------- Sección 1: Datos de la persona postulante ----------
  form.addSectionHeaderItem()
    .setTitle('I. Datos de la persona postulante');

  texto(form, 'Nombre completo', true);
  form.addTextItem().setTitle('RUT').setRequired(true)
    .setHelpText('Formato: 12345678-9 (sin puntos, con guion).')
    .setValidation(FormApp.createTextValidation()
      .setHelpText('Ingrese un RUT válido, por ejemplo 12345678-9.')
      .requireTextMatchesPattern('^[0-9]{7,8}-[0-9kK]$').build());
  texto(form, 'Nacionalidad', true);
  form.addTextItem().setTitle('Edad').setRequired(true)
    .setValidation(FormApp.createTextValidation()
      .setHelpText('Debe ser mayor de 18 años.')
      .requireNumberGreaterThanOrEqualTo(18).build());
  form.addMultipleChoiceItem().setTitle('Género').setRequired(true)
    .setChoiceValues(['Femenino', 'Masculino', 'No binario', 'Prefiero no responder']);
  form.addListItem().setTitle('Región de residencia').setRequired(true).setChoiceValues(REGIONES);
  form.addListItem().setTitle('Comuna de residencia').setRequired(true)
    .setHelpText('Si reside fuera de la Región de Los Ríos, seleccione la última opción.')
    .setChoiceValues(COMUNAS_LOS_RIOS.concat(['Otra comuna, fuera de la Región de Los Ríos']));
  form.addParagraphTextItem()
    .setTitle('Si reside fuera de la Región de Los Ríos, indique su comuna y describa su vínculo con la región')
    .setValidation(largo(500));
  form.addTextItem().setTitle('Teléfono de contacto').setRequired(true)
    .setHelpText('Ejemplo: +56912345678')
    .setValidation(FormApp.createTextValidation()
      .setHelpText('Ingrese un teléfono válido, por ejemplo +56912345678.')
      .requireTextMatchesPattern('^\\+?[0-9 ]{8,15}$').build());
  form.addTextItem().setTitle('Correo electrónico de contacto').setRequired(true)
    .setValidation(FormApp.createTextValidation()
      .setHelpText('Ingrese un correo electrónico válido.').requireTextIsEmail().build());

  // ---------- Sección 2: Datos del emprendimiento ----------
  form.addPageBreakItem().setTitle('II. Datos del emprendimiento o idea de negocio');
  texto(form, 'Nombre del emprendimiento o idea de negocio', true);
  form.addListItem().setTitle('Comuna donde opera o se desarrollará el emprendimiento').setRequired(true)
    .setChoiceValues(COMUNAS_LOS_RIOS.concat(['Otra comuna, fuera de la Región de Los Ríos']));
  const formalizacion = form.addMultipleChoiceItem()
    .setTitle('Estado de formalización').setRequired(true)
    .setHelpText('Personas jurídicas: hasta 6 años desde el inicio de actividades y ventas anuales inferiores a $800.000.000.');

  // Sección condicional para personas jurídicas
  const secJuridica = form.addPageBreakItem()
    .setTitle('II-a. Antecedentes de la persona jurídica');
  texto(form, 'Razón social', true);
  form.addTextItem().setTitle('RUT de la empresa').setRequired(true)
    .setHelpText('Formato: 76123456-7 (sin puntos, con guion).')
    .setValidation(FormApp.createTextValidation()
      .setHelpText('Ingrese un RUT válido, por ejemplo 76123456-7.')
      .requireTextMatchesPattern('^[0-9]{7,8}-[0-9kK]$').build());
  form.addMultipleChoiceItem().setTitle('Tipo de persona jurídica').setRequired(true)
    .setChoiceValues(['SpA', 'EIRL', 'Sociedad de responsabilidad limitada', 'Sociedad anónima'])
    .showOtherOption(true);
  form.addDateItem().setTitle('Fecha de inicio de actividades ante el SII').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Ventas anuales del último año').setRequired(true)
    .setChoiceValues(['Sin ventas aún', 'Menos de $800.000.000', '$800.000.000 o más']);
  form.addMultipleChoiceItem().setTitle('Su rol en la empresa').setRequired(true)
    .setChoiceValues(['Representante legal', 'Socio/a', 'Representante designado/a'])
    .showOtherOption(true);

  // Sección común: descripción del emprendimiento
  const secProyecto = form.addPageBreakItem()
    .setTitle('II-b. Descripción del emprendimiento');
  formalizacion.setChoices([
    formalizacion.createChoice('Persona natural, con idea de negocio o emprendimiento en etapa temprana', secProyecto),
    formalizacion.createChoice('Persona jurídica', secJuridica),
  ]);

  form.addListItem().setTitle('Sector económico principal').setRequired(true)
    .setChoiceValues(SECTORES_ECONOMICOS.concat(['Otro']));
  form.addCheckboxItem().setTitle('¿A qué sectores estratégicos del programa pertenece o se vincula su emprendimiento?')
    .setRequired(true)
    .setHelpText('Puede marcar más de una opción.')
    .setChoiceValues(SECTORES_ESTRATEGICOS);
  form.addParagraphTextItem().setRequired(true)
    .setTitle('Describa brevemente su producto o servicio y el problema que aborda')
    .setHelpText('Máximo 1.000 caracteres.').setValidation(largo(1000));
  form.addParagraphTextItem().setRequired(true)
    .setTitle('¿Cómo se relaciona su emprendimiento con el capital natural?')
    .setHelpText('Por ejemplo: uso sostenible de recursos naturales, protección de biodiversidad o ecosistemas, ' +
      'valorización de servicios ecosistémicos. Máximo 1.000 caracteres.')
    .setValidation(largo(1000));
  form.addParagraphTextItem().setRequired(true)
    .setTitle('¿Qué prácticas de sostenibilidad ambiental, social o de gobernanza incorpora o proyecta incorporar?')
    .setHelpText('Por ejemplo: gestión de residuos, eficiencia energética, condiciones laborales. Máximo 800 caracteres.')
    .setValidation(largo(800));
  form.addMultipleChoiceItem().setRequired(true)
    .setTitle('¿La titular de la idea de negocio, la socia mayoritaria o la representante legal de la empresa es una mujer?')
    .setHelpText('Para efectos de la bonificación por equidad de género (Capítulo IV de las bases).')
    .setChoiceValues(['Sí', 'No']);

  // ---------- Sección 3: Motivación y disponibilidad ----------
  form.addPageBreakItem().setTitle('III. Motivación y disponibilidad');
  form.addParagraphTextItem().setRequired(true)
    .setTitle('¿Por qué le interesa participar en el programa y qué relevancia tiene el capital natural para usted?')
    .setHelpText('Máximo 1.500 caracteres.').setValidation(largo(1500));
  form.addParagraphTextItem().setRequired(true)
    .setTitle('¿Cuáles son los principales desafíos de su emprendimiento que espera abordar en el programa?')
    .setHelpText('Máximo 1.000 caracteres.').setValidation(largo(1000));
  form.addMultipleChoiceItem().setRequired(true)
    .setTitle('¿Cuenta con disponibilidad para asistir presencialmente a las 10 sesiones en Valdivia (sábados, de marzo a junio de 2027)?')
    .setHelpText('La disponibilidad para asistir presencialmente es un requisito de postulación.')
    .setChoiceValues(['Sí', 'No']);
  form.addMultipleChoiceItem().setRequired(true)
    .setTitle('¿Cuenta con computador personal con acceso a internet?')
    .setChoiceValues(['Sí', 'No']);
  form.addCheckboxItem().setTitle('¿Cómo se enteró de la convocatoria?')
    .setChoiceValues([
      'Redes sociales de la Universidad San Sebastián', 'Redes sociales del programa',
      'Cámara de Comercio e Industrias de Valdivia', 'CECS', 'INFOR', 'SAVAL', 'CODEPROVAL',
      'ARAUCO', 'SERNATUR', 'Asociación de Municipalidades de la Región de Los Ríos',
      'Municipalidad', 'Recomendación de un conocido',
    ])
    .showOtherOption(true);
  const beca = form.addMultipleChoiceItem().setRequired(true)
    .setTitle('¿Desea solicitar una beca de movilización?')
    .setHelpText('Se asignarán 2 becas, entre las personas seleccionadas que residan fuera de Valdivia, ' +
      'a quienes obtengan el mayor puntaje final. La solicitud no afecta la evaluación de su postulación.');

  // Sección condicional: fundamento de la beca
  const secBeca = form.addPageBreakItem().setTitle('III-a. Solicitud de beca de movilización');
  form.addParagraphTextItem().setRequired(true)
    .setTitle('Fundamente su solicitud de beca de movilización')
    .setHelpText('Indique su comuna de origen, el traslado que debe realizar y por qué requiere apoyo. Máximo 600 caracteres.')
    .setValidation(largo(600));

  // ---------- Sección 4: Declaraciones ----------
  const secDeclaraciones = form.addPageBreakItem().setTitle('IV. Declaraciones');
  beca.setChoices([
    beca.createChoice('Sí', secBeca),
    beca.createChoice('No', secDeclaraciones),
  ]);
  declaracion(form, 'Aceptación de las bases',
    'He leído y acepto íntegramente las Bases de Postulación del programa (' + CONFIG.URL_BASES + ').');
  declaracion(form, 'Veracidad de la información',
    'Declaro que la información entregada es veraz y completa.');
  declaracion(form, 'Compromiso de asistencia',
    'En caso de ser seleccionado/a, me comprometo a asistir al menos al 90% de las sesiones y a responder los diagnósticos y encuestas del programa.');
  declaracion(form, 'Datos personales',
    'Autorizo el uso de mis datos personales exclusivamente para fines de evaluación, selección, ejecución, ' +
    'seguimiento y reporte del programa ante CORFO, conforme a la Ley N° 19.628 y sus modificaciones.');

  // ---------- Planilla de respuestas, carpeta y publicación ----------
  const ss = SpreadsheetApp.create('Respuestas – ' + CONFIG.TITULO);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  if (CONFIG.ID_CARPETA_DRIVE) {
    const carpeta = DriveApp.getFolderById(CONFIG.ID_CARPETA_DRIVE);
    DriveApp.getFileById(form.getId()).moveTo(carpeta);
    DriveApp.getFileById(ss.getId()).moveTo(carpeta);
  }

  // Los formularios creados por script pueden quedar sin publicar; se intenta publicarlo.
  try { if (typeof form.setPublished === 'function') form.setPublished(true); } catch (e) {
    Logger.log('No se pudo publicar automáticamente: ' + e);
  }

  PropertiesService.getScriptProperties().setProperty('FORM_ID', form.getId());
  if (CONFIG.FECHA_CIERRE) programarCierre(CONFIG.FECHA_CIERRE);

  Logger.log('Formulario creado.');
  Logger.log('Enlace para postular: ' + form.getPublishedUrl());
  Logger.log('Enlace de edición: ' + form.getEditUrl());
  Logger.log('Planilla de respuestas: ' + ss.getUrl());
}

// ===================== CIERRE DE POSTULACIONES =====================
/** Programa el cierre automático. fecha: 'AAAA-MM-DDTHH:MM:SS' (hora del proyecto: America/Santiago). */
function programarCierre(fecha) {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'cerrarPostulaciones')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('cerrarPostulaciones').timeBased().at(new Date(fecha)).create();
  Logger.log('Cierre programado para ' + fecha);
}

/** Cierra el formulario. Puede ejecutarse manualmente o mediante el activador programado. */
function cerrarPostulaciones() {
  const id = PropertiesService.getScriptProperties().getProperty('FORM_ID');
  if (!id) throw new Error('No hay formulario registrado. Ejecute primero crearFormulario().');
  FormApp.openById(id)
    .setAcceptingResponses(false)
    .setCustomClosedFormMessage(
      'El periodo de postulación al Programa de Formación "Impulso Emprendedor Verde Los Ríos" ha finalizado. ' +
      'Consultas: ' + CONFIG.CORREO_CONTACTO);
  Logger.log('Postulaciones cerradas.');
}

// ===================== AUXILIARES =====================
function texto(form, titulo, requerido) {
  return form.addTextItem().setTitle(titulo).setRequired(requerido);
}

function largo(max) {
  return FormApp.createParagraphTextValidation()
    .setHelpText('El texto no puede superar los ' + max + ' caracteres.')
    .requireTextLengthLessThanOrEqualTo(max).build();
}

function declaracion(form, titulo, enunciado) {
  return form.addCheckboxItem().setTitle(titulo).setRequired(true)
    .setChoiceValues([enunciado])
    .setValidation(FormApp.createCheckboxValidation()
      .setHelpText('Debe marcar esta declaración para postular.').requireSelectAtLeast(1).build());
}
