@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    scroll-behavior: smooth;
  }
  body {
    direction: rtl;
  }
  h1, h2, h3, h4, h5 {
    @apply font-display text-primary-900;
  }
  ::selection {
    @apply bg-gold-200 text-primary-900;
  }
  ::-webkit-scrollbar {
    width: 9px;
    height: 9px;
  }
  ::-webkit-scrollbar-thumb {
    @apply bg-primary-200 rounded-full;
  }
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  :focus-visible {
    outline: 3px solid theme("colors.gold.400");
    outline-offset: 2px;
    border-radius: 6px;
  }
}

@layer components {
  .container-app {
    @apply max-w-7xl mx-auto px-5 sm:px-8;
  }

  .btn {
    @apply inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm px-5 py-3 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none;
  }
  .btn-primary {
    @apply btn bg-primary-600 text-white shadow-soft hover:bg-primary-700 active:translate-y-px;
  }
  .btn-gold {
    @apply btn bg-gold-500 text-primary-900 shadow-gold hover:bg-gold-400 active:translate-y-px;
  }
  .btn-outline {
    @apply btn border-2 border-primary-600 text-primary-700 hover:bg-primary-50;
  }
  .btn-ghost {
    @apply btn text-primary-700 hover:bg-primary-50;
  }
  .btn-danger {
    @apply btn border-2 border-red-200 text-red-600 hover:bg-red-50;
  }

  .card {
    @apply bg-white border border-primary-100 rounded-xl2 shadow-card;
  }

  .field-label {
    @apply block text-sm font-bold text-primary-800 mb-1.5;
  }
  .field-input {
    @apply w-full rounded-xl border-2 border-primary-100 bg-white px-4 py-3 text-[15px] text-primary-900 placeholder:text-primary-300 transition-colors focus:border-primary-500 focus:outline-none;
  }
  .field-hint {
    @apply text-xs text-primary-500/70 mt-1;
  }

  .badge {
    @apply inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold;
  }
  .badge-primary {
    @apply badge bg-primary-50 text-primary-700;
  }
  .badge-gold {
    @apply badge bg-gold-50 text-gold-700;
  }

  .nav-link {
    @apply flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold text-primary-700/70 transition-colors hover:bg-primary-50 hover:text-primary-700;
  }
  .nav-link.active {
    @apply bg-primary-600 text-white hover:bg-primary-600 hover:text-white;
  }
}
