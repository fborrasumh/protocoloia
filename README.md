# ProtocoloIA

Taller interactivo para construir y defender tu protocolo. Aplicación web de un solo fichero.

**Usar la app:** https://fborrasumh.github.io/protocoloia/

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25610299.svg)](https://doi.org/10.5281/zenodo.25610299)

**Idiomas:** español (por defecto), inglés, portugués; selector en la barra superior (o `?lang=en` / `?lang=pt` en la URL).

## Qué hace

- **Taller:** las diez secciones de la guía de Proyecto Terminal, cada una con una comparación de dos versiones, práctica y redacción propia.
- **Laboratorios:** pregunta y objetivos, variables, tamaño de muestra con simulación, cronograma de Gantt con dependencias e imprevistos, y bibliografía con comprobación de DOI en Crossref.
- **Mapa de coherencia:** une objetivos, variables, análisis y actividades, y señala los huecos.
- **Práctica:** seis protocolos ficticios con errores, veinte preguntas con repaso espaciado y contraste entre seguridad y aciertos.
- **Simulacro de comité:** preguntas que salen de los puntos débiles del protocolo, con cronómetro, voz opcional y comentarios.
- **Revisión:** comprobaciones por código, observaciones de la IA con cita comprobada, comparación de versiones, Word y expediente.
- **Tutoría:** abre los expedientes del grupo, muestra los fallos comunes y devuelve comentarios.

Todo funciona sin clave de IA, salvo el tutor de redacción, la revisión con IA, los comentarios del comité y la creación de casos nuevos.

## Cómo se usa la IA

Con la propia clave de OpenAI, Google Gemini o Anthropic Claude. La clave se guarda solo en el navegador. La IA propone; el código comprueba que cada cita exista en el texto y marca las que no. No redacta el protocolo ni pone nota. No hace falta servidor.

## Privacidad

El trabajo se guarda solo en el navegador. Al pedir ayuda a la IA, el texto sale hacia el proveedor elegido con correos, teléfonos, CURP, números de cuenta y el nombre indicado enmascarados; antes del primer envío de cada sesión se enseña una muestra. A Crossref solo se envían los DOI. Si se dicta por voz, el audio puede pasar por el servicio del navegador.

## Límites

- Las comprobaciones son reglas sencillas y pueden equivocarse con redacciones poco habituales. El formato APA se revisa solo en su forma básica.
- Las páginas son una estimación (62 caracteres por línea, 46 líneas por página) que no cuenta portada, tablas ni figuras.
- El tamaño de muestra vale para muestreo aleatorio simple. La simulación de entrevistas es un modelo para entender la saturación, no una calculadora.
- El enmascarado no detecta todos los datos personales: conviene no incluirlos.
- No sustituye a quien tutoriza ni garantiza la aceptación del protocolo. No se ha evaluado todavía su efecto en el aprendizaje.

## Adaptarla a otra institución

Los límites se cambian en «Reglas de tu guía» y se comparten con un archivo. Para cambiar las secciones, los ejemplos o el banco de preguntas se edita `src/curriculum.js` y se ejecuta `python3 build.py`.

## Autoría

Araceli Romero Romero (Universidad Autónoma del Estado de México) y Fernando Borrás Rocher (Universidad Miguel Hernández de Elche).

A partir de ProtocoloIA 1.0, de Araceli Romero Romero, y de la guía de Proyecto Terminal que aportó.

ORCID: Araceli Romero Romero [0000-0002-0328-0525](https://orcid.org/0000-0002-0328-0525) · Fernando Borrás Rocher [0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)

## Cómo citar

Romero Romero, A. y Borrás Rocher, F. (2026). *ProtocoloIA* (v2.0.0) [Software]. DOI: [10.5281/zenodo.25610299](https://doi.org/10.5281/zenodo.25610299)

## Licencia

MIT. Véase [LICENSE](LICENSE).
