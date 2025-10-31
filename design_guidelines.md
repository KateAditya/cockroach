# ProjectMart Design Guidelines

## Design Approach
**Reference-Based Approach** drawing inspiration from successful digital marketplaces:
- **Gumroad** for clean product presentation and checkout flow
- **ThemeForest** for project categorization and filtering
- **Linear** for admin dashboard aesthetics
- **Stripe** for payment trust and polish

**Core Principle:** Create a premium, trustworthy marketplace that showcases software projects as valuable products while maintaining professional simplicity.

---

## Typography System

**Font Families:**
- Primary: Inter (Google Fonts) - for UI, body text, and data
- Display: Space Grotesk (Google Fonts) - for headlines and project titles

**Type Scale:**
- Hero Headline: text-5xl md:text-6xl lg:text-7xl, font-bold
- Section Headers: text-3xl md:text-4xl, font-bold
- Project Titles: text-2xl md:text-3xl, font-semibold
- Card Titles: text-xl, font-semibold
- Body Text: text-base, font-normal
- Small Text/Meta: text-sm, font-medium
- Micro Text: text-xs

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 8, 12, 16, 20** (e.g., p-4, m-8, gap-12)

**Container Strategy:**
- Full-width sections with inner `max-w-7xl mx-auto px-4 md:px-8`
- Content sections: `max-w-6xl`
- Form containers: `max-w-2xl`
- Text content: `max-w-prose`

**Vertical Rhythm:**
- Section padding: `py-16 md:py-24 lg:py-32`
- Component spacing: `space-y-8 md:space-y-12`
- Card internal padding: `p-6 md:p-8`

