import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const CreateStudentSchema = z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    grade: z.string().optional(),
    notes: z.string().optional(),
})

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const data = CreateStudentSchema.parse(body)

        const student = await prisma.student.create({
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                grade: data.grade || null,
                notes: data.notes || null,
            },
        })

        return NextResponse.json(student)
    } catch (error) {
        console.error('Error creating student:', error)
        return NextResponse.json(
            { error: 'Failed to create student' },
            { status: 500 }
        )
    }
}

export async function GET() {
    try {
        const students = await prisma.student.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { sessions: true },
                },
            },
        })

        return NextResponse.json(students)
    } catch (error) {
        console.error('Error fetching students:', error)
        return NextResponse.json(
            { error: 'Failed to fetch students' },
            { status: 500 }
        )
    }
}
