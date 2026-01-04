# JobTrackr - Personal Job Application Tracker

A modern, dark-themed web application for tracking your job applications, interviews, and career progress.

![JobTrackr](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![Prisma](https://img.shields.io/badge/Prisma-5.8-purple)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-cyan)

## ✨ Features

- 📊 **Dashboard** - Overview of your job search with stats and charts
- ➕ **Add Applications** - Easy form with auto-save draft feature
- 📋 **Application List** - Table and card views with filters and search
- 📈 **Analytics** - Detailed insights with conversion funnel, trends, and distributions
- ⏰ **Reminders** - Set follow-up reminders for your applications
- 🏆 **Achievements** - Gamified tracking with unlockable achievements
- ⚙️ **Settings** - Customize daily goals and export your data

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Notifications**: Sonner

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd jobtrackr
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your database URL:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/jobtrackr?schema=public"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

### Using Docker for PostgreSQL

If you don't have PostgreSQL installed, you can use Docker:

```bash
docker run --name jobtrackr-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=jobtrackr \
  -p 5432:5432 \
  -d postgres:15
```

Then use this connection string:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/jobtrackr?schema=public"
```

## 📁 Project Structure

```
jobtrackr/
├── prisma/
│   └── schema.prisma       # Database schema
├── src/
│   ├── app/
│   │   ├── layout.tsx      # Root layout
│   │   ├── page.tsx        # Dashboard
│   │   ├── add/            # Add application page
│   │   ├── applications/   # Applications list
│   │   ├── analytics/      # Analytics page
│   │   ├── reminders/      # Reminders page
│   │   ├── achievements/   # Achievements page
│   │   ├── settings/       # Settings page
│   │   └── api/            # API routes
│   ├── components/
│   │   ├── ui/             # UI components
│   │   └── layout/         # Layout components
│   ├── lib/
│   │   ├── prisma.ts       # Prisma client
│   │   └── utils.ts        # Utility functions
│   ├── styles/
│   │   └── globals.css     # Global styles
│   └── types/
│       └── index.ts        # TypeScript types
└── public/
```

## 📝 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to database |
| `npm run db:studio` | Open Prisma Studio |

## 🎨 Design System

### Colors
- **Primary**: Cyan (`hsl(187, 100%, 50%)`)
- **Accent**: Purple (`hsl(262, 83%, 58%)`)
- **Background**: Dark blue (`hsl(222, 47%, 5%)`)
- **Card**: Slightly lighter (`hsl(222, 47%, 8%)`)

### Fonts
- **Heading**: Space Grotesk
- **Body**: Inter
- **Mono**: JetBrains Mono

## 🔧 Configuration

### Application Statuses
- Saved, Applied, Reviewed, Assessment
- Interview HR, Interview User, Interview Final
- Offering, Accepted, Rejected, Withdrawn, Ghosted

### Job Types
- WFO (Work From Office)
- WFH (Work From Home)
- Hybrid
- Remote

## 📊 Achievements

| Achievement | Description |
|-------------|-------------|
| First Step | Submit your first application |
| Getting Started | Submit 10 applications |
| Job Hunter | Submit 50 applications |
| Persistent | Submit 100 applications |
| Called Back | Get your first interview |
| Wanted | Receive your first offer |
| Mission Complete | Get accepted! |
| Consistency | Apply every day for 7 days |
| Diversified | Apply on 5+ different platforms |
| Quality Over Quantity | Achieve >20% success rate |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is for personal use.

---

Built with ❤️ using Next.js and Tailwind CSS