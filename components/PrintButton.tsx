'use client'

import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'

export default function PrintButton() {
    return (
        <Button onClick={() => window.print()} className="gap-2">
            <Download className="h-4 w-4" />
            Bericht drucken
        </Button>
    )
}
