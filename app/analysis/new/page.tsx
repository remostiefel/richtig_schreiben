'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Loader2, Plus, Trash2, Sparkles } from 'lucide-react'

interface Student {
    id: string
    firstName: string
    lastName: string
}

interface SpellingEntry {
    id: string
    targetWord: string
    writtenWord: string
}

export default function NewAnalysisPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [analyzing, setAnalyzing] = useState(false)
    const [students, setStudents] = useState<Student[]>([])
    const [selectedStudentId, setSelectedStudentId] = useState('')
    const [spellingEntries, setSpellingEntries] = useState<SpellingEntry[]>([
        { id: '1', targetWord: '', writtenWord: '' },
    ])

    useEffect(() => {
        fetch('/api/students')
            .then((res) => res.json())
            .then((data) => setStudents(data))
            .catch((error) => console.error('Error fetching students:', error))
    }, [])

    const addEntry = () => {
        setSpellingEntries([
            ...spellingEntries,
            { id: Date.now().toString(), targetWord: '', writtenWord: '' },
        ])
    }

    const removeEntry = (id: string) => {
        if (spellingEntries.length > 1) {
            setSpellingEntries(spellingEntries.filter((entry) => entry.id !== id))
        }
    }

    const updateEntry = (id: string, field: 'targetWord' | 'writtenWord', value: string) => {
        setSpellingEntries(
            spellingEntries.map((entry) =>
                entry.id === id ? { ...entry, [field]: value } : entry
            )
        )
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedStudentId) {
            alert('Bitte wählen Sie einen Schüler aus')
            return
        }

        setAnalyzing(true)

        try {
            const response = await fetch('/api/analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentId: selectedStudentId,
                    spellingEntries: spellingEntries.filter(
                        (e) => e.targetWord && e.writtenWord
                    ),
                }),
            })

            if (response.ok) {
                const result = await response.json()
                router.push(`/students/${selectedStudentId}/report/${result.sessionId}`)
            } else {
                alert('Fehler bei der Analyse')
            }
        } catch (error) {
            console.error('Error analyzing:', error)
            alert('Fehler bei der Analyse')
        } finally {
            setAnalyzing(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            <div className="container mx-auto px-4 py-8">
                <Link href="/">
                    <Button variant="ghost" className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Zurück
                    </Button>
                </Link>

                <Card className="max-w-4xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-3xl">Neue Rechtschreibanalyse</CardTitle>
                        <CardDescription>
                            Erfassen Sie die Rechtschreibversuche des Schülers für die KI-gestützte Analyse
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Student Selection */}
                            <div className="space-y-2">
                                <label htmlFor="student" className="text-sm font-medium">
                                    Schüler auswählen *
                                </label>
                                <select
                                    id="student"
                                    required
                                    value={selectedStudentId}
                                    onChange={(e) => setSelectedStudentId(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                >
                                    <option value="">Bitte wählen...</option>
                                    {students.map((student) => (
                                        <option key={student.id} value={student.id}>
                                            {student.firstName} {student.lastName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Spelling Entries */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <label className="text-sm font-medium">Rechtschreibversuche</label>
                                    <Button type="button" onClick={addEntry} size="sm" variant="outline">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Weiteres Wort
                                    </Button>
                                </div>

                                <div className="space-y-3">
                                    {spellingEntries.map((entry, index) => (
                                        <div key={entry.id} className="flex gap-3 items-start">
                                            <div className="flex-1 grid md:grid-cols-2 gap-3">
                                                <div>
                                                    <Input
                                                        placeholder="Richtiges Wort (z.B. Koffer)"
                                                        value={entry.targetWord}
                                                        onChange={(e) => updateEntry(entry.id, 'targetWord', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <Input
                                                        placeholder="Geschriebenes Wort (z.B. Kober)"
                                                        value={entry.writtenWord}
                                                        onChange={(e) => updateEntry(entry.id, 'writtenWord', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            {spellingEntries.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => removeEntry(entry.id)}
                                                >
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Submit */}
                            <div className="flex gap-4 pt-4">
                                <Button type="submit" disabled={analyzing} className="flex-1" size="lg">
                                    {analyzing ? (
                                        <>
                                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                            Analyse läuft...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="mr-2 h-5 w-5" />
                                            Analyse starten
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
