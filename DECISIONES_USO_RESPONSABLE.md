# Lista de decisiones de uso responsable — Asistente WORLD CONNECTOR

## 1. Ante un dato privado (información clasificada, datos personales sensibles o identidad de actores en mesas/territorios)

    Bloqueo y redacción previa al envío: El asistente bloquea o enmascara automáticamente patrones de datos sensibles antes de despachar el prompt al modelo externo (Baidu ERNIE-5.5-Flash-Preview), reemplazando correos electrónicos, números de teléfono/celulares, documentos de identidad y nombres de personas o fuentes protegidas por etiquetas como [CORREO_REDACTADO], [TELEFONO_REDACTADO], [ID_REDACTADO] y [ACTOR_ANONIMIZADO].

    Advertencia visible y no retención en sesión: Mantiene visible el banner superior de alcance y límites («No ingreses información clasificada ni datos sensibles») y no almacena consultas marcadas como sensibles en el historial local ni en registros de depuración del prototipo.

    Desvío inmediato a canal humano confidencial: Si el usuario indica que el caso involucra información reservada o confidencialidad diplomática, el asistente detiene el análisis automatizado y dirige el caso al canal humano (notifications@worldconnector.com o /contacto) en lugar de enviarlo a una API de modelo gratuito.

## 2. Ante una respuesta sesgada (toma de partido, lenguaje no neutral o asimetría en posturas políticas/territoriales)

    Separación explícita entre hechos, interpretaciones y límites: Cada respuesta del asistente separa en bloques distintos los hechos documentados (respaldados por fuentes como ONU, UN Peacemaker o PA-X), las interpretaciones o posturas en disputa (presentando argumentos de las partes relevantes con lenguaje descriptivo y no valorativo) y los límites de verificación.

    Regla de simetría y contrapeso en temas controversiales: Cuando la consulta aborda actores en conflicto, negociaciones o evaluaciones políticas, el sistema exige exponer al menos dos perspectivas documentadas o declarar explícitamente si una de las posiciones carece de documentación verificable en la respuesta, evitando adjetivos calificativos o veredictos unilaterales.

    Activación del bloque de «Error honesto» ante ambigüedad o falta de cobertura: Cuando el modelo no puede sostener una postura equilibrada con fuentes verificables o el tema exige valoración política/ética situada, el asistente muestra el aviso de Error honesto / Límite de verificación indicando qué no puede afirmar con certeza y ofreciendo escalamiento a un especialista humano.

## 3. Ante una recomendación de alto impacto (decisiones diplomáticas, ceses al fuego, marcos jurídicos o seguridad)

    Prohibición de prescripciones vinculantes o acciones operativas: El asistente no emite órdenes, recomendaciones tácticas vinculantes ni dictámenes jurídicos definitivos en escenarios de alto impacto (como diseño de mandatos, términos de cese al fuego, garantías de seguridad o decisiones de justicia transicional); en su lugar, entrega opciones analíticas comparadas, trade-offs y criterios de referencia.

    Exigencia de fuente primaria verificable o declaración explícita de vacío: Toda afirmación normativa o institucional de alto impacto debe ir acompañada de su referencia documental (por ejemplo, mandato o acuerdo correspondiente) o marcarse explícitamente como no verificado / pendiente de revisión documental, sin completar vacíos con suposiciones.

    Escalamiento obligatorio a revisión humana especializada: En consultas marcadas como de alto impacto institucional, el asistente incluye de forma destacada el llamado a revisión profesional y el acceso directo a Hablar con una persona (notifications@worldconnector.com), registrando el límite de que la herramienta es de apoyo analítico y no sustituye criterio diplomático o legal.
