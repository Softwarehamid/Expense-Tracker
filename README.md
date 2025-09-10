# 💰 Expense Tracker

A modern, full-featured expense tracking application built with React, TypeScript, and Supabase.

## ✨ Features

- **User Authentication** - Secure login/logout with Supabase Auth
- **Transaction Management** - Add, view, and organize your expenses
- **Dashboard Overview** - Monthly spending summaries and recent transactions
- **Responsive Design** - Works perfectly on mobile and desktop
- **Real-time Data** - Instant updates across all devices
- **Type Safety** - Built with TypeScript for reliability

## 🚀 Quick Start

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Set up Supabase:**
   - Create a free account at [supabase.com](https://supabase.com)
   - Create a new project
   - Copy your project URL and anon key
   - Update `.env.local` with your credentials

3. **Create database tables:**
   - Go to your Supabase dashboard → SQL Editor
   - Run the migration script from `supabase/migrations/create_expense_tracker_schema.sql`

4. **Start the development server:**
```bash
npm run dev
```

## 🏗️ Architecture

### Frontend Structure
```
src/
├── components/          # Reusable UI components
├── hooks/              # Custom React hooks
├── lib/                # Utilities and configurations
├── routes/             # Page components
└── main.tsx            # App entry point
```

### Database Schema
- **transactions** - User expense/income records
- **categories** - Transaction categorization (future feature)
- Row Level Security (RLS) enabled for data protection

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS
- **Backend:** Supabase (Database + Auth)
- **Routing:** React Router v6
- **Icons:** Lucide React
- **Charts:** Recharts (ready for analytics features)
- **Date Handling:** date-fns

## 🔐 Security

- Row Level Security (RLS) ensures users only see their own data
- Client-side authentication with Supabase Auth
- Protected routes redirect unauthenticated users
- Input validation and sanitization

## 🎨 Design System

- **Colors:** Neutral palette with high contrast
- **Typography:** Clean, readable fonts with proper hierarchy  
- **Spacing:** Consistent 8px grid system
- **Components:** Reusable, accessible UI components
- **Responsive:** Mobile-first design approach

## 📈 Future Enhancements

- [ ] Categories and filtering
- [ ] Budget tracking and alerts  
- [ ] Data visualization with charts
- [ ] CSV export functionality
- [ ] Dark mode support
- [ ] Receipt photo uploads
- [ ] Recurring transaction templates

## 🚢 Deployment

The app is ready for deployment to:
- **Vercel** - Zero-config deployment
- **Netlify** - Simple drag-and-drop
- **Bolt Hosting** - Integrated hosting solution

Don't forget to add your environment variables to your hosting platform!

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.