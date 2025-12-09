import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { prisma } from '@/lib/prisma'
import { ArrowLeft, Plus, FileText, Trash2 } from 'lucide-react'
import { deleteWordList } from '@/actions/wordLists'

export default async function WordListsPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params

    const student = await prisma.student.findUnique({
        where: { id },
        include: {
            wordLists: {
                orderBy: { createdAt: 'desc' },
                include: {
                    _count: {
                        select: { entries: true },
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
                <Link href={`/students/${id}`}>
                    <Button variant="ghost" className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Zurück zum Schüler
                    </Button>
                </Link>

                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Wörterlisten
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Für {student.firstName} {student.lastName}
                        </p>
                    </div>
                    <Link href={`/students/${id}/lists/new`}>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Neue Liste
                        </Button>
                    </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {student.wordLists.map((list) => (
                        <Card key={list.id} className="hover:shadow-md transition-shadow">
                            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                                <CardTitle className="text-lg font-bold">
                                    <Link href={`/students/${id}/lists/${list.id}`} className="hover:underline">
                                        {list.name}
                                    </Link>
                                </CardTitle>
                                <FileText className="h-4 w-4 text-gray-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{list._count.entries}</div>
                                <p className="text-xs text-gray-500">Wörter</p>
                                <div className="mt-4 flex justify-end gap-2">
                                    <Link href={`/students/${id}/lists/${list.id}`}>
                                        <Button variant="outline" size="sm">
                                            Bearbeiten
                                        </Button>
                                    </Link>
                                    <form action={async () => {
                                        'use server'
                                        await deleteWordList(list.id, id)
                                    }}>
                                        <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </form>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                    {student.wordLists.length === 0 && (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            Noch keine Wörterlisten vorhanden.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
