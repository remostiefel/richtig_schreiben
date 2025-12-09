import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { prisma } from '@/lib/prisma'
import { ArrowLeft, Trash2, Plus } from 'lucide-react'
import { addWordToList, removeWordFromList, updateWordList } from '@/actions/wordLists'

export default async function WordListDetailPage({
    params,
}: {
    params: Promise<{ id: string; listId: string }>
}) {
    const { id, listId } = await params

    const list = await prisma.wordList.findUnique({
        where: { id: listId },
        include: {
            entries: {
                orderBy: { createdAt: 'desc' },
            },
        },
    })

    if (!list || list.studentId !== id) {
        notFound()
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            <div className="container mx-auto px-4 py-8 max-w-3xl">
                <Link href={`/students/${id}/lists`}>
                    <Button variant="ghost" className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Zurück zu den Listen
                    </Button>
                </Link>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">{list.name}</h1>
                    <p className="text-gray-600 mt-2">{list.entries.length} Wörter</p>
                </div>

                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>Neues Wort hinzufügen</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form
                            action={async (formData) => {
                                'use server'
                                const word = formData.get('word') as string
                                if (word) {
                                    await addWordToList(listId, word)
                                }
                            }}
                            className="flex gap-2"
                        >
                            <Input name="word" placeholder="Wort eingeben..." required />
                            <Button type="submit">
                                <Plus className="mr-2 h-4 w-4" />
                                Hinzufügen
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Wörter</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="divide-y">
                            {list.entries.map((entry) => (
                                <div key={entry.id} className="flex items-center justify-between py-3">
                                    <span className="text-lg">{entry.word}</span>
                                    <form
                                        action={async () => {
                                            'use server'
                                            await removeWordFromList(entry.id, listId)
                                        }}
                                    >
                                        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-red-600">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </form>
                                </div>
                            ))}
                            {list.entries.length === 0 && (
                                <div className="py-8 text-center text-gray-500">
                                    Diese Liste ist leer.
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
