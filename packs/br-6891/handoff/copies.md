# BR-6891 · copies

> Copy of the Notion Copies page (https://app.notion.com/p/42ffca9f403c813fa6b8e85503cea05c) at export. Use these keys and texts; never write UI text yourself.

## Teacher app

### 1. Course Materials table: student access

[Figma: Course Materials · Student access](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10625-29229)

| Key | EN | DE | FR | ES |
| --- | --- | --- | --- | --- |
| `courseMaterials.table.accessColumn` | Student access | Zugriff für Lernende | Accès des apprenant(e)s | Acceso de los estudiantes |
| `courseMaterials.access.visible` *(existing)* | Visible | Sichtbar | Visible | Visible |
| `courseMaterials.access.hidden` *(existing)* | Hidden | Verborgen | Masqué | Oculto |
| `courseMaterials.access.excluded` | Excluded | Ausgeschlossen | Exclu | Excluido |
| `courseMaterials.access.button.alt` | Student access for {name}: {state} | Zugriff für Lernende auf {name}: {state} | Accès des apprenant(e)s à {name} : {state} | Acceso de los estudiantes a {name}: {state} |

### 2. Student access menu

[Figma: Student access menu](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10571-28071)

| Key | EN | DE | FR | ES |
| --- | --- | --- | --- | --- |
| `courseMaterials.accessMenu.visible.description` | Students can view and download the document. | Lernende können das Dokument ansehen und herunterladen. | Les apprenant(e)s peuvent consulter et télécharger le document. | Los estudiantes pueden ver y descargar el documento. |
| `courseMaterials.accessMenu.hidden.description` | Brian uses it in student chats, but students can't view or download the document. | Brian nutzt es in Chats mit Lernenden, aber Lernende können das Dokument nicht ansehen oder herunterladen. | Brian l'utilise dans les chats des apprenant(e)s, mais les apprenant(e)s ne peuvent ni consulter ni télécharger le document. | Brian lo usa en los chats de los estudiantes, pero los estudiantes no pueden ver ni descargar el documento. |
| `courseMaterials.accessMenu.excluded.description` | Brian never uses it in any student chat. Only for creating activities. | Brian nutzt es in keinem Chat mit Lernenden. Nur zum Erstellen von Aktivitäten. | Brian ne l'utilise dans aucun chat des apprenant(e)s. Uniquement pour créer des activités. | Brian no lo usa en ningún chat de los estudiantes. Solo para crear actividades. |

### 3. Student access column tooltip

[Figma: Info tooltip · Student access](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10571-29843)

| Key | EN | DE | FR | ES |
| --- | --- | --- | --- | --- |
| `courseMaterials.accessTooltip.title` | Choose what students can see. | Lege fest, welche Dateien Lernende sehen können. | Choisis ce que les apprenant(e)s peuvent voir. | Elige qué pueden ver los estudiantes. |
| `courseMaterials.accessTooltip.body` | The Teaching Assistant can use all files to create activities. | Der Lehrassistent kann alle Dateien nutzen, um Aktivitäten zu erstellen. | L'Assistant d'enseignement peut utiliser tous les fichiers pour créer des activités. | El Asistente de enseñanza puede usar todos los archivos para crear actividades. |
| `courseMaterials.accessTooltip.table.studentsCanSee` | Students can see | Lernende können es sehen | Les apprenant(e)s le voient | Los estudiantes lo ven |
| `courseMaterials.accessTooltip.table.brianCanUse` | Brian can use | Brian kann es nutzen | Brian peut l'utiliser | Brian puede usarlo |
| `courseMaterials.accessTooltip.table.yes.alt` | Yes | Ja | Oui | Sí |
| `courseMaterials.accessTooltip.table.no.alt` | No | Nein | Non | No |

### 4. Course Materials table: bulk actions

[Figma: Rows selected · Change student access](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10625-29386)

| Key | EN | DE | FR | ES |
| --- | --- | --- | --- | --- |
| `courseMaterials.bulk.selected` *(existing)* | {count, plural, =1 {1 document selected} other {# documents selected}} | {count, plural, =1 {1 Dokument ausgewählt} other {# Dokumente ausgewählt}} | {count, plural, =1 {1 document sélectionné} other {# documents sélectionnés}} | {count, plural, =1 {1 documento seleccionado} other {# documentos seleccionados}} |
| `courseMaterials.bulk.access.mixed` | Mixed | Gemischt | Mixte | Mixto |
| `courseMaterials.bulk.access.alt` | Student access of the selected documents: {state} | Zugriff für Lernende auf die ausgewählten Dokumente: {state} | Accès des apprenant(e)s aux documents sélectionnés : {state} | Acceso de los estudiantes a los documentos seleccionados: {state} |

### 5. Edit Knowledge Base dialog: icon tooltips

[Figma: Edit Knowledge Base](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10564-27223)

| Key | EN | DE | FR | ES |
| --- | --- | --- | --- | --- |
| `knowledgeBase.editDialog.hiddenTooltip` | Students get the answer, but no source or direct citation. | Lernende erhalten die Antwort, aber keine Quelle und kein direktes Zitat. | Les apprenant(e)s obtiennent la réponse, mais ni la source ni de citation directe. | Los estudiantes reciben la respuesta, pero no la fuente ni una cita directa. |
| `knowledgeBase.editDialog.excludedTooltip` | Neither students nor Brian can access this material. | Weder Lernende noch Brian haben Zugriff auf dieses Material. | Ni les apprenant(e)s ni Brian n'ont accès à ce support. | Ni los estudiantes ni Brian tienen acceso a este material. |

### 6. Quiz: attached files

[Figma: Quiz attached files](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10625-29521)

| Key | EN | DE | FR | ES |
| --- | --- | --- | --- | --- |
| `quiz.attachedFiles.hiddenTooltip` | Students can't see this file because you marked it as “Hidden” in Course Materials. | Diese Datei wird Lernenden nicht angezeigt, da du sie in den Kursmaterialien als „Verborgen“ gekennzeichnet hast. | Les apprenant(e)s ne voient pas ce fichier, car tu l'as marqué comme « Masqué » dans les supports de cours. | Los estudiantes no pueden ver este archivo porque lo marcaste como «Oculto» en los materiales del curso. |
| `quiz.attachedFiles.excludedTooltip` | Students can't see this file because you marked it as “Excluded” in Course Materials. | Diese Datei wird Lernenden nicht angezeigt, da du sie in den Kursmaterialien als „Ausgeschlossen“ gekennzeichnet hast. | Les apprenant(e)s ne voient pas ce fichier, car tu l'as marqué comme « Exclu » dans les supports de cours. | Los estudiantes no pueden ver este archivo porque lo marcaste como «Excluido» en los materiales del curso. |
