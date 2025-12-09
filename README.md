# Richtig schreiben - Rechtschreibanalyse App

Eine moderne Web-Anwendung zur Analyse von Rechtschreibfehlern basierend auf der **Manus-LRS-Analyzer-Methodik**, die die Stärken der Hamburger Schreibprobe (HSP) und des Salzburger Lese- und Rechtschreibtests (SLRT-II) vereint.

## Features

- 🎯 **KI-gestützte Fehleranalyse** mit OpenAI GPT-4o
- 📊 **4 Fehlerkategorien**: K1 (Phonologisch), K2 (Morphologisch), K3 (Orthographisch), K4 (Wortübergreifend)
- 👥 **Schülerverwaltung** mit Verlauf aller Analysen
- 📈 **Visuelle Berichte** mit Diagrammen und Statistiken
- 💡 **Individuelle Förderempfehlungen** basierend auf Fehlermustern
- 🗄️ **PostgreSQL-Datenbank** (Neon.tech) für persistente Datenspeicherung

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **UI**: Tailwind CSS, Shadcn/UI, Lucide Icons
- **Database**: PostgreSQL (Neon.tech) mit Prisma ORM
- **AI**: OpenAI API (GPT-4o)
- **Charts**: Recharts

## Setup

### 1. Voraussetzungen

- Node.js 18+ (empfohlen: Node.js 20+)
- npm oder yarn
- Neon.tech Account (kostenlos)
- OpenAI API Key

### 2. Installation

```bash
# Dependencies installieren
npm install

# Prisma Client generieren
npx prisma generate
```

### 3. Umgebungsvariablen

Erstellen Sie eine `.env.local` Datei im Root-Verzeichnis:

```env
# Neon.tech PostgreSQL Connection String
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"

# OpenAI API Key
OPENAI_API_KEY="sk-..."
```

**Neon.tech Setup:**
1. Gehen Sie zu [neon.tech](https://neon.tech)
2. Erstellen Sie ein neues Projekt
3. Kopieren Sie die Connection String
4. Fügen Sie sie in `.env.local` ein

**OpenAI API Key:**
1. Gehen Sie zu [platform.openai.com](https://platform.openai.com)
2. Erstellen Sie einen API Key
3. Fügen Sie ihn in `.env.local` ein

### 4. Datenbank initialisieren

```bash
# Datenbank-Schema erstellen
npx prisma db push

# Optional: Prisma Studio öffnen (Datenbank-GUI)
npx prisma studio
```

### 5. Entwicklungsserver starten

```bash
npm run dev
```

Die App ist nun unter [http://localhost:3000](http://localhost:3000) erreichbar.

## Verwendung

### 1. Schüler hinzufügen
- Navigieren Sie zu "Schüler verwalten"
- Klicken Sie auf "Neuer Schüler"
- Geben Sie Vorname, Nachname und optional Klasse ein

### 2. Analyse durchführen
- Klicken Sie auf "Analyse starten"
- Wählen Sie einen Schüler aus
- Geben Sie die Wortpaare ein:
  - **Richtiges Wort**: z.B. "Koffer"
  - **Geschriebenes Wort**: z.B. "Kober"
- Klicken Sie auf "Analyse starten"

### 3. Bericht ansehen
- Nach der Analyse werden Sie automatisch zum Bericht weitergeleitet
- Der Bericht zeigt:
  - Fehlerstatistiken
  - Fehlerverteilung nach Kategorien (Diagramm)
  - Förderempfehlung
  - Detaillierte Fehleranalyse

## Manus-LRS-Analyzer Kategorien

| Kategorie | Beschreibung | Beispiel |
|-----------|--------------|----------|
| **K1** | Kern-Phonologisches Defizit (N-Fehler) | "Kober" statt "Koffer" (b ist nicht plausibel für /f/) |
| **K2** | Morphologisches Regeldefizit | "Hunt" statt "Hund" (Auslautverhärtung) |
| **K3** | Orthographisches Regeldefizit | "Kofer" statt "Koffer" (Doppelkonsonant fehlt) |
| **K4** | Wortübergreifendes Defizit | "der hund" statt "Der Hund" (Großschreibung) |

## Projektstruktur

```
app/
├── app/
│   ├── page.tsx                 # Home Page
│   ├── students/
│   │   ├── page.tsx            # Schülerliste
│   │   ├── new/page.tsx        # Neuer Schüler
│   │   └── [id]/
│   │       ├── page.tsx        # Schülerdetails
│   │       └── report/[sessionId]/page.tsx  # Analyse-Bericht
│   ├── analysis/
│   │   └── new/page.tsx        # Neue Analyse
│   └── api/
│       ├── students/route.ts   # Student API
│       └── analysis/route.ts   # Analysis API
├── components/ui/              # UI-Komponenten
├── lib/
│   ├── prisma.ts              # Prisma Client
│   ├── analysis-engine.ts     # AI Analysis Engine
│   └── utils.ts               # Utilities
└── prisma/
    └── schema.prisma          # Datenbankschema
```

## Lizenz

MIT

## Support

Bei Fragen oder Problemen erstellen Sie bitte ein Issue im Repository.
