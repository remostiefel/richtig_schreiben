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
import { createWordList } from '@/actions/wordLists'
import { Save, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface SaveWordListDialogProps {
    studentId: string
    words: string[]
    defaultName?: string
}

export default function SaveWordListDialog({ studentId, words, defaultName }: SaveWordListDialogProps) {
    const [open, setOpen] = useState(false)
    const [name, setName] = useState(defaultName || '')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleSave = async () => {
        if (!name.trim()) return

        setLoading(true)
        try {
            const entries = words.map(word => ({ word, errorCount: 1 }))
            await createWordList(studentId, name, entries)
            toast.success('Wörterliste gespeichert')
            setOpen(false)
            router.refresh()
        } catch (error) {
            console.error(error)
            toast.error('Fehler beim Speichern der Liste')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Save className="mr-2 h-4 w-4" />
                    Als Liste speichern
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Wörterliste speichern</DialogTitle>
                    <DialogDescription>
                        Erstelle eine neue Wörterliste aus den {words.length} fehlerhaften Wörtern dieser Analyse.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">
                            Name
                        </Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="col-span-3"
                            placeholder="z.B. Übungsliste 1"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Abbrechen
                    </Button>
                    <Button onClick={handleSave} disabled={loading || !name.trim()}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Speichern
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