**Grid Systems:**
- Project Cards: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`
- Category Grid: `grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6`
- Admin Dashboard Stats: `grid grid-cols-1 md:grid-cols-3 gap-6`
- Feature Highlights: `grid grid-cols-1 md:grid-cols-2 gap-12`

---

## Page-Specific Layouts

### Homepage
**Hero Section (60vh to 70vh):**
- Large hero image showcasing a curated project screenshot/mockup
- Centered headline: "Discover Premium Software Projects"
- Subheadline explaining value proposition
- Primary CTA: "Browse Projects" + Secondary CTA: "Sell Your Project"
- Trust indicator: "500+ Projects | 2,000+ Happy Developers"
- Buttons over image use backdrop-blur-md with semi-transparent backgrounds

**Featured Projects Section:**
- 3-column grid of premium/featured projects
- Large project thumbnail images
- Project title, tech stack badges, pricing with strikethrough for discounts
- "View Details" CTA on each card

**Browse by Category Section:**
- 4-column grid of category cards with representative icons
- Each card shows category name and project count
- Hover effect reveals category description

**Why ProjectMart Section:**
- 2-column layout: benefits on left, supporting visual on right
- 3-4 key benefits with icons: Secure Downloads, Verified Projects, Instant Access, Money-back Guarantee

**Popular Tech Stacks:**
- Horizontal scrollable row of tech stack badges
- Click filters homepage to show matching projects

**Call-to-Action Section:**
- Centered content with gradient background treatment
- "Start Selling Today" headline for vendors
- Brief description + "List Your Project" button

### Category Page
- Page header with category name and description
- Breadcrumb navigation
- Sidebar filters (left, 25% width): Price range slider, tech stack checkboxes, sort dropdown
- Main content (right, 75%): 2-3 column project grid
- Sticky filter sidebar on desktop, collapsible drawer on mobile

### Project Detail Page
**Hero Section:**
- Large project preview image (carousel if multiple images)
- 2-column layout below: 
  - Left (60%): Full project description, features list, tech stack, requirements
  - Right (40%): Sticky purchase card with pricing, discount display, "Buy Now" CTA, what's included checklist

**Additional Sections:**
- Screenshots gallery in masonry grid
- Reviews/ratings section (if applicable)
- Related projects: 3-column horizontal scroll

### Checkout Page
- Centered narrow container (max-w-2xl)
- Progress indicator: Cart → Details → Payment → Success
- Form fields: Name, Email, Phone (all required)
- Order summary card (sticky on desktop)
- Razorpay button prominent at bottom
- Trust badges: Secure Payment, Money-back Guarantee

### Admin Dashboard
**Stats Overview:**
- 3-column grid: Total Projects, Total Orders, Total Revenue
- Each stat card shows large number with trend indicator
- Minimal card design with subtle borders

**Quick Actions:**
- Horizontal button row: Add Project, Manage Projects, View Orders, Settings

**Recent Activity Tables:**
- Recent orders table with columns: Order ID, Project, Customer, Amount, Status, Date
- Recent projects table
- Pagination at bottom

### Admin Project Management
- Table view with sortable columns: Thumbnail, Title, Category, Price, Status, Actions
- Inline edit/delete actions
- Bulk action toolbar when items selected
- "+ Add New Project" floating action button

### Admin Add/Edit Project Form
- Single column form with clear sections
- Image upload preview
- Tech stack: dynamic tag input (type and press enter)
- Category: dropdown with "Create New" option
- Custom fields: JSON editor with syntax highlighting
- Price and discount: side-by-side inputs with live preview
- Sticky save bar at bottom

---

## Component Library

### Navigation
**Main Navbar:**
- Fixed top, backdrop blur
- Logo left, nav links center (Home, Categories, Projects, Contact)
- Search bar center-right (expandable on focus)
- Admin login/dashboard button right
- Mobile: hamburger menu with slide-out drawer

### Cards

**Project Card:**
- Aspect ratio 16:9 image container
- Overlay gradient on image for better text readability
- Tech stack badges row (max 3 visible, "+ 2 more" if needed)
- Title and brief description
- Pricing: Original price (line-through if discount) + Final price (prominent)
- Rounded corners (rounded-xl), subtle shadow (shadow-md)
- Hover: lift effect (hover:-translate-y-1), enhanced shadow

**Category Card:**
- Square or 4:3 aspect ratio
- Large icon or representative image
- Category name overlay
- Project count badge
- Rounded corners (rounded-lg)

**Stat Card (Admin):**
- Clean white/surface card
- Icon in corner
- Large number display (text-4xl)
- Label below
- Trend indicator (↑ 12% from last month)

### Forms
**Input Fields:**
- Floating labels or top-aligned labels
- Consistent height (h-12)
- Rounded corners (rounded-lg)
- Focus state: ring effect
- Error state: red border + error message below
- Helper text in small font below input

**Buttons:**
- Primary: Large, rounded-lg, font-semibold
- Secondary: Outlined variant
- Ghost: Transparent with hover background
- Icon buttons: Circular or square, p-2
- Sizes: sm (h-10 px-4), md (h-12 px-6), lg (h-14 px-8)

### Search & Filters
**Global Search Bar:**
- Expandable width on focus (w-64 → w-96)
- Search icon left, clear button right when active
- Dropdown suggestions below with categorized results
- Keyboard navigation support

**Filter Panel:**
- Collapsible sections with accordion pattern
- Range slider for price (dual thumb)
- Checkbox groups for tech stack and categories
- "Apply Filters" and "Clear All" buttons at bottom

### Badges & Tags
**Tech Stack Badges:**
- Small, rounded-full pills
- Consistent height (h-6), px-3
- Distinct but subtle background treatments
- Removable (× icon) in admin forms

**Status Badges:**
- Color-coded for different states (pending, completed, failed)
- Rounded-full, px-2.5 py-0.5
- Small text (text-xs)

### Modals & Overlays
**Razorpay Checkout Modal:**
- Centered overlay with backdrop
- Close button top-right
- Clear heading and instructions
- Embedded Razorpay payment frame
- Footer with security badges

### Data Display
**Tables (Admin):**
- Alternating row backgrounds
- Sticky header on scroll
- Row hover state
- Action column right-aligned with icon buttons
- Responsive: stack on mobile or horizontal scroll

---

## Images

**Hero Image (Homepage):**
- High-quality mockup or screenshot of a software project in use
- Professional, modern aesthetic showing code editor or application UI
- Optimized for web, 1920x1080 or similar landscape

**Project Thumbnails:**
- Consistent 16:9 aspect ratio
- Screenshots or mockups of the actual project
- Professional presentation (browser frames, device mockups)

**Category Illustrations:**
- Icon-based or simple illustrations representing each category
- Consistent style across all categories

**Placement:**
- Hero: Full-width background with overlay
- Project cards: Top of card, fills container
- Category cards: Background or prominent icon
- Project detail: Large featured image + gallery below
- Admin: Thumbnail previews in tables and forms

---

## Interaction Patterns

**Micro-interactions:**
- Smooth transitions for all state changes (transition-all duration-200)
- Hover states on interactive elements (scale, translate, opacity)
- Loading states: Skeleton screens for cards, spinner for buttons
- Success feedback: Toast notifications (top-right), checkmark animations

**Navigation Flow:**
- Breadcrumbs on category and detail pages
- Back button on detail pages
- Smooth scroll to sections with offset for fixed navbar

**Animations (Minimal):**
- Page transitions: Fade in only
- Card entrance: Staggered fade-up when scrolling into view
- Button clicks: Subtle scale down (active:scale-95)
- NO parallax, NO scroll-triggered animations, NO complex animations

---

## Accessibility

- All interactive elements keyboard accessible
- Focus states clearly visible (ring-2 ring-offset-2)
- Proper heading hierarchy (h1 → h2 → h3)
- Alt text for all images
- ARIA labels for icon-only buttons
- Form labels always present
- Color contrast minimum WCAG AA
- Touch targets minimum 44x44px

---

## Responsive Breakpoints

- Mobile: < 768px (base styles)
- Tablet: 768px - 1024px (md:)
- Desktop: > 1024px (lg:)
- Wide: > 1280px (xl:)

**Mobile Adaptations:**
- Stack all multi-column grids to single column
- Hamburger menu navigation
- Filter panel as bottom sheet
- Larger touch targets
- Simplified cards with less information density