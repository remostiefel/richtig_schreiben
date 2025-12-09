'use client'

import { useState } from 'react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { updateSpellingAttempt, deleteSpellingAttempt } from '@/actions/wordLists'
import { Pencil, Loader2, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface EditWordDialogProps {
    attemptId: string
    targetWord: string
    writtenWord: string
}

export default function EditWordDialog({ attemptId, targetWord, writtenWord }: EditWordDialogProps) {
    const [open, setOpen] = useState(false)
    const [newTargetWord, setNewTargetWord] = useState(targetWord)
    const [newWrittenWord, setNewWrittenWord] = useState(writtenWord)
    const [loading, setLoading] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const router = useRouter()

    const handleSave = async () => {
        setLoading(true)
        try {
            await updateSpellingAttempt(attemptId, {
                targetWord: newTargetWord !== targetWord ? newTargetWord : undefined,
                writtenWord: newWrittenWord !== writtenWord ? newWrittenWord : undefined,
            })
            toast.success('Eintrag aktualisiert')
            setOpen(false)
            router.refresh()
        } catch (error) {
            console.error(error)
            toast.error('Fehler beim Aktualisieren')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async () => {
        if (!confirm('Möchten Sie diesen Eintrag wirklich löschen?')) return

        setDeleting(true)
        try {
            await deleteSpellingAttempt(attemptId)
            setOpen(false)
            toast.success('Eintrag gelöscht')
            router.refresh()
        } catch (error) {
            console.error(error)
            toast.error('Fehler beim Löschen')
            setDeleting(false)
        }
    }

    const hasChanges = newTargetWord !== targetWord || newWrittenWord !== writtenWord

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Pencil className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Eintrag bearbeiten</DialogTitle>
                    <DialogDescription>
                        Korrigieren Sie Eingabefehler für diesen Wort-Eintrag.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="targetWord">Zielwort (korrektes Wort)</Label>
                        <Input
                            id="targetWord"
                            value={newTargetWord}
                            onChange={(e) => setNewTargetWord(e.target.value)}
                            placeholder="Korrektes Wort"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="writtenWord">Geschriebenes Wort (was das Kind geschrieben hat)</Label>
                        <Input
                            id="writtenWord"
                            value={newWrittenWord}
                            onChange={(e) => setNewWrittenWord(e.target.value)}
                            placeholder="Geschriebenes Wort"
                        />
                    </div>
                </div>
                <DialogFooter className="flex justify-between">
                    <Button
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={deleting || loading}
                        className="mr-auto"
                    >
                        {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <Trash2 className="mr-2 h-4 w-4" />
                        Löschen
                    </Button>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setOpen(false)}>
                            Abbrechen
                        </Button>
                        <Button onClick={handleSave} disabled={loading || !hasChanges}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Speichern
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
