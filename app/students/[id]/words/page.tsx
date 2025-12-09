import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { prisma } from '@/lib/prisma'
import { ArrowLeft, Calendar, FileText, AlertCircle, CheckCircle2 } from 'lucide-react'
import EditWordDialog from '@/components/EditWordDialog'

export default async function AllWordsPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params

    const student = await prisma.student.findUnique({
        where: { id },
        include: {
            sessions: {
                orderBy: { date: 'desc' },
                include: {
                    attempts: {
                        include: {
                            word: true,
                            errors: true,
                        },
                        orderBy: { createdAt: 'desc' },
                    },
                },
            },
        },
    })

    if (!student) {
        notFound()
    }

    // Flatten all attempts with session info
    const allAttempts = student.sessions.flatMap(session =>
        session.attempts.map(attempt => ({
            ...attempt,
            sessionDate: session.date,
            sessionId: session.id,
        }))
    )

    // Sort by date (newest first)
    allAttempts.sort((a, b) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime())

    const totalWords = allAttempts.length
    const incorrectWords = allAttempts.filter(a => !a.isCorrect).length

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            <div className="container mx-auto px-4 py-8">
                <Link href={`/students/${id}`}>
                    <Button variant="ghost" className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Zurück zum Schüler
                    </Button>
                </Link>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Alle Wörter
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Für {student.firstName} {student.lastName}
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <Card className="bg-white/50 backdrop-blur-sm">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-gray-900">{totalWords}</div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Wörter gesamt</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-red-50/50 backdrop-blur-sm border-red-100">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-red-700">{incorrectWords}</div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Mit Fehlern</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-green-50/50 backdrop-blur-sm border-green-100">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-green-700">{totalWords - incorrectWords}</div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Richtig</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-indigo-50/50 backdrop-blur-sm border-indigo-100">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-indigo-700">{student.sessions.length}</div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Analysen</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Word List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Wörterliste</CardTitle>
                        <CardDescription>
                            Alle eingegebenen Wörter aus allen Analysen. Klicken Sie auf den Stift um einen Eintrag zu bearbeiten.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {allAttempts.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">
                                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                                <p>Noch keine Wörter erfasst</p>
                                <p className="text-sm mt-2">Führen Sie eine Analyse durch, um Wörter zu erfassen.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                        <tr>
                                            <th className="px-4 py-3 text-left font-medium">Datum</th>
                                            <th className="px-4 py-3 text-left font-medium">Zielwort</th>
                                            <th className="px-4 py-3 text-left font-medium">Geschrieben</th>
                                            <th className="px-4 py-3 text-left font-medium">Status</th>
                                            <th className="px-4 py-3 text-left font-medium">Fehler</th>
                                            <th className="px-4 py-3 text-right font-medium">Aktion</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {allAttempts.map((attempt) => (
                                            <tr key={attempt.id} className={attempt.isCorrect ? 'bg-white' : 'bg-red-50/30'}>
                                                <td className="px-4 py-3 text-gray-500">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-3 w-3" />
                                                        {new Date(attempt.sessionDate).toLocaleDateString('de-DE')}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 font-medium text-gray-900">
                                                    {attempt.word.word}
                                                </td>
                                                <td className={`px-4 py-3 font-medium ${attempt.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                                    {attempt.writtenWord}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {attempt.isCorrect ? (
                                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Richtig
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-700">
                                                            <AlertCircle className="h-3 w-3" />
                                                            Fehler
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-wrap gap-1">
                                                        {attempt.errors.map((error) => (
                                                            <span
                                                                key={error.id}
                                                                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700"
                                                                title={error.description}
                                                            >
                                                                {error.category}
                                                            </span>
                                                        ))}
                                                        {attempt.errors.length === 0 && !attempt.isCorrect && (
                                                            <span className="text-gray-400 text-xs">-</span>
                                                        )}
                                                        {attempt.isCorrect && (
                                                            <span className="text-gray-400 text-xs">-</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <EditWordDialog
                                                        attemptId={attempt.id}
                                                        targetWord={attempt.word.word}
                                                        writtenWord={attempt.writtenWord}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
