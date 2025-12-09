import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { analyzeSpelling, generateSessionReport } from '@/lib/analysis-engine'
import { z } from 'zod'

const SpellingEntrySchema = z.object({
    targetWord: z.string().min(1),
    writtenWord: z.string().min(1),
})

const AnalysisRequestSchema = z.object({
    studentId: z.string(),
    spellingEntries: z.array(SpellingEntrySchema),
})

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const data = AnalysisRequestSchema.parse(body)

        // Create analysis session
        const session = await prisma.analysisSession.create({
            data: {
                studentId: data.studentId,
            },
        })

        // Process each spelling entry
        for (const entry of data.spellingEntries) {
            try {
                // Get or create spelling word
                let word = await prisma.spellingWord.findUnique({
                    where: { word: entry.targetWord },
                })

                if (!word) {
                    word = await prisma.spellingWord.create({
                        data: { word: entry.targetWord },
                    })
                }

                // Check if it's correct (case-sensitive now to catch capitalization errors)
                const isCorrect = entry.targetWord === entry.writtenWord

                // Create spelling attempt
                const attempt = await prisma.spellingAttempt.create({
                    data: {
                        sessionId: session.id,
                        wordId: word.id,
                        writtenWord: entry.writtenWord,
                        isCorrect,
                    },
                })

                // If incorrect, analyze with AI
                if (!isCorrect) {
                    const analysis = await analyzeSpelling(entry.targetWord, entry.writtenWord)

                    // Create error records
                    for (const error of analysis.errors) {
                        await prisma.error.create({
                            data: {
                                attemptId: attempt.id,
                                category: error.category,
                                description: error.description,
                                correction: error.correction,
                            },
                        })
                    }
                }
            } catch (entryError) {
                console.error(`Error processing entry ${entry.targetWord}:`, entryError)
                // Continue with next entry
            }
        }

        // Update session with summary
        const attempts = await prisma.spellingAttempt.findMany({
            where: { sessionId: session.id },
            include: { errors: true },
        })

        const errorsByCategory = {
            A: 0,
            M: 0,
            O: 0,
            W: 0,
            G: 0,
        }

        type ErrorCategory = keyof typeof errorsByCategory

        attempts.forEach((attempt) => {
            attempt.errors.forEach((error) => {
                if (error.category in errorsByCategory) {
                    errorsByCategory[error.category as ErrorCategory]++
                }
            })
        })

        const totalErrors = Object.values(errorsByCategory).reduce((a, b) => a + b, 0)
        const summary = `Analyse abgeschlossen: ${attempts.length} Wörter, ${totalErrors} Fehler (A: ${errorsByCategory.A}, M: ${errorsByCategory.M}, O: ${errorsByCategory.O}, W: ${errorsByCategory.W}, G: ${errorsByCategory.G})`

        // Generate professional report if there are errors
        let assessment = null
        let recommendation = null





        // Refetch attempts with word relation to get target words for the report
        const attemptsWithWords = await prisma.spellingAttempt.findMany({
            where: { sessionId: session.id },
            include: {
                errors: true,
                word: true
            },
        })

        if (totalErrors > 0) {
            const errorList = attemptsWithWords.flatMap((att: typeof attemptsWithWords[number]) =>
                att.errors.map((err: typeof att.errors[number]) => ({
                    word: att.word.word,
                    written: att.writtenWord,
                    category: err.category,
                    description: err.description
                }))
            )

            const report = await generateSessionReport(errorList)
            // Fix Swiss German orthography (replace ß with ss)
            assessment = report.assessment ? report.assessment.replace(/ß/g, 'ss') : null
            recommendation = report.recommendation ? report.recommendation.replace(/ß/g, 'ss') : null
        }

        await prisma.analysisSession.update({
            where: { id: session.id },
            data: {
                summary,
                professionalAssessment: assessment,
                fundingRecommendation: recommendation
            },
        })

        return NextResponse.json({ sessionId: session.id })
    } catch (error) {
        console.error('Error analyzing spelling:', error)
        return NextResponse.json(
            { error: 'Failed to analyze spelling' },
            { status: 500 }
        )
    }
}
