'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, ArrowLeft, User, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'

interface Student {
    id: string
    firstName: string
    lastName: string
    grade: string | null
    notes: string | null
    _count: {
        sessions: number
    }
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.08,
        },
    },
}

const itemVariants = {
    hidden: { y: 20, opacity: 0, scale: 0.95 },
    visible: {
        y: 0,
        opacity: 1,
        scale: 1,
        transition: {
            type: 'spring' as const,
            stiffness: 100,
        },
    },
}

export default function StudentsPage() {
    const [students, setStudents] = useState<Student[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch('/api/students')
            .then((res) => {
                if (!res.ok) {
                    throw new Error('Failed to fetch students')
                }
                return res.json()
            })
            .then((data) => {
                if (Array.isArray(data)) {
                    setStudents(data)
                } else {
                    console.error('Expected array but got:', data)
                    setStudents([])
                }
                setLoading(false)
            })
            .catch((error) => {
                console.error('Error fetching students:', error)
                setStudents([])
                setLoading(false)
            })
    }, [])

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div
                    className="absolute top-20 right-10 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-20"
                    animate={{
                        scale: [1, 1.2, 1],
                        x: [0, -30, 0],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
            </div>

            <div className="container mx-auto px-4 py-8 relative z-10">
                {/* Header */}
                <motion.div
                    className="flex items-center justify-between mb-8"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div>
                        <Link href="/">
                            <motion.div whileHover={{ x: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
                                <Button variant="ghost" className="mb-4">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Zurück
                                </Button>
                            </motion.div>
                        </Link>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            Schüler
                        </h1>
                        <p className="text-gray-600 mt-2">Verwalten Sie Ihre Schüler und deren Analysen</p>
                    </div>
                    <Link href="/students/new">
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button size="lg" className="shadow-lg shadow-indigo-500/50">
                                <Plus className="mr-2 h-5 w-5" />
                                Neuer Schüler
                            </Button>
                        </motion.div>
                    </Link>
                </motion.div>

                {/* Students Grid */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full"
                        />
                    </div>
                ) : students.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring' }}
                    >
                        <Card className="max-w-2xl mx-auto text-center py-12 glass shadow-xl">
                            <CardHeader>
                                <motion.div
                                    className="h-16 w-16 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-4"
                                    animate={{ scale: [1, 1.1, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                >
                                    <User className="h-8 w-8 text-indigo-600" />
                                </motion.div>
                                <CardTitle>Noch keine Schüler erfasst</CardTitle>
                                <CardDescription>
                                    Fügen Sie Ihren ersten Schüler hinzu, um mit der Rechtschreibanalyse zu beginnen.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Link href="/students/new">
                                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                        <Button size="lg">
                                            <Plus className="mr-2 h-5 w-5" />
                                            Ersten Schüler hinzufügen
                                        </Button>
                                    </motion.div>
                                </Link>
                            </CardContent>
                        </Card>
                    </motion.div>
                ) : (
                    <motion.div
                        className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {students.map((student) => (
                            <motion.div key={student.id} variants={itemVariants} className="relative group">
                                <Link href={`/students/${student.id}`}>
                                    <motion.div
                                        whileHover={{ y: -8, scale: 1.02 }}
                                        transition={{ type: 'spring', stiffness: 300 }}
                                    >
                                        <Card className="hover:shadow-2xl hover:shadow-indigo-500/20 transition-all hover:border-indigo-300 cursor-pointer h-full glass">
                                            <CardHeader>
                                                <div className="flex items-start justify-between">
                                                    <motion.div
                                                        className="h-12 w-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg"
                                                        whileHover={{ rotate: 360 }}
                                                        transition={{ duration: 0.5 }}
                                                    >
                                                        {student.firstName[0]}{student.lastName[0]}
                                                    </motion.div>
                                                    {student._count.sessions > 0 && (
                                                        <motion.span
                                                            className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full"
                                                            initial={{ scale: 0 }}
                                                            animate={{ scale: 1 }}
                                                            transition={{ delay: 0.2 }}
                                                        >
                                                            {student._count.sessions} {student._count.sessions === 1 ? 'Analyse' : 'Analysen'}
                                                        </motion.span>
                                                    )}
                                                </div>
                                                <CardTitle className="mt-4">
                                                    {student.firstName} {student.lastName}
                                                </CardTitle>
                                                {student.grade && (
                                                    <CardDescription>Klasse {student.grade}</CardDescription>
                                                )}
                                            </CardHeader>
                                            {student.notes && (
                                                <CardContent>
                                                    <p className="text-sm text-gray-600 line-clamp-2">{student.notes}</p>
                                                </CardContent>
                                            )}
                                        </Card>
                                    </motion.div>
                                </Link>
                                <motion.button
                                    className="absolute top-4 right-4 p-2 bg-red-100 text-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-red-200"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={async (e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        if (confirm('Möchten Sie diesen Schüler wirklich löschen? Alle zugehörigen Daten werden unwiderruflich gelöscht.')) {
                                            try {
                                                const res = await fetch(`/api/students/${student.id}`, { method: 'DELETE' })
                                                if (res.ok) {
                                                    setStudents(students.filter(s => s.id !== student.id))
                                                } else {
                                                    alert('Fehler beim Löschen des Schülers')
                                                }
                                            } catch (err) {
                                                console.error(err)
                                                alert('Fehler beim Löschen des Schülers')
                                            }
                                        }
                                    }}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </motion.button>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>
        </div>
    )
}
