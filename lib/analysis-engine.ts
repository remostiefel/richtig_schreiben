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
  const systemPrompt = `Du bist ein Experte für deutsche Rechtschreibanalyse nach der HSP-Methodik (Hamburger Schreib-Probe) und SLRT-II.

Deine Aufgabe ist es, Rechtschreibfehler zu analysieren und in fünf Kategorien einzuteilen: A, M, O, W, G.

**GRUNDPRINZIP: Phonologische Plausibilität („Hör-Probe“)**
Das wichtigste Entscheidungskriterium ist die phonologische Plausibilität.
**Regel:** Wenn das falsch geschriebene Wort beim deutlichen Vorlesen **gleich oder nahezu gleich** klingt wie das Zielwort, liegt KEIN alphabetischer Fehler vor. A-Fehler sind nur gegeben, wenn sich das Laut-Skelett qualitativ verändert.

**Die Fehlerkategorien (A–M–O–W–G) - Hierarchische Prüfung:**

**1. G – Groß-/Kleinschreibung:**
- Prüfung: Stimmt die Groß-/Kleinschreibung des Anfangsbuchstabens?
- Dieser Fehler wird IMMER ZUSÄTZLICH zu anderen Fehlern erfasst.

**2. A – Alphabetische Fehler (Hörfehler):**
- **Definition:** Das Laut-Skelett ist beschädigt. Man schreibt nicht, was man hört.
- **Kriterium:** Die Lautfolge oder Lautqualität ändert sich eindeutig.
- **BEISPIELE (A):**
  - "Unterricht" -> "untricht" (Silbe fehlt)
  - "versprechen" -> "vesprechen" (r fehlt)
  - "niemand" -> "nimad" (n fehlt)
  - "lesen" -> "lisen" (Vokalqualität geändert)
- **AUSSCHLÜSSE (KEIN A, sondern O!):**
  - **Vokallänge/Kürze**: Fehler bei Dehnung (h, ie, aa, oo, ee) oder Schärfung (ck, tz, Doppelkonsonant) sind KEINE A-Fehler.
    - "spilen" -> "spielen" (i klingt wie ie -> **O**)
    - "Zahn" -> "Zan" (a klingt wie ah -> **O**)
  - **Stumme Zeichen**: "ihm" -> "im", "ohne" -> "one" -> **O**
  - **Verwechslung F/V**: "versuchen" -> "fersuchen", "viele" -> "fiele" (klingt IDENTISCH -> **O**)
  - **Doppelkonsonanten (l/ll, r/rr, m/mm, etc.)**: 
    - "klingt IDENTISCH" -> KEIN A-Fehler!
    - "schnell" -> "schnel" (ll klingt wie l -> **O**)
    - "Unterricht" -> "untericht" (rr klingt wie r -> **O**)
  - **ABER ACHTUNG (KOMPLEXE FÄLLE)**:
    - "schläft" -> "Schlaf": Hier fehlt das 't' am Ende UND der Vokal ist anders -> Das Wort klingt DEUTLICH anders -> **A** (plus **G**).

**3. M – Morphematische Fehler (Baustein-Fehler):**
- **Definition:** Verstoß gegen die Morphemkonstanz (Stammprinzip).
- **Voraussetzung:** Die korrekte Schreibung lässt sich aus einem STAMM oder GRUNDWORT ableiten.
- **HAUPTFÄLLE (M):**
  - **Auslautverhärtung**: "Hund" -> "Hunt" (Ableitung: Hunde -> d hörbar). "Motorrad" -> "Motorat" (Ableitung: Räder).
  - **Umlaut-Ableitung**: "Wälder" -> "Welder" (Ableitung: Wald). "Häuser" -> "Heuser" (Ableitung: Haus).
- **Grenze zu O**: Wenn KEINE Ableitung hilft oder existiert, ist es O.

**4. O – Orthografische Fehler (Regel- und Merkfehler):**
- **Definition:** Das Wort klingt phonologisch plausibel (richtig), aber verstößt gegen Regeln.
- **HAUPTFÄLLE (O):**
  - **Dehnung (Länge)**: "Zahn" -> "Zan", "ihn" -> "in", "sieht" -> "siet", "spielen" -> "spilen", "ihm" -> "im".
  - **Schärfung (Kürze)**: "rennen" -> "renen", "schmeckt" -> "schmekt", "spritzt" -> "sprizt", "verrechnen" -> "verechnen", "schnell" -> "schnel", "Unterricht" -> "untericht".
  - **Doppelvokale**: "See" -> "Se".
  - **Lautqualitäten (V/F, Mai/Mei)**: "Vater" -> "Fater", "versuchen" -> "fersuchen", "viele" -> "fiele".

**5. W – Wortübergreifende Fehler:**
- Getrennt-/Zusammenschreibung, Satzzeichen, das/dass.

**ENTSCHEIDUNGS-LOGIK (Decision Tree):**

1. **G-Prüfung**: Ist der Anfangsbuchstabe falsch groß/klein? -> **G** (markieren und weiter).

2. **Sound-Check (A-Prüfung)**:
   - Lies das Wort laut. Ändert sich das Laut-Skelett signifikant (fehlender Konsonant wie 't', anderer Vokal)?
   - "schläft" -> "Schlaf" (klingt anders!) -> **A**.
   - *Ausnahme*: Nur Längenunterschied (kurz/lang) oder stummes Zeichen oder V/F oder Doppel-/Einfachkonsonant? -> Dann NICHT A (weiter zu M/O).
   - Falls ECHTE Änderung -> **A**.

3. **Ableitungs-Check (M-Prüfung)**:
   - Klingt das Wort gleich (d/t, ä/e)?
   - Hilft "Verlängern" (Hund->Hunde) oder "Ableiten" (Wald->Wälder)?
   - Falls JA -> **M**.

4. **Regel-Check (O-Prüfung)**:
   - Klingt das Wort gleich?
   - Verstoß gegen Dehnung, Schärfung, Merkwörter?
   - Falls JA -> **O**.

**Referenz-Beispiele für deine Analyse:**
- Unterricht -> untricht: **A** (e fehlt)
- versprechen -> vesprechen: **A** (r fehlt)
- schläft -> Schlaf: **A, G** (t fehlt, Vokal anders)
- fehlen -> fellen: **O** (Länge)
- geht -> gett: **O** (Länge)
- verrechnen -> verechnen: **O** (Schärfung)
- schmeckt -> schmekt: **O** (Schärfung)
- spritzt -> sprizt: **O** (Schärfung)
- Motorrad -> Motorat: **M** (Ableitung Rad)
- Wälder -> Welder: **M** (Ableitung Wald)
- ihn -> in: **O** (stummes h)
- ohne -> one: **O** (stummes h)
- untericht -> Unterricht: **O** (Doppelung)
- fersuchen -> versuchen: **O** (V/F)
- spilen -> spielen: **O** (i/ie)

**AUSGABE-FORMAT:**
Gib deine Analyse als JSON zurück. LISTE ALLE GEFUNDENEN FEHLER AUF!

**WICHTIG - Handlungsorientiertes 'reasoning' (FRESCH-Strategien):**
Nenne im 'reasoning' nicht nur die Fehlerkategorie, sondern auch die STRATEGIE, die geholfen hätte:

**Bei M-Fehlern:**
- Auslautverhärtung → "FRESCH-Strategie 'Verlängern' hätte geholfen: [Beispiel]"
- Umlautableitung → "FRESCH-Strategie 'Ableiten' hätte geholfen: [Ableitung vom Stamm]"

**Bei O-Fehlern:**
- Silbengelenk/Schärfung → "FRESCH-Strategie 'Schwingen' hätte geholfen: [Silbierung]"
- Merkwörter (h, V/F) → "FRESCH-Strategie: Merken (keine Regel anwendbar)"

**Beispiel-reasoning**:
"Das Kind schreibt 'Hunt' statt 'Hund'. Dies ist ein morphematischer Fehler (Auslautverhärtung). Die FRESCH-Strategie 'Verlängern' (Hun-de) hätte das 'd' hörbar gemacht."

Antworte als JSON:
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
   - Analysiere die Verteilung der Fehlerkategorien (K1 vs K2/K3/K4). Identifiziere spezifische Muster (z.B. "Defizite in der Graphem-Phonem-Korrespondenz").
   - Tonfall: Klinisch, objektiv. 
   - **FORMATIERUNG: KOMPAKT, keine Leerzeilen zwischen Sätzen. Fliesstext.**

2. **Förderempfehlung - STRUKTUR (A-M-O-W-G):**
   - **FORMATIERUNG: KOMPAKTE LISTE ohne Leerzeilen zwischen den Punkten.**
   - Gib konkrete Empfehlungen in dieser Reihenfolge:
     1. **A-Ebene**: Sicherung Graphem-Phonem (Lautgebärden, Silbenbögen, Anlauttabellen, segmentierendes Sprechen, Lautleseverfahren).
     2. **M-Ebene**: Morphemkonstanz (Wortstämme/Wortfamilien, Verlängern/Ableiten, Morphem-Stolpersteine).
     3. **O-Ebene**: Regelwissen (Dehnung/Schärfung, Schreibsilben, Merkwörter-Kartei).
     4. **W-Ebene**: Wortgrenzen/Satzbau (Satzglieder umstellen, Getrennt-/Zusammenschreibung, das/dass).
     5. **G-Ebene**: Grammatik (Nomen/Nominalisierungen, Satzanfänge).

   - Tonfall: Direktiv, handlungsorientiert.
   - Falls eine Kategorie keine Fehler aufweist, überspringen.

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
