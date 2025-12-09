import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { prisma } from '@/lib/prisma'
import ReactMarkdown from 'react-markdown'
import { ArrowLeft, AlertCircle, CheckCircle2, FileText, Sparkles } from 'lucide-react'
import AnalysisChart from '@/components/AnalysisChart'
import PrintButton from '@/components/PrintButton'
import DeleteReportButton from '@/components/DeleteReportButton'
import SaveWordListDialog from '@/components/SaveWordListDialog'

const toSwissGerman = (text: string) => {
    return text.replace(/ß/g, 'ss')
}

export default async function ReportPage({
    params,
}: {
    params: Promise<{ id: string; sessionId: string }>
}) {
    const { id, sessionId } = await params

    const session = await prisma.analysisSession.findUnique({
        where: { id: sessionId },
        include: {
            student: true,
            attempts: {
                include: {
                    word: true,
                    errors: true,
                },
            },
        },
    })

    if (!session || session.studentId !== id) {
        notFound()
    }

    // Calculate statistics
    const totalWords = session.attempts.length
    const correctWords = session.attempts.filter((a: typeof session.attempts[number]) => a.isCorrect).length
    // const incorrectWords = totalWords - correctWords // Unused variable

    const errorsByCategory = {
        A: 0,
        M: 0,
        O: 0,
        W: 0,
        G: 0,
    }

    type ErrorCategory = keyof typeof errorsByCategory

    session.attempts.forEach((attempt: typeof session.attempts[number]) => {
        attempt.errors.forEach((error: typeof attempt.errors[number]) => {
            if (error.category in errorsByCategory) {
                errorsByCategory[error.category as ErrorCategory]++
            }
        })
    })

    const chartData = [
        { name: 'Alphabetisch', errors: errorsByCategory.A, fill: '#ef4444' }, // A
        { name: 'Morphematisch', errors: errorsByCategory.M, fill: '#f59e0b' }, // M
        { name: 'Orthografisch', errors: errorsByCategory.O, fill: '#3b82f6' }, // O
        { name: 'Wortübergreifend', errors: errorsByCategory.W, fill: '#8b5cf6' }, // W
        { name: 'Großschreibung', errors: errorsByCategory.G, fill: '#10b981' }, // G
    ]

    const totalErrors = Object.values(errorsByCategory).reduce((a, b) => a + b, 0)
    const dominantCategory = Object.entries(errorsByCategory).reduce((a, b) =>
        b[1] > a[1] ? b : a
    )[0]

    const recommendations: Record<string, string> = {
        A: 'Alphabetisch (Hörfehler): Laute hören, Silben klatschen, Reimwörter finden. Fokus auf Graphem-Phonem-Korrespondenz.',
        M: 'Morphematisch (Wortbausteine): Wortstämme erkennen, Ableitungen bilden, Auslautverhärtung thematisieren.',
        O: 'Orthografisch (Merkwörter): Vokallängen-Markierung (Doppelkonsonanten, Dehnungs-h), Merkwörter üben.',
        W: 'Wortübergreifend (Satzregeln): Zusammen-/Getrenntschreibung, Satzzeichen.',
        G: 'Großschreibung: Nomen erkennen (Artikelprobe), Satzanfänge.',
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            <div className="container mx-auto px-4 py-8">
                <Link href={`/students/${id}`}>
                    <Button variant="ghost" className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Zurück zum Schüler
                    </Button>
                </Link>

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900">
                        Analyse-Bericht: {session.student.firstName} {session.student.lastName}
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Erstellt am {new Date(session.date).toLocaleDateString('de-DE')}
                    </p>
                </div>

                {/* Statistics Cards - Compact */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <Card className="bg-white/50 backdrop-blur-sm">
                        <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                            <CardDescription className="text-xs uppercase tracking-wider font-semibold mb-1">Wörter</CardDescription>
                            <div className="text-2xl font-bold text-gray-900">{totalWords}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-green-50/50 backdrop-blur-sm border-green-100">
                        <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                            <CardDescription className="text-xs uppercase tracking-wider font-semibold text-green-600 mb-1">Richtig</CardDescription>
                            <div className="text-2xl font-bold text-green-700 flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5" />
                                {correctWords}
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-red-50/50 backdrop-blur-sm border-red-100">
                        <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                            <CardDescription className="text-xs uppercase tracking-wider font-semibold text-red-600 mb-1">Fehler</CardDescription>
                            <div className="text-2xl font-bold text-red-700 flex items-center gap-2">
                                <AlertCircle className="h-5 w-5" />
                                {totalErrors}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Error Distribution Chart */}
                {totalErrors > 0 && (
                    <Card className="mb-8">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-lg">Fehlerverteilung</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[250px]">
                                <AnalysisChart data={chartData} />
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-4 mb-8 print:hidden">
                    <SaveWordListDialog
                        studentId={id}
                        words={session.attempts.filter((a: any) => !a.isCorrect).map((a: any) => a.writtenWord)}
                        defaultName={`Fehler aus Analyse vom ${new Date(session.date).toLocaleDateString('de-DE')}`}
                    />
                    <DeleteReportButton sessionId={sessionId} studentId={id} variant="outline" size="sm" />
                    <PrintButton />
                </div>

                {/* Professional Assessment */}
                {session.professionalAssessment && (
                    <Card className="mb-6 border-l-4 border-l-blue-500 shadow-sm print:shadow-none print:border">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xl flex items-center gap-2">
                                <FileText className="h-5 w-5 text-blue-600" />
                                Logopädische Einschätzung
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
                                <ReactMarkdown>{toSwissGerman(session.professionalAssessment)}</ReactMarkdown>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Funding Recommendation */}
                {session.fundingRecommendation && (
                    <Card className="mb-8 border-l-4 border-l-green-500 shadow-sm print:shadow-none print:border">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Sparkles className="h-5 w-5 text-green-600" />
                                Förderempfehlung
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
                                <ReactMarkdown>{toSwissGerman(session.fundingRecommendation)}</ReactMarkdown>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Detailed Errors Table */}
                <Card>
                    <CardHeader className="pb-4">
                        <CardTitle className="text-lg">Detaillierte Fehleranalyse</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                    <tr>
                                        <th className="px-6 py-3 font-medium">Zielwort</th>
                                        <th className="px-6 py-3 font-medium">Geschrieben</th>
                                        <th className="px-6 py-3 font-medium">Kategorie</th>
                                        <th className="px-6 py-3 font-medium">Analyse & Korrektur</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {[...session.attempts]
                                        .sort((a: typeof session.attempts[number], b: typeof session.attempts[number]) => {
                                            // Helper to get category rank (A=1, M=2, O=3, W=4, G=5, Correct=99)
                                            const getRank = (attempt: typeof session.attempts[number]) => {
                                                if (attempt.isCorrect) return 99 // Correct words last
                                                if (!attempt.errors || attempt.errors.length === 0) return 98 // No errors (but not correct) before correct ones

                                                const categoryOrder: Record<string, number> = { A: 1, M: 2, O: 3, W: 4, G: 5 }
                                                // Find the lowest rank (highest priority) among all errors for the attempt
                                                const minRank = attempt.errors.reduce((min, error) => {
                                                    const rank = categoryOrder[error.category] || 97 // Default rank for unknown categories
                                                    return Math.min(min, rank)
                                                }, 97) // Start with a high default rank

                                                return minRank
                                            }

                                            const rankA = getRank(a)
                                            const rankB = getRank(b)

                                            if (rankA !== rankB) return rankA - rankB

                                            // Secondary sort: Alphabetical
                                            return a.word.word.localeCompare(b.word.word)
                                        })
                                        .map((attempt: typeof session.attempts[number]) => {
                                            // If correct, show simple row
                                            if (attempt.isCorrect) {
                                                return (
                                                    <tr key={attempt.id} className="bg-white hover:bg-gray-50/50">
                                                        <td className="px-6 py-3 font-medium text-gray-900">{attempt.word.word}</td>
                                                        <td className="px-6 py-3 text-green-600 flex items-center gap-2">
                                                            {attempt.writtenWord}
                                                            <CheckCircle2 className="h-3 w-3" />
                                                        </td>
                                                        <td className="px-6 py-3 text-gray-400">-</td>
                                                        <td className="px-6 py-3 text-gray-400">-</td>
                                                    </tr>
                                                )
                                            }

                                            // If incorrect, show row with error details
                                            return (
                                                <tr key={attempt.id} className="bg-red-50/10 hover:bg-red-50/20">
                                                    <td className="px-6 py-4 font-medium text-gray-900 align-top">{attempt.word.word}</td>
                                                    <td className="px-6 py-4 text-red-600 font-medium align-top">{attempt.writtenWord}</td>
                                                    <td className="px-6 py-4 align-top">
                                                        <div className="flex flex-col gap-2">
                                                            {attempt.errors.map((error: typeof attempt.errors[number]) => (
                                                                <span key={error.id} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-indigo-100 text-indigo-700">
                                                                    {error.category}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 align-top">
                                                        <div className="space-y-3">
                                                            {attempt.errors.map((error: typeof attempt.errors[number]) => (
                                                                <div key={error.id} className="text-sm">
                                                                    <p className="text-gray-900 font-medium mb-0.5">{error.description}</p>
                                                                    <p className="text-gray-500 text-xs">Korrektur: <span className="font-mono text-gray-700">{error.correction}</span></p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
