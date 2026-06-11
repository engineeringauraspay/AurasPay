---
title: "Dashboard & Analytics"
meta_title: "Dashboard & Analytics - AURAS Pay"
description: "The AURAS Pay dashboard gives you a real-time view of every payment, every transaction, every wallet, and every integration — without complexity."
image: ""
draft: false

hero:
  kicker: "Your Merchant Command Center"
  title: "Everything You Need to Run Your Payments, in One Place"
  description: "The AURAS Pay dashboard gives you a real-time view of every payment, every transaction, every wallet, and every integration — without complexity. From the moment you log in, you see exactly what's happening with your business."
  buttons:
    - label: "Open Your Dashboard"
      link: "/register"
      primary: true
    - label: "See All Features"
      link: "#features"
      primary: false

stats_overview:
  enable: true
  kicker: "At-a-Glance Metrics"
  title: "Your Numbers, Always Up Front"
  description: "The dashboard opens on four live stat cards that tell you the state of your payments instantly — no digging, no reports to run."
  items:
    - title: "Total Payments"
      description: "Every payment link you've ever created"
    - title: "Completed"
      description: "Payments confirmed on-chain and settled to your wallet"
    - title: "Pending"
      description: "Payments awaiting customer action"
    - title: "Total Received"
      description: "Cumulative amount received across all completed payments"

detail_left_1:
  enable: true
  kicker: "Payment Management"
  title: "Your Full Payment History, Searchable and Filterable"
  description: "The Payments page gives you a complete log of every payment link you've created. Search by label or message to find any transaction instantly. Filter by status — All, Pending, Completed, Expired, or Failed — to cut through the noise. On desktop you get a full table view. On mobile, every payment becomes a clean card. Paginated, fast, and always in sync with the blockchain."
  tags:
    - title: "Search"
      content: "Find any payment instantly by label or description text."
    - title: "Status Filter"
      content: "Narrow your view to Pending, Completed, Expired, or Failed with one click."
    - title: "Pagination"
      content: "Browse your full payment history page by page — 10 payments per page."
    - title: "Instant Actions"
      content: "Copy the payment URL or open full details directly from the table row."

detail_right_1:
  enable: true
  kicker: "Payment Details"
  title: "Every Transaction, Fully Documented"
  description: "Click any payment and you get the complete record — label, message, amount, currency, network, creation timestamp, completion timestamp, recipient wallet address, and the blockchain transaction hash. The QR code is displayed live so you can reshare it at any time. One button downloads the full PDF invoice. Every detail you need for accounting, support, or verification is on one screen."
  tags:
    - title: "Transaction Hash"
      content: "Direct link to the on-chain record — verifiable by anyone, any time."
    - title: "Live QR Code"
      content: "Regenerated on demand so you can reshare pending payments instantly."
    - title: "Download Invoice"
      content: "One-click PDF with your full business branding and all payment details."
    - title: "Payment URL"
      content: "Copy the shareable link directly from the details page."

features:
  enable: true
  kicker: "Full Feature Breakdown"
  title: "What's Inside the Dashboard"
  description: "The dashboard is more than metrics. It's a full merchant operations hub."
  items:
    - icon: "📊"
      title: "Overview"
      content: "See total payments, completed, pending, and total received at a glance. Recent payments listed below the stats."
    - icon: "💳"
      title: "Payments"
      content: "Browse, search, filter, and manage every payment you've created. Desktop table and mobile card views included."
    - icon: "➕"
      title: "Create Payment"
      content: "Set amount, currency, network, label, and message. Your QR code and payment link are live in seconds."
    - icon: "📄"
      title: "Payment Details"
      content: "Full record of any payment including tx hash, timestamps, QR code, and one-click invoice download."
    - icon: "⚙️"
      title: "Account Settings"
      content: "Update your name, business name, legal trade name, registered address, tax number, mobile, and location."
    - icon: "👛"
      title: "Wallet Settings"
      content: "Manage receiving addresses for Solana, Ethereum, Bitcoin, BNB Smart Chain, and TRON. Changes require email verification."
    - icon: "🔑"
      title: "API & Webhooks"
      content: "Generate and manage your API key and webhook secret. Test API endpoints directly from the dashboard."
    - icon: "🖥️"
      title: "POS Mode"
      content: "Launch the Point of Sale interface or download the Android POS app for in-person checkout."

