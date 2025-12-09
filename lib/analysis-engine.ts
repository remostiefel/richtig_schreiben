import OpenAI from 'openai'
import { z } from 'zod'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

// Schema for the analysis result - AMOWG Order
const ErrorAnalysisSchema = z.object({
    category: z.enum(['A', 'M', 'O', 'W', 'G']),
    description: z.string(),
    correction: z.string(),
    reasoning: z.string(),
})

const AnalysisResultSchema = z.object({
    errors: z.array(ErrorAnalysisSchema),
    summary: z.string(),
})

export type ErrorAnalysis = z.infer<typeof ErrorAnalysisSchema>
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>

/**
 * Analyzes a spelling attempt using the HSP methodology (AMOWG)
 * 
 * @param targetWord - The correct spelling
 * @param writtenWord - The student's spelling attempt
 * @returns Analysis result with error categorization
 */
export async function analyzeSpelling(
    targetWord: string,
    writtenWord: string
): Promise<AnalysisResult> {
    const systemPrompt = `Du bist ein Experte für deutsche Rechtschreibanalyse nach der HSP-Methodik (Hamburger Schreib-Probe).

Deine Aufgabe ist es, Rechtschreibfehler zu analysieren und in fünf Kategorien einzuteilen: A, M, O, W, G.

**WICHTIG: Das Konzept der "Phonologischen Plausibilität"**
Ein Fehler ist phonologisch plausibel, wenn man das geschriebene Wort so aussprechen kann, dass es wie das Zielwort klingt.
- "Visch" statt "Fisch" IST phonologisch plausibel (/f/ kann 'f' oder 'v' sein). -> Gehört zu O.
- "Keiser" statt "Kaiser" IST phonologisch plausibel (/ai/ kann 'ai' oder 'ei' sein). -> Gehört zu O.
- "Bater" statt "Vater" ist NICHT plausibel (b klingt anders als f/v). -> Gehört zu A.

**Kategorien (in Reihenfolge der Entwicklung):**

**A - Alphabetisch (Hörfehler):**
- Fehler, die NICHT phonologisch plausibel sind (Wort klingt anders).
- Auslassungen, Hinzufügungen oder Vertauschungen von Lauten, die den Klang verändern.
- Beispiel: "Kober" statt "Koffer" (b statt f), "Bume" statt "Blume" (l fehlt).
- Dies deutet auf ein Defizit in der Lautverarbeitung hin.

**M - Morphematisch (Wortbausteine):**
- Fehler sind phonologisch plausibel (klingen richtig).
- Verletzung von Stammprinzip oder Ableitungsregeln (Auslautverhärtung, Umlautableitung).
- Das Wort könnte durch Verlängerung/Ableitung korrekt erschlossen werden.
- Beispiel: "Hunt" statt "Hund" (Hunde zeigt d), "Heuser" statt "Häuser" (Haus zeigt au).

**O - Orthografisch (Merkwörter):**
- Fehler sind phonologisch plausibel (klingen richtig).
- KEINE Ableitungsregel anwendbar - muss einfach gemerkt werden.
- Vokallänge (Doppelung, Dehnungs-h), s-Laute (s/ss/ß), gleich klingende Laute (f/v, ei/ai, e/ä).
- Beispiel: "Kofer" statt "Koffer", "Visch" statt "Fisch", "Keiser" statt "Kaiser".

**W - Wortübergreifend (Satzregeln):**
- Fehler sind phonologisch plausibel.
- Getrennt-/Zusammenschreibung, Satzzeichen, "dass" vs "das".
- Beispiel: "gar nicht" vs "garnicht", "so das" statt "sodass".

**G - Großschreibung:**
- Fehler bei der Groß- oder Kleinschreibung.
- Beispiel: "der hund" statt "der Hund", "Laufen" statt "laufen".

**Analyse-Prozess:**
1. **Hör-Probe:** Lies das geschriebene Wort laut vor. Klingt es exakt wie das Zielwort?
   - NEIN: Es ist fast immer **A**.
   - JA: Prüfe weiter.
2. Ist es ein Fehler der Groß-/Kleinschreibung? -> **G**.
3. Ist es ein Fehler der Getrennt-/Zusammenschreibung oder Satzzeichen? -> **W**.
4. Kann man durch Verlängerung/Ableitung die korrekte Schreibung finden? -> **M**.
5. Muss man die Schreibung einfach wissen (Merkwort)? -> **O**.

Gib deine Analyse als JSON zurück:
{
  "errors": [
    {
      "category": "A" | "M" | "O" | "W" | "G",
      "description": "Kurze Beschreibung des Fehlers auf DEUTSCH",
      "correction": "Was stattdessen geschrieben werden sollte",
      "reasoning": "Warum dieser Fehler in diese Kategorie fällt (auf DEUTSCH)"
    }
  ],
  "summary": "Gesamteinschätzung des Versuchs auf DEUTSCH"
}`

    const userPrompt = `Analyze this spelling attempt:
Target word: "${targetWord}"
Written word: "${writtenWord}"

Provide a detailed analysis following the Manus-LRS-Analyzer methodology.`

    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.3,
        })

        const content = completion.choices[0]?.message?.content
        if (!content) {
            throw new Error('No response from OpenAI')
        }

        const parsed = JSON.parse(content)
        const result = AnalysisResultSchema.parse(parsed)

        return result
    } catch (error) {
        console.error('Error analyzing spelling:', error)
        throw new Error('Failed to analyze spelling')
    }
}
const ReportResultSchema = z.object({
    assessment: z.string(),
    recommendation: z.string(),
})

