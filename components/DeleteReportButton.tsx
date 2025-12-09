'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Trash2, Loader2 } from 'lucide-react'

interface DeleteReportButtonProps {
    sessionId: string
    studentId?: string // Optional: if provided, redirects to student page after delete
    variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
    size?: 'default' | 'sm' | 'lg' | 'icon'
    className?: string
    iconOnly?: boolean
}

export default function DeleteReportButton({
    sessionId,
    studentId,
    variant = 'destructive',
    size = 'default',
    className,
    iconOnly = false
}: DeleteReportButtonProps) {
    const router = useRouter()
    const [isDeleting, setIsDeleting] = useState(false)

    const handleDelete = async () => {
        if (!confirm('Möchten Sie diesen Bericht wirklich unwiderruflich löschen?')) {
            return
        }

        setIsDeleting(true)
        try {
            const response = await fetch(`/api/analysis/${sessionId}`, {
                method: 'DELETE',
            })

            if (!response.ok) {
                throw new Error('Failed to delete')
            }

            if (studentId) {
                // Redirect to student page if on report page
                router.push(`/students/${studentId}`)
                router.refresh()
            } else {
                // Just refresh if on list page
                router.refresh()
            }
        } catch (error) {
            console.error('Error deleting report:', error)
            alert('Fehler beim Löschen des Berichts')
            setIsDeleting(false)
        }
    }

    return (
        <Button
            variant={variant}
            size={size}
            onClick={handleDelete}
            disabled={isDeleting}
            className={className}
        >
            {isDeleting ? (
                <Loader2 className={`h-4 w-4 animate-spin ${iconOnly ? '' : 'mr-2'}`} />
            ) : (
                <Trash2 className={`h-4 w-4 ${iconOnly ? '' : 'mr-2'}`} />
            )}
            {!iconOnly && (isDeleting ? 'Lösche...' : 'Löschen')}
        </Button>
    )
}