detail_left_2:
  enable: true
  kicker: "Settings & Security"
  title: "Full Control Over Your Account and Wallets"
  description: "The Settings page is split into three focused tabs. The Account tab stores your full business identity — name, company, legal trade name, registered address, tax number, and mobile — which feeds directly into every invoice you generate. The Wallet tab manages your receiving addresses across all five supported networks. For security, any wallet address change requires email verification with a 6-digit code. No wallet can be silently swapped."
  tags:
    - title: "Multi-Chain Wallets"
      content: "Set separate receiving addresses for Solana, Ethereum, Bitcoin, BNB, and TRON."
    - title: "Email-Verified Changes"
      content: "Wallet address updates require a 6-digit code sent to your registered email."
    - title: "Business Identity"
      content: "Everything you fill in here appears automatically on your branded invoices."
    - title: "Tax & Legal Fields"
      content: "Store your tax number and legal trade name for invoice compliance."

detail_right_2:
  enable: true
  kicker: "API & Developer Tools"
  title: "Build On Top of Your Dashboard"
  description: "The API tab gives developers everything needed to integrate AURAS Pay into any system. Generate a secure API key with one click, show or hide it, and regenerate it at any time. Your webhook secret lets you verify payment confirmations sent to your server. A built-in API tester lets you run live calls against the AURAS Pay API from inside the dashboard — no Postman required."
  tags:
    - title: "API Key Management"
      content: "Generate, reveal, and rotate your API key directly from the dashboard."
    - title: "Webhook Secret"
      content: "Create a signing secret to verify that payment webhooks come from AURAS Pay."
    - title: "In-Dashboard API Tester"
      content: "Test endpoints live without leaving the browser."
    - title: "Full API Docs"
      content: "Comprehensive reference documentation available inside your account."

quick_actions:
  enable: true
  title: "Built for Speed"
  description: "The dashboard is designed so the most common tasks take as few clicks as possible."
  items:
    - action: "Create a new payment link"
      speed: "2 clicks from anywhere"
    - action: "View all payments"
      speed: "1 click from the sidebar"
    - action: "Copy a payment URL"
      speed: "1 click from the payments table"
    - action: "Download a payment invoice"
      speed: "1 click from payment details"
    - action: "Switch to a different wallet"
      speed: "Settings → Wallet tab"
    - action: "Regenerate API key"
      speed: "Settings → API tab → 1 click"

faq:
  enable: true
  kicker: "Common Questions"
  title: "Dashboard Questions, Answered"
  questions:
    - question: "Where do I see my payment statistics?"
      answer: "The main dashboard page shows four stat cards the moment you log in — total payments created, completed count, pending count, and total amount received. They update automatically."
    - question: "Can I search for a specific payment?"
      answer: "Yes. The Payments page has a live search bar that filters by payment label or message. You can also filter by status to narrow results further."
    - question: "How do I see if a payment was actually received on-chain?"
      answer: "Open any payment's detail page. If it's completed, the blockchain transaction hash is displayed. Click it to verify directly on the block explorer for that network."
    - question: "How do I change my receiving wallet address?"
      answer: "Go to Settings → Wallet tab. Update the address for any network and save. AURAS Pay will send a 6-digit verification code to your email to confirm the change before it takes effect."
    - question: "Can I regenerate my API key if it gets compromised?"
      answer: "Yes. Settings → API tab → click regenerate. The old key is immediately invalidated and a new one is issued. Your webhook secret can be rotated the same way."
    - question: "What's the difference between the dashboard and the payments page?"
      answer: "The dashboard is your overview — recent payments, live stats, quick actions. The payments page is your full history — every payment ever created, with search, filtering, and pagination."
    - question: "Is there a mobile view?"
      answer: "Yes. The entire dashboard is responsive. On mobile, the payments table switches to card layout for easy scrolling and tapping."

cta:
  enable: true
  title: "Log In and See Exactly What Your Business Is Doing"
  description: "Real-time stats. Complete payment history. Full wallet control. API access. Invoice downloads. Everything runs from one clean dashboard that you can open from any device, anywhere."
  buttons:
    - label: "Access Dashboard"
      link: "/register"
      primary: true
---
