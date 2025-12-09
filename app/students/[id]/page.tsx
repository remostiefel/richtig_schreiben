import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { prisma } from '@/lib/prisma'
import { ArrowLeft, Plus, FileText, Calendar } from 'lucide-react'
import DeleteReportButton from '@/components/DeleteReportButton'
import CsvImportDialog from '@/components/CsvImportDialog'

export default async function StudentDetailPage({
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
                    _count: {
                        select: { attempts: true },
                    },
                },
            },
        },
    })

    if (!student) {
        notFound()
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            <div className="container mx-auto px-4 py-8">
                <Link href="/students">
                    <Button variant="ghost" className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Zurück zur Übersicht
                    </Button>
                </Link>

                {/* Student Header */}
                <div className="mb-8">
                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-900">
                                {student.firstName} {student.lastName}
                            </h1>
                            {student.grade && (
                                <p className="text-xl text-gray-600 mt-2">Klasse {student.grade}</p>
                            )}
                            {student.notes && (
                                <p className="text-gray-600 mt-4 max-w-2xl">{student.notes}</p>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex gap-2 mt-4">
                    <CsvImportDialog studentId={student.id} />
                    <Link href={`/students/${student.id}/words`}>
                        <Button variant="outline">
                            <FileText className="mr-2 h-5 w-5" />
                            Alle Wörter
                        </Button>
                    </Link>
                    <Link href="/analysis/new">
                        <Button size="lg">
                            <Plus className="mr-2 h-5 w-5" />
                            Neue Analyse
                        </Button>
                    </Link>
                </div>


                {/* Sessions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Analysen</CardTitle>
                        <CardDescription>
                            Alle durchgeführten Rechtschreibanalysen für diesen Schüler
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {student.sessions.length === 0 ? (
                            <div className="text-center py-12">
                                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                <p className="text-gray-600 mb-4">Noch keine Analysen vorhanden</p>
                                <Link href="/analysis/new">
                                    <Button>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Erste Analyse erstellen
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {student.sessions.map((session: typeof student.sessions[number]) => (
                                    <div
                                        key={session.id}
                                        className="p-4 rounded-lg border bg-white hover:shadow-md transition-shadow"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <Calendar className="h-5 w-5 text-indigo-600" />
                                                <div>
                                                    <div className="font-semibold text-lg">
                                                        {new Date(session.date).toLocaleDateString('de-DE', {
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric',
                                                        })}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {session._count.attempts} Wörter analysiert
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Link href={`/students/${student.id}/report/${session.id}`}>
                                                    <Button variant="outline" size="sm">
                                                        Bericht anzeigen
                                                    </Button>
                                                </Link>
                                                <DeleteReportButton
                                                    sessionId={session.id}
                                                    variant="ghost"
                                                    size="icon"
                                                    iconOnly
                                                    className="text-gray-400 hover:text-red-600 hover:bg-red-50"
                                                />
                                            </div>
                                        </div>
                                        {session.summary && (
                                            <p className="text-sm text-gray-600 mt-2 ml-8 border-l-2 border-indigo-100 pl-3">
                                                {session.summary}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
