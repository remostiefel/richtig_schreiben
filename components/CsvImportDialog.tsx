'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Upload, FileText, Loader2, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

interface CsvImportDialogProps {
    studentId: string
}

export default function CsvImportDialog({ studentId }: CsvImportDialogProps) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [text, setText] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (event) => {
            const content = event.target?.result as string
            setText(content)
        }
        reader.readAsText(file)
    }

    const parseAndSubmit = async () => {
        setIsLoading(true)
        setError(null)

        try {
            // Parse text
            const lines = text.trim().split('\n')
            const spellingEntries: { targetWord: string; writtenWord: string }[] = []

            for (const line of lines) {
                if (!line.trim()) continue

                // Try splitting by Tab first, then semicolon, then comma
                let parts = line.split('\t')
                if (parts.length < 2) parts = line.split(';')
                if (parts.length < 2) parts = line.split(',')

                if (parts.length >= 2) {
                    const targetWord = parts[0].trim()
                    const writtenWord = parts[1].trim()

                    if (targetWord && writtenWord) {
                        spellingEntries.push({ targetWord, writtenWord })
                    }
                }
            }

            if (spellingEntries.length === 0) {
                throw new Error('Keine gültigen Einträge gefunden. Bitte Format prüfen: "Zielwort [TAB] Geschriebenes Wort"')
            }

            // Submit to API
            const response = await fetch('/api/analysis', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    studentId,
                    spellingEntries,
                }),
            })

            if (!response.ok) {
                throw new Error('Fehler beim Senden der Daten')
            }

            const data = await response.json()

            setOpen(false)
            setText('')
            router.push(`/students/${studentId}/report/${data.sessionId}`)
            router.refresh()

        } catch (err) {
            console.error('Import error:', err)
            setError(err instanceof Error ? err.message : 'Ein unbekannter Fehler ist aufgetreten')
        } finally {
            setIsLoading(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Tab') {
            e.preventDefault()
            const start = e.currentTarget.selectionStart
            const end = e.currentTarget.selectionEnd

            const newValue = text.substring(0, start) + '\t' + text.substring(end)
            setText(newValue)

            // Restore focus and cursor position
            const target = e.currentTarget
            requestAnimationFrame(() => {
                target.selectionStart = target.selectionEnd = start + 1
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Import (CSV/Text)
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Fehlerliste importieren</DialogTitle>
                    <DialogDescription>
                        Fügen Sie hier Ihre Liste ein oder laden Sie eine Datei hoch.
                        Format: <strong>Zielwort</strong> [TAB] <strong>Geschriebenes Wort</strong>
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="file">Datei hochladen (.txt, .csv, .tsv)</Label>
                        <input
                            id="file"
                            type="file"
                            accept=".txt,.csv,.tsv"
                            onChange={handleFileUpload}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">Oder Text einfügen</span>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="text">Text-Eingabe</Label>
                        <Textarea
                            id="text"
                            placeholder={`Hund\tHunt\nKatze\tKatze\nVogel\tFogel`}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="h-[200px] font-mono"
                        />
                    </div>

                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Fehler</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
                        Abbrechen
                    </Button>
                    <Button onClick={parseAndSubmit} disabled={isLoading || !text.trim()}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Analysiere...
                            </>
                        ) : (
                            <>
                                <FileText className="mr-2 h-4 w-4" />
                                Importieren & Analysieren
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
