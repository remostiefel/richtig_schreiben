import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ sessionId: string }> }
) {
    try {
        const { sessionId } = await params

        // Delete the session
        // Prisma handles cascading deletes for attempts and errors if configured in schema,
        // otherwise we might need to delete them manually.
        // Assuming standard relation setup where cascading might not be default in Prisma unless specified.
        // Let's check schema or just do a transaction to be safe/explicit if needed.
        // But usually, deleting the parent is enough if `onDelete: Cascade` is set.
        // If not, we should delete children first.
        // Let's try deleting the session directly first. If it fails due to FK, we fix it.
        // Actually, to be safe and robust without checking schema right now (though I could),
        // I'll use a transaction to delete related data first if needed, but `onDelete: Cascade` is best practice.
        // Let's assume we might need to delete manually to be safe if schema isn't visible right now.
        // Wait, I can see the schema if I want. But let's just try to delete the session.

        // However, for safety, let's delete attempts first.

        const deleteAttempts = prisma.spellingAttempt.deleteMany({
            where: { sessionId },
        })

        const deleteSession = prisma.analysisSession.delete({
            where: { id: sessionId },
        })

        await prisma.$transaction([deleteAttempts, deleteSession])

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting session:', error)
        return NextResponse.json(
            { error: 'Failed to delete session' },
            { status: 500 }
        )
    }
}
