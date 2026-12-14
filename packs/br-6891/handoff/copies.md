# BR-6891 · copies

> Copy of the Notion Copies page (https://app.notion.com/p/430fca9f403c81229238f0134ec678fb) at export. Use these keys and texts; never write UI text yourself.

> V5 (BR-7449, 14.12.): values changed for the five keys below vs. Copies BR-6891 V4; see the BR-7449 ticket's Copies table (also has IT).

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
| `courseMaterials.accessMenu.visible.description` | Students can open and download the document. | Lernende können das Dokument öffnen und herunterladen. | Les apprenant(e)s peuvent ouvrir et télécharger le document. | Los estudiantes pueden abrir y descargar el documento. |
| `courseMaterials.accessMenu.hidden.description` | Students can't open or download the document, but Brian uses it in their chats. | Lernende können das Dokument nicht öffnen oder herunterladen, aber Brian nutzt es in ihren Chats. | Les apprenant(e)s ne peuvent ni ouvrir ni télécharger le document, mais Brian l'utilise dans leurs chats. | Los estudiantes no pueden abrir ni descargar el documento, pero Brian lo usa en sus chats. |
| `courseMaterials.accessMenu.excluded.description` | Brian never uses it in any student chat. Only for creating activities. | Brian nutzt es in keinem Chat mit Lernenden. Nur zum Erstellen von Aktivitäten. | Brian ne l'utilise dans aucun chat des apprenant(e)s. Uniquement pour créer des activités. | Brian no lo usa en ningún chat de los estudiantes. Solo para crear actividades. |

### 3. Student access column tooltip

[Figma: Info tooltip · Student access](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10571-29843)

| Key | EN | DE | FR | ES |
| --- | --- | --- | --- | --- |
| `courseMaterials.accessTooltip.title` | Choose what students can open. | Lege fest, welche Dateien Lernende öffnen können. | Choisis ce que les apprenant(e)s peuvent ouvrir. | Elige qué pueden abrir los estudiantes. |
| `courseMaterials.accessTooltip.body` | The Teaching Assistant can use all files to create activities. | Der Lehrassistent kann alle Dateien nutzen, um Aktivitäten zu erstellen. | L'Assistant d'enseignement peut utiliser tous les fichiers pour créer des activités. | El Asistente de enseñanza puede usar todos los archivos para crear actividades. |
| `courseMaterials.accessTooltip.table.studentsCanSee` | Students can open | Lernende können es öffnen | Les apprenant(e)s peuvent l'ouvrir | Los estudiantes pueden abrirlo |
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
| `knowledgeBase.editDialog.hiddenTooltip` | No direct citations. Students see the source but can't open it. | Keine direkten Zitate. Lernende sehen die Quelle, können sie aber nicht öffnen. | Pas de citations directes. Les apprenant(e)s voient la source, mais ne peuvent pas l'ouvrir. | Sin citas directas. Los estudiantes ven la fuente, pero no pueden abrirla. |
| `knowledgeBase.editDialog.excludedTooltip` | Neither students nor Brian can access this material. | Weder Lernende noch Brian haben Zugriff auf dieses Material. | Ni les apprenant(e)s ni Brian n'ont accès à ce support. | Ni los estudiantes ni Brian tienen acceso a este material. |

### 6. Quiz: attached files

[Figma: Quiz attached files](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10625-29521)

| Key | EN | DE | FR | ES |
| --- | --- | --- | --- | --- |
| `quiz.attachedFiles.hiddenTooltip` | Students can't see this file because you marked it as “Hidden” in Course Materials. | Diese Datei wird Lernenden nicht angezeigt, da du sie in den Kursmaterialien als „Verborgen“ gekennzeichnet hast. | Les apprenant(e)s ne voient pas ce fichier, car tu l'as marqué comme « Masqué » dans les supports de cours. | Los estudiantes no pueden ver este archivo porque lo marcaste como «Oculto» en los materiales del curso. |
| `quiz.attachedFiles.excludedTooltip` | Students can't see this file because you marked it as “Excluded” in Course Materials. | Diese Datei wird Lernenden nicht angezeigt, da du sie in den Kursmaterialien als „Ausgeschlossen“ gekennzeichnet hast. | Les apprenant(e)s ne voient pas ce fichier, car tu l'as marqué comme « Exclu » dans les supports de cours. | Los estudiantes no pueden ver este archivo porque lo marcaste como «Excluido» en los materiales del curso. |
