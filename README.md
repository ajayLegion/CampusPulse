# CampusPulse 🎓

**Smart Campus Grievance & Feedback Management Portal**

A modern, AI-powered feedback collection and analytics platform designed for educational institutions to centralize student feedback, course evaluations, and anonymous complaint handling.

---

## 📋 Features

- **📝 Academic Feedback**: Semester-wise course evaluations (2A, 4A, 6A)
- **🎯 Event Feedback**: Custom event surveys with QR code support
- **🔐 Anonymous Complaints**: Secure 6-category grievance submission system
- **📊 Admin Dashboard**: Real-time analytics with AI-powered sentiment analysis
- **💾 Data Export**: PDF and Excel report generation
- **🎨 Dark Mode**: Theme toggle with persistent user preferences
- **📱 Responsive Design**: Fully mobile-friendly interface
- **⚡ Real-time Updates**: Firebase Firestore integration

---

## 🛠️ Tech Stack

### Frontend
- **React** 19.2.6 - UI framework
- **TypeScript** 6.0.2 - Type safety
- **Vite** 8.0.12 - Lightning-fast build tool
- **Tailwind CSS** 4.3.0 - Utility-first styling
- **Framer Motion** 12.40.0 - Smooth animations

### Backend & Services
- **Firebase** 12.14.0 - Authentication & Firestore database
- **Recharts** 3.8.1 - Data visualization & analytics
- **jsPDF** 4.2.1 - PDF generation
- **XLSX** 0.18.5 - Excel export
- **QR Code React** 4.2.0 - QR code generation

### Development
- **ESLint** - Code linting with React hooks & TypeScript support
- **TypeScript ESLint** - Enhanced type-aware linting

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn installed

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd CampusPulse

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
# Type check and build
npm run build

# Preview production build
npm run preview
```

### Linting

```bash
# Run ESLint
npm run lint
```

---

## 📂 Project Structure

```
src/
├── pages/                    # Main page components
│   ├── LandingPage.tsx       # Hero landing & admin login
│   ├── StudentDashboard.tsx  # Navigation hub (5 feedback channels)
│   ├── AcademicFeedback.tsx  # Course evaluations
│   ├── EventFeedback.tsx     # Custom event surveys
│   ├── AnonymousComplaint.tsx # Grievance submission
│   └── AdminDashboard.tsx    # Analytics & management
├── components/
│   ├── Navbar.tsx            # Navigation bar
│   └── Rating.tsx            # 5-star rating widget
├── contexts/
│   ├── ThemeContext.tsx      # Dark/light mode
│   └── ToastContext.tsx      # Toast notifications
├── services/
│   ├── auth.ts               # Firebase auth wrapper
│   ├── database.ts           # Firestore operations
│   └── aiService.ts          # Sentiment analysis
└── assets/                   # Images & static files
```

---

## 🔐 Authentication

### Demo Credentials
```
Email: admin@campuspulse.edu
Password: admin123
```

Authentication is handled via Firebase with a local mock fallback for development. Current user session is persisted in localStorage.

---

## 📊 Key Workflows

### Student Portal
1. **Landing Page** → Hero with CTAs
2. **Student Dashboard** → Select feedback type
3. **Submit Feedback** → Choose semester/event or submit anonymous complaint
4. **Confirmation** → Success toast & confetti animation

### Admin Portal
1. **Login** → Email/password authentication
2. **Dashboard** → View overview metrics
3. **Tabs**:
   - **Overview** - Key statistics & charts
   - **Complaints** - Filter & manage grievances
   - **Events** - Create/manage surveys with QR codes
   - **Feedback** - Academic feedback with AI summaries
   - **Settings** - System configuration
4. **Export** → Generate PDF/Excel reports

---

## 🤖 AI Features

- **Sentiment Analysis**: Classifies feedback as positive, negative, neutral, or mixed
- **Keyword Extraction**: Identifies trending topics from student comments
- **Strengths & Weaknesses**: Auto-generated summaries for each subject/faculty
- **Recommendations**: Actionable insights based on feedback patterns

---

## 🎨 Customization

### Theme Colors
Edit custom theme variables in [src/index.css](src/index.css):
```css
@theme {
  --color-primary: #2563EB;
  --color-secondary: #0EA5E9;
  --color-accent: #14B8A6;
}
```

### Adding New Pages
1. Create `.tsx` file in `src/pages/`
2. Add route in `src/App.tsx`
3. Update navigation in `src/components/Navbar.tsx`

---

## 🚀 Deployment

### Vercel / Netlify
1. Connect repository to Vercel/Netlify
2. Configure build command: `npm run build`
3. Set output directory: `dist`
4. Deploy!

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase init hosting
npm run build
firebase deploy
```

---

## 📝 Environment Setup

Create a `.env` file for Firebase configuration:

```env
VITE_FIREBASE_API_KEY=<your-api-key>
VITE_FIREBASE_AUTH_DOMAIN=<your-auth-domain>
VITE_FIREBASE_PROJECT_ID=<your-project-id>
VITE_FIREBASE_STORAGE_BUCKET=<your-storage-bucket>
VITE_FIREBASE_MESSAGING_SENDER_ID=<your-sender-id>
VITE_FIREBASE_APP_ID=<your-app-id>
```

---

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m "Add your feature"`
3. Push to branch: `git push origin feature/your-feature`
4. Submit a pull request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 💬 Support

For issues, bug reports, or feature requests, please create an issue in the repository.

---

**Built with ❤️ for educational excellence**
