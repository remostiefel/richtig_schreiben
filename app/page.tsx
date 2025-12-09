'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, Users, BarChart3, Sparkles, ArrowRight } from 'lucide-react'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 100,
    },
  },
}

const floatVariants = {
  animate: {
    y: [0, -10, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut' as const,
    },
  },
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-30"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute top-40 right-10 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-30"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -50, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-30"
          animate={{
            scale: [1, 1.1, 1],
            x: [0, 30, 0],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100 }}
        className="border-b glass backdrop-blur-md sticky top-0 z-50"
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              className="flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                <BookOpen className="h-8 w-8 text-indigo-600" />
              </motion.div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Richtig schreiben
              </h1>
            </motion.div>
            <Link href="/students">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="shadow-lg shadow-indigo-500/50">
                  <Users className="mr-2 h-4 w-4" />
                  Schüler verwalten
                </Button>
              </motion.div>
            </Link>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16 relative z-10">
        <motion.div
          className="text-center mb-16"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.h2
            variants={itemVariants}
            className="text-5xl md:text-6xl font-bold text-gray-900 mb-4"
          >
            Rechtschreibfehler verstehen,
            <br />
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-gradient">
              gezielt fördern
            </span>
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-xl text-gray-600 max-w-3xl mx-auto"
          >
            Analysieren Sie Rechtschreibfehler mit der HSP-Methodik
            (AMOWG) und erhalten Sie fundierte Förderempfehlungen.
          </motion.p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {[
            {
              icon: Sparkles,
              title: 'KI-gestützte Analyse',
              description: 'Automatische Fehlererkennung und Kategorisierung mit modernster KI-Technologie',
              color: 'indigo',
            },
            {
              icon: BarChart3,
              title: '5 Fehlerkategorien',
              description: 'A (Alphabetisch), M (Morphematisch), O (Orthografisch), W (Wortübergreifend), G (Großschreibung)',
              color: 'purple',
            },
            {
              icon: BookOpen,
              title: 'Förderempfehlungen',
              description: 'Individuelle, wissenschaftlich fundierte Empfehlungen für jedes Kind',
              color: 'pink',
            },
          ].map((feature, index) => (
            <motion.div key={index} variants={itemVariants}>
              <motion.div
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <Card className="border-2 hover:border-indigo-300 transition-all hover:shadow-2xl hover:shadow-indigo-500/20 glass h-full">
                  <CardHeader>
                    <motion.div
                      className={`h-12 w-12 rounded-lg bg-${feature.color}-100 flex items-center justify-center mb-4`}
                      variants={floatVariants}
                      animate="animate"
                      style={{ animationDelay: `${index * 0.2}s` }}
                    >
                      <feature.icon className={`h-6 w-6 text-${feature.color}-600`} />
                    </motion.div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Section */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="max-w-2xl mx-auto bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 border-0 text-white shadow-2xl shadow-purple-500/50 animate-gradient">
            <CardHeader>
              <CardTitle className="text-3xl text-white">Jetzt starten</CardTitle>
              <CardDescription className="text-indigo-100">
                Erfassen Sie Ihre ersten Schüler und beginnen Sie mit der Analyse
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/students/new">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button size="lg" variant="secondary" className="shadow-lg">
                      <Users className="mr-2 h-5 w-5" />
                      Schüler hinzufügen
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </motion.div>
                </Link>
                <Link href="/analysis/new">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      size="lg"
                      variant="outline"
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20 shadow-lg"
                    >
                      <Sparkles className="mr-2 h-5 w-5" />
                      Analyse starten
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </motion.div>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Info Section */}
        <motion.div
          className="mt-16 max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          <Card className="glass shadow-xl">
            <CardHeader>
              <CardTitle>Über die HSP-Methodik (AMOWG)</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none">
              <p className="text-gray-600">
                Diese App basiert auf der <strong>Hamburger Schreibprobe (HSP)</strong> und
                verwendet ein fünfstufiges, hierarchisches Klassifikationssystem.
              </p>
              <ul className="text-gray-600 space-y-2">
                <li>
                  <strong className="text-red-600">A - Alphabetisch:</strong> Hörfehler (nicht lautgetreue Schreibungen)
                </li>
                <li>
                  <strong className="text-orange-600">M - Morphematisch:</strong> Fehler bei Wortstämmen und Ableitungen
                </li>
                <li>
                  <strong className="text-blue-600">O - Orthografisch:</strong> Merkwörter (Doppelkonsonanten, Dehnungs-h, v/f)
                </li>
                <li>
                  <strong className="text-purple-600">W - Wortübergreifend:</strong> Getrennt-/Zusammenschreibung, Satzzeichen
                </li>
                <li>
                  <strong className="text-green-600">G - Großschreibung:</strong> Fehler bei der Kapitalisierung
                </li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
