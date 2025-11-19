#!/bin/bash
# TinyLink - Quick Vercel Database Setup Script

echo "🚀 TinyLink - Vercel Deployment Helper"
echo "======================================"
echo ""
echo "Your app is deployed at:"
echo "https://tiny-link-nhbyp6w6k-vamsivarma483-9628s-projects.vercel.app"
echo ""
echo "Choose a database option:"
echo ""
echo "1) Vercel Postgres (Auto-setup) - RECOMMENDED"
echo "2) Prisma Data Platform"
echo "3) Neon"
echo "4) Railway"
echo "5) Manual - I have a DATABASE_URL"
echo ""
read -p "Choose (1-5): " choice

case $choice in
  1)
    echo ""
    echo "📚 Vercel Postgres Setup:"
    echo "1. Go to: https://vercel.com/dashboard/integrations/postgres"
    echo "2. Click 'Connect Postgres'"
    echo "3. Select tiny-link project"
    echo "4. Create database"
    echo "5. DATABASE_URL will be auto-added! ✨"
    echo ""
    echo "Then run:"
    echo "npx vercel --prod"
    ;;
  2)
    echo ""
    echo "📚 Prisma Data Platform Setup:"
    echo "1. Go to: https://console.prisma.io"
    echo "2. Sign in with GitHub"
    echo "3. Create workspace"
    echo "4. Create PostgreSQL database"
    echo "5. Copy DATABASE_URL"
    echo ""
    read -p "Enter your DATABASE_URL: " db_url
    npx vercel env add DATABASE_URL
    ;;
  3)
    echo ""
    echo "📚 Neon Setup:"
    echo "1. Go to: https://neon.tech"
    echo "2. Sign up with GitHub"
    echo "3. Create project"
    echo "4. Copy connection string"
    echo ""
    read -p "Enter your DATABASE_URL: " db_url
    npx vercel env add DATABASE_URL
    ;;
  4)
    echo ""
    echo "📚 Railway Setup:"
    echo "1. Go to: https://railway.app"
    echo "2. Create new project"
    echo "3. Add PostgreSQL"
    echo "4. Copy connection string"
    echo ""
    read -p "Enter your DATABASE_URL: " db_url
    npx vercel env add DATABASE_URL
    ;;
  5)
    echo ""
    read -p "Enter your DATABASE_URL: " db_url
    npx vercel env add DATABASE_URL "$db_url"
    ;;
  *)
    echo "Invalid option"
    exit 1
    ;;
esac

echo ""
echo "📝 After setting DATABASE_URL, run:"
echo "npx vercel --prod"
echo ""
echo "✅ Done! Your TinyLink is ready!"
