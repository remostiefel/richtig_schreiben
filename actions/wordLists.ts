'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createWordList(studentId: string, name: string, entries: { word: string; errorCount?: number }[]) {
    const list = await prisma.wordList.create({
        data: {
            studentId,
            name,
            entries: {
                create: entries.map(entry => ({
                    word: entry.word,
                    errorCount: entry.errorCount || 0,
                })),
            },
        },
    })

    revalidatePath(`/students/${studentId}`)
    return list
}

export async function updateWordList(listId: string, data: { name?: string; entries?: { word: string; errorCount?: number }[] }) {
    // If entries are provided, we replace them (simple approach for now)
    // Or we could handle add/remove. For this MVP, let's assume we might just add words or rename.
    // Actually, for the edit view, we might want granular control.
    // Let's implement specific actions for adding/removing words if needed, or a bulk update.

    // Bulk update approach:
    if (data.entries) {
        // Delete all existing and recreate
        await prisma.wordListEntry.deleteMany({
            where: { listId },
        })

        await prisma.wordList.update({
            where: { id: listId },
            data: {
                name: data.name,
                entries: {
                    create: data.entries.map(entry => ({
                        word: entry.word,
                        errorCount: entry.errorCount || 0,
                    })),
                },
            },
        })
    } else if (data.name) {
        await prisma.wordList.update({
            where: { id: listId },
            data: { name: data.name },
        })
    }

    const list = await prisma.wordList.findUnique({ where: { id: listId } })
    if (list) {
        revalidatePath(`/students/${list.studentId}/lists/${listId}`)
        revalidatePath(`/students/${list.studentId}/lists`)
    }
    return list
}

export async function deleteWordList(listId: string, studentId: string) {
    await prisma.wordList.delete({
        where: { id: listId },
    })

    revalidatePath(`/students/${studentId}/lists`)
    revalidatePath(`/students/${studentId}`)
}

export async function addWordToList(listId: string, word: string) {
    await prisma.wordListEntry.create({
        data: {
            listId,
            word,
        },
    })

    const list = await prisma.wordList.findUnique({ where: { id: listId } })
    if (list) {
        revalidatePath(`/students/${list.studentId}/lists/${listId}`)
    }
}

export async function removeWordFromList(entryId: string, listId: string) {
    await prisma.wordListEntry.delete({
        where: { id: entryId },
    })

    const list = await prisma.wordList.findUnique({ where: { id: listId } })
    if (list) {
        revalidatePath(`/students/${list.studentId}/lists/${listId}`)
    }
}

// ============================================
// SpellingAttempt Actions (für "Alle Wörter" Ansicht)
// ============================================

import { analyzeSpelling } from '@/lib/analysis-engine'

export async function updateSpellingAttempt(
    attemptId: string,
    data: { targetWord?: string; writtenWord?: string }
) {
    const attempt = await prisma.spellingAttempt.findUnique({
        where: { id: attemptId },
        include: { session: true, word: true },
    })

    if (!attempt) {
        throw new Error('Attempt not found')
    }

    let finalWrittenWord = attempt.writtenWord
    let finalTargetWord = attempt.word.word
    let needsReanalysis = false

    // Update written word if provided
    if (data.writtenWord !== undefined && data.writtenWord !== attempt.writtenWord) {
        finalWrittenWord = data.writtenWord
        needsReanalysis = true
    }

    // Update target word if provided
    if (data.targetWord !== undefined && data.targetWord !== attempt.word.word) {
        finalTargetWord = data.targetWord
        needsReanalysis = true
    }

    if (needsReanalysis) {
        // 1. Ensure correct SpellingWord exists
        let wordId = attempt.wordId
        if (finalTargetWord !== attempt.word.word) {
            let newWord = await prisma.spellingWord.findUnique({
                where: { word: finalTargetWord },
            })

            if (!newWord) {
                newWord = await prisma.spellingWord.create({
                    data: { word: finalTargetWord },
                })
            }
            wordId = newWord.id
        }

        // 2. Perform Re-analysis
        const analysis = await analyzeSpelling(finalTargetWord, finalWrittenWord)
        const isCorrect = analysis.errors.length === 0

        // 3. Update Attempt (writtenWord, wordId, isCorrect)
        await prisma.spellingAttempt.update({
            where: { id: attemptId },
            data: {
                writtenWord: finalWrittenWord,
                wordId: wordId,
                isCorrect: isCorrect,
            },
        })

        // 4. Replace Errors
        // First delete existing errors
        await prisma.error.deleteMany({
            where: { attemptId },
        })

        // Then create new ones if any
        if (!isCorrect && analysis.errors.length > 0) {
            await prisma.error.createMany({
                data: analysis.errors.map((e) => ({
                    attemptId,
                    category: e.category,
                    description: e.description,
                    correction: e.correction,
                })),
            })
        }
    }

    revalidatePath(`/students/${attempt.session.studentId}/words`)
    revalidatePath(`/students/${attempt.session.studentId}/report/${attempt.sessionId}`)
    revalidatePath(`/students/${attempt.session.studentId}`)
}

export async function deleteSpellingAttempt(attemptId: string) {
    const attempt = await prisma.spellingAttempt.findUnique({
        where: { id: attemptId },
        include: { session: true },
    })

    if (!attempt) {
        throw new Error('Attempt not found')
    }

    await prisma.spellingAttempt.delete({
        where: { id: attemptId },
    })

    revalidatePath(`/students/${attempt.session.studentId}/words`)
    revalidatePath(`/students/${attempt.session.studentId}/report/${attempt.sessionId}`)
    revalidatePath(`/students/${attempt.session.studentId}`)
}

