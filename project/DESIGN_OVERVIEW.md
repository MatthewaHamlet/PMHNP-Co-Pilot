# PMHNP Study Lab - Design Overview

## Design System

### Color Palette (Warm & Inviting)
- **Primary**: `#6B8E7F` - Warm sage green (calming, natural)
- **Secondary**: `#F5E6D3` - Warm cream/tan (approachable)
- **Accent**: `#E8865F` - Warm coral (friendly, draws attention)
- **Success**: `#A8D5BA` - Soft mint
- **Warning**: `#D4A574` - Warm amber
- **Error**: `#D17B6E` - Soft rust
- **Background**: `#F8F6F1` - Warm off-white
- **Surface**: `#FFFFFF` - Clean white cards

### Typography
- Clean modern sans-serif (system fonts)
- Bold headings (700 weight)
- Medium body text (600 weight for emphasis, 400 regular)
- Hierarchy: 32px titles → 28px page headers → 18-20px section headers → 16px body → 14px secondary → 12px tertiary

### Spacing & Layout
- 8px base unit system (4, 8, 12, 16, 24, 32)
- Generous white space for calm feeling
- Cards with subtle shadows for depth
- Rounded corners (12-16px) for approachability

---

## Screen-by-Screen Breakdown

### 1. **Login Screen** (`/login`)
**Purpose**: User authentication entry point

**Visual Design**:
- Large app title "PMHNP Study Lab" in primary green
- Welcoming "Welcome back" subtitle
- Two input fields (email, password)
- Primary action button (sage green)
- Link to signup at bottom

**Interactions**:
- Form validation with inline error messages
- Loading state on button click
- Navigates to home tabs on success
- Link to signup screen

---

### 2. **Signup Screen** (`/signup`)
**Purpose**: New user registration

**Visual Design**:
- Similar layout to login for consistency
- "Create your account" subtitle
- Three input fields (email, password, confirm password)
- Primary action button
- Link to login at bottom

**Interactions**:
- Password matching validation
- Form validation with clear error feedback
- Loading state
- Navigates to home tabs on success

---

### 3. **Home Screen** (`/(tabs)/index`)
**Purpose**: Dashboard showing study progress and quick actions

**Visual Design**:
- Greeting with user name
- Large "Start Study Session" button in coral accent
- 4-tile stats grid showing:
  - Questions this week (with checkmark icon)
  - Overall accuracy (with trending icon)
  - Study streak (with flame icon)
  - Total questions answered (with calendar icon)
- Exam readiness cards with:
  - Exam name
  - Score out of 100
  - Progress bar (color-coded by score)
  - Question count

**Interactions**:
- Tap "Start Study Session" → goes to Study screen
- Stats tiles are read-only (visual indicators)
- Exam cards could tap to filter questions by exam

---

### 4. **Study Screen** (`/(tabs)/study`)
**Purpose**: Quiz mode selection

**Visual Design**:
- "Study Mode" header
- "Choose how you want to learn" subtitle
- 4 mode cards arranged vertically:
  1. **Quick Quiz** (coral icon) - 10 questions, ~5 min
  2. **Timed Exam** (green icon) - 60 questions, 60 min
  3. **Flashcards** (mint icon) - Flexible
  4. **Topic Focus** (amber icon) - Deep dive, Flexible
- Each card shows:
  - Colored icon
  - Mode title
  - Description
  - Duration estimate

**Interactions**:
- Tap any mode card → navigates to quiz configuration or starts session
- Cards have subtle press animation

---

### 5. **Review Screen** (`/(tabs)/review`)
**Purpose**: View past quiz sessions and results

**Visual Design**:
- "Review Sessions" header
- "Track your progress over time" subtitle
- List of session cards showing:
  - Mode name (Quick Quiz, Timed Exam, etc.)
  - Timestamp (e.g., "2 hours ago")
  - Score badge (checkmark for 70%+, X for below)
  - Score fraction (e.g., "8/10")
  - Percentage (color-coded: green 70%+, rust below)
  - Progress bar (filled to match percentage)

**Interactions**:
- Tap session card → navigates to detailed review of that session
- Visual feedback shows if session was successful

---

### 6. **AI Tutor Screen** (`/(tabs)/ai`)
**Purpose**: Chat with AI study assistant

**Visual Design**:
- Header with bot icon and "AI Study Assistant" title
- Chat interface with message bubbles:
  - AI messages: left-aligned, white background, green bot icon
  - User messages: right-aligned, sage green background, white text
- Input field at bottom with:
  - Multiline text input
  - Send button (coral background)

**Interactions**:
- Type message and tap send
- AI responds (currently mock, ready for backend)
- Messages scroll in conversation view
- Welcoming initial AI message

---

### 7. **Profile Screen** (`/(tabs)/profile`)
**Purpose**: User account info and settings

**Visual Design**:
- Large avatar circle (initials or icon)
- User name and email
- Stats row (3 tiles): Questions answered, Accuracy, Streak
- Study profile section with cards:
  - Study stage (e.g., "Mid-program")
  - Target exam (e.g., "Boards - June 2024")
  - Focus areas (e.g., "Psychopharmacology, Child/Adolescent")
- Action buttons at bottom:
  - Settings (gear icon)
  - Log Out (red text with logout icon)

**Interactions**:
- Settings button → would navigate to settings screen
- Log Out → clears session and returns to login
- Stats are read-only summary

---

## Navigation Structure

```
Root Stack
├── Login (initial route)
├── Signup
└── Tabs (authenticated users)
    ├── Home (index)
    ├── Study
    ├── Review
    ├── AI Tutor
    └── Profile
```

**Tab Bar Design**:
- Bottom navigation with 5 tabs
- Icons from Lucide (Home, BookOpen, RotateCcw, MessageSquare, User)
- Active tab in sage green, inactive in gray
- Labels below icons

---

## Component Library

### Reusable Components
1. **Button** (`/components/Button.tsx`)
   - Variants: primary (green), secondary (coral), outline
   - Sizes: sm, md, lg
   - Disabled state with opacity

2. **Card** (`/components/Card.tsx`)
   - White background with subtle shadow
   - Rounded corners
   - Consistent padding

3. **TextInput** (`/components/TextInput.tsx`)
   - Label above input
   - Placeholder text
   - Error state with red border and message
   - Secure entry for passwords

---

## Design Principles Applied

### Calm & Supportive
- Soft, warm colors (sage green, cream, coral)
- No harsh reds or aggressive colors
- Generous spacing between elements
- Rounded corners throughout
- Subtle shadows (no harsh drop shadows)

### Modern & Clean
- Sans-serif typography
- Clear visual hierarchy
- Consistent spacing (8px grid)
- Minimalist card-based layout
- Icons for quick recognition

### Attention & Focus
- Coral accent for primary actions
- Progress bars and badges for feedback
- Color-coded success/error states
- Icons highlight important metrics
- Bold typography for key information

---

## Next Steps (Ready for Backend Integration)

All screens are fully designed and functional with mock data. Ready to:
1. Connect authentication to Supabase
2. Wire up quiz session flow
3. Connect stats to real user data
4. Integrate OpenAI for AI tutor
5. Load real questions from database
6. Save quiz results and track progress
