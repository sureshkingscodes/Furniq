# 🛠️ Furniq E-Commerce Website - Step-by-Step Setup Guide

Welcome to **Furniq**, your premium white and red themed furniture e-commerce platform. Follow these step-by-step instructions to configure your **Supabase backend**, **Razorpay payment gateway**, environment variables, and run your website locally or deploy it to production.

---

## 📋 Table of Contents
1. [Prerequisites](#-prerequisites)
2. [Step 1: Supabase Backend & Database Setup](#-step-1-supabase-backend--database-setup)
3. [Step 2: Razorpay Payment Gateway Setup](#-step-2-razorpay-payment-gateway-setup)
4. [Step 3: Environment Variables Configuration](#-step-3-environment-variables-configuration)
5. [Step 4: Running the Website Locally](#-step-4-running-the-website-locally)
6. [Step 5: Git & GitHub Synchronization](#-step-5-git--github-synchronization)
7. [Step 6: Deploying to Vercel / Netlify](#-step-6-deploying-to-vercel--netlify)

---

## ⚡ Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v18.0.0 or higher) - [Download Node.js](https://nodejs.org/)
- **Git** - [Download Git](https://git-scm.com/)

---

## 🗄️ Step 1: Supabase Backend & Database Setup

1. **Create a Free Supabase Account & Project**:
   - Go to [https://supabase.com](https://supabase.com) and log in or sign up.
   - Click **New Project**, choose a project name (e.g., `furniq-backend`), set a strong database password, and select a region close to your target users.

2. **Execute Database SQL Schema**:
   - In your Supabase Dashboard, navigate to the **SQL Editor** tab on the left sidebar.
   - Click **New Query**.
   - Open the file `supabase_schema.sql` located in your project root folder (`d:\MY Work\Furniq\supabase_schema.sql`).
   - Copy the entire SQL script and paste it into the Supabase SQL Editor.
   - Click **RUN** (or `Ctrl + Enter`).
   - *This will automatically create tables for `categories`, `products`, `profiles`, `orders`, `order_items`, set up Row Level Security (RLS) policies, and populate the initial furniture products!*

3. **Get API Credentials**:
   - In Supabase, go to **Project Settings** (gear icon) ➡️ **API**.
   - Find and copy:
     - **Project URL** (e.g., `https://xyzcompany.supabase.co`)
     - **anon / public key** (starts with `eyJ...`)

---

## 💳 Step 2: Razorpay Payment Gateway Setup

1. **Create a Razorpay Account**:
   - Visit [https://razorpay.com](https://razorpay.com) and sign up for an account.

2. **Generate API Test Keys**:
   - Log into your [Razorpay Dashboard](https://dashboard.razorpay.com/).
   - Ensure the toggle at the top is set to **Test Mode** (or Live Mode if ready for real payments).
   - Go to **Account & Settings** ➡️ **API Keys** under *Website and app settings*.
   - Click **Generate Test Key**.
   - Copy the **Key ID** (it starts with `rzp_test_...`).

---

## 🔑 Step 3: Environment Variables Configuration

1. In the root directory of your project (`d:\MY Work\Furniq`), locate `.env.example`.
2. Create a new file named `.env` by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` in your text editor and fill in your Supabase and Razorpay credentials:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Razorpay Configuration
VITE_RAZORPAY_KEY_ID=rzp_test_YourKeyIDHere
```

> 💡 **Note**: The application has built-in demo/fallback state. Even before you paste your API keys, the cart, product filters, quick view, and test checkout will run smoothly!

---

## 🚀 Step 4: Running the Website Locally

1. Open your terminal in `d:\MY Work\Furniq`.
2. Install project dependencies:
   ```bash
   npm install
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to:
   [http://localhost:3000](http://localhost:3000)

---

## 📦 Step 5: Git & GitHub Synchronization

Your codebase is linked to your GitHub repository: [https://github.com/sureshkingscodes/Furniq](https://github.com/sureshkingscodes/Furniq).

To push future changes or updates from your terminal, execute:

```bash
git add .
git commit -m "Update Furniq website code"
git push origin main
```

---

## 🌐 Step 6: Deploying to Vercel / Netlify

### Deploying to Vercel (Recommended):
1. Go to [https://vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New** ➡️ **Project**.
3. Import your `sureshkingscodes/Furniq` repository.
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RAZORPAY_KEY_ID`
5. Click **Deploy**. Your e-commerce store will be live online in under 60 seconds!

---

## 👑 Admin Portal & Product / Category Management

Furniq includes a built-in **Store Admin Dashboard**:
1. Click the **Admin Portal** button in the header navigation (or select Admin Mode in the Sign In modal).
2. Enter the **Admin Login Credentials**:
   - **Admin User ID / Email**: `admin@furniq.com`
   - **Admin Password**: `admin123`
   *(You can also customize these credentials in your `.env` file via `VITE_ADMIN_EMAIL` and `VITE_ADMIN_PASSWORD`)*.
3. Use the Admin Dashboard to:
   - **Add New Products**: Specify title, price, original price, image URL, category, material, dimensions, and stock status.
   - **Manage Existing Products**: Delete or review products in real-time.
   - **Create New Categories**: Add new custom categories (e.g. *Gaming Desk*, *Luxury Console*) which instantly update the store filters!

---

## 🎨 Furniq Product Catalog & Categories

Your site features 4 primary table categories using your local assets in `images/`:
- **Client Table**: Executive Lounge, Aura Glass, Nordic Craft.
- **Conference Table**: Grand Summit 12-Seater, Vanguard Modular, Apex Oval.
- **Dining Table**: Artisan Solid Teak 6-Seater, Carrara Marble Top, Rustic Loft Oak Extension.
- **Office Table**: ErgoPro Electric Height Adjustable, Stature CEO Executive Workstation, Studio Minimalist Desk.

Enjoy your new **Furniq** E-Commerce Store! 🛋️✨