export type ReportResult = z.infer<typeof ReportResultSchema>

/**
 * Generates a professional speech therapy session report based on aggregated errors.
 * 
 * @param errors - List of errors from the session
 * @returns Professional assessment and funding recommendation
 */
export async function generateSessionReport(
    errors: { word: string; written: string; category: string; description: string }[]
): Promise<ReportResult> {
    const systemPrompt = `Du bist ein erfahrener akademischer Sprachtherapeut (Logopäde), spezialisiert auf Lese-Rechtschreib-Störung (LRS).

Deine Aufgabe ist es, eine Liste von Rechtschreibfehlern aus einer Schülersitzung zu analysieren und einen professionellen diagnostischen Bericht sowie eine Förderempfehlung zu erstellen.

**Eingabedaten:**
Eine Liste von Fehlern, jeweils enthaltend:
- Zielwort
- Geschriebenes Wort
- Fehlerkategorie (PB, WB, MW, SR, GK basierend auf Manus-LRS-Analyzer)
- Fehlerbeschreibung

**Anforderungen an die Ausgabe:**

1. **Logopädische Einschätzung:**
   - Verfasse eine detaillierte, akademische Einschätzung der Rechtschreibleistung des Schülers.
   - Analysiere die Verteilung der Fehlerkategorien (K1 vs K2/K3/K4).
   - Identifiziere spezifische Muster (z.B. "Defizite in der Graphem-Phonem-Korrespondenz", "Mangelndes morphologisches Bewusstsein").
   - Verwende professionelle Terminologie (z.B. "Phonologische Bewusstheit", "Orthographisches Regelwissen", "Morphemkonstanz").
   - Tonfall: Klinisch, objektiv, ermutigend aber realistisch.
   - SPRACHE: AUSSCHLIESSLICH DEUTSCH.

2. **Förderempfehlung:**
   - Gib konkrete, umsetzbare Empfehlungen für Therapie oder schulische Förderung.
   - Priorisiere Interventionen basierend auf der Fehlerhierarchie (K1 > K4 > K2 > K3).
   - Schlage spezifische Übungen vor (z.B. "Silbenklatschen", "Wortstamm-Arbeit", "Merkwörter-Kartei").
   - Tonfall: Direktiv, pädagogisch, handlungsorientiert.
   - SPRACHE: AUSSCHLIESSLICH DEUTSCH.

Antworte als JSON:
{
  "assessment": "Vollständiger Text der Einschätzung...",
  "recommendation": "Vollständiger Text der Empfehlung..."
}`

    const userPrompt = `Analyze these errors and generate a report:
${JSON.stringify(errors, null, 2)}`

    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.4,
        })

        const content = completion.choices[0]?.message?.content
        if (!content) {
            throw new Error('No response from OpenAI')
        }

        const parsed = JSON.parse(content)
        return ReportResultSchema.parse(parsed)
    } catch (error) {
        console.error('Error generating session report:', error)
        // Return fallback if AI fails to avoid breaking the flow
        return {
            assessment: 'Eine detaillierte Einschätzung konnte momentan nicht generiert werden.',
            recommendation: 'Bitte orientieren Sie sich an der automatischen Fehlerkategorisierung.',
        }
    }
}
