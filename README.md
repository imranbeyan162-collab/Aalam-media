# Aalam Media — Official Website & Newsroom CMS

Official news, Islamic education, and multimedia platform built for **Aalam Media** (Adama, Oromia, Ethiopia) by **Imako Solution**.

> **Slogan**: *"Addunyaa Islaamummaan Miidhagde."*  
> **CEO & Founder**: Misbah Sheikh Husein  
> **Location**: Adama, Oromia, Ethiopia  
> **Target Domain**: aalammedia.com  
> **Phones**: 0915636302 / 0712025283  
> **Email**: misbahsheikhhusein@gmail.com  

---

## Admin logins

The newsroom at `/admin` has two logins: the CEO (everything) and the Islamic editor (only `/admin/education`). The server checks the role on every admin request. With no logins set up, nobody can log in.

**First setup**
1. Run `node scripts/create-admin-logins.mjs` and choose two usernames and two new passwords. They are saved in `.env.local`, which Git ignores; passwords are stored only as hashes.
2. Add the five `ADMIN_...` lines from `.env.local` to the hosting environment variables (on Vercel: Project Settings, Environment Variables).
3. Connect a database: in Vercel, open the project's Storage tab and create a Neon Postgres database for this project. Vercel adds `DATABASE_URL`. Stories, lessons and photos are saved there; the tables are created and filled with the built-in stories and lessons the first time the site starts. Without a database the site shows only that built-in content and the newsroom cannot save.
4. Redeploy.

**Changing a login.** Each person logs in and opens *Seensa Koo (My Login)* to change their own username or password. The CEO can also change the Islamic editor's login there. A changed login is logged out everywhere else.

With a database connected, the two logins from step 1 are copied into it the first time the site starts. After that the database decides, and editing the `ADMIN_` username and password settings has no effect. Without a database, logins come from those settings and can only be changed by repeating steps 1, 2 and 4.

**Forgotten password.** Run `node scripts/reset-admin-login.mjs`. It prints one SQL command; paste it into the database's SQL editor (Vercel: Storage, the database, Open in Neon, SQL Editor) and run it.

---

## Key Implemented Features

1. **Trilingual & Full RTL Engine**:
   - Afaan Oromoo (Primary / Default)
   - English (Secondary)
   - Arabic (Secondary with full bidirectional RTL layout support)
   - Site-wide manual language switcher: `Oromoo | English | العربية`
2. **14 Ordered Homepage Sections**:
   - Hero Slider (Founder Misbah Sheikh Husein on load &rarr; 4-second cycling of 4 studio slides)
   - Breaking News Ticker (below header, toggled ON/OFF in Admin)
   - Lead News Block with featured story & latest news feed
   - Curated Featured News
   - Dedicated Category Sections (National, Muslim World, World)
   - Barnoota Islaamaa (Qur'aan, Hadiisa, Fiqh, Aqeedah, Tafsir sub-blocks)
   - Seenaa Ulamaa'otaa (Stars of Islam scholar directory)
   - Aalam Podcast Studio Showcase with Listen/Watch buttons
   - Video Library (direct upload + YouTube/TikTok embeds)
   - Photo Gallery (photos only, categorized by album/event with lightbox)
   - Trending / Most Read ranking
   - Newsletter signup box
   - "Become a Member" / "Maatii Aalam Media Ta'i" CTA banner
   - "Support Aalam Media" CTA banner
3. **Interactive Article Detail Page**:
   - Complete metadata, author bylines, timestamps (published & last updated)
   - Social share bar (Facebook, WhatsApp, Telegram, X, Copy Link)
   - **Correction System**: Visible *"Report an Error / Sirreeffama Gabaasaa"* modal directly submitting to admin
   - **Engagement System**: Reader Reactions (👍 Like, ❤️ Love, 💡 Insightful, 👏 Respect) + Comments thread
4. **Dedicated Media Hubs**:
   - `/podcast`: Episode player with guest/host notes and archive
   - `/video`: Latest Videos, Islamic Videos, Interviews, Short Videos
   - `/audio`: Distinct Audio Library (News audio, Islamic lectures, recitation) with player
   - `/gallery`: Album-based photo gallery with responsive lightbox
   - `/hegere`: Travel chronicles of founder Misbah Sheikh Husein
   - `/ulamaa`: Stars of Islam biographies & contributions
   - `/education`: Comprehensive Islamic educational modules
5. **Community, Member & Support System**:
   - `/member`: Registration form with admin-editable membership tiers (Regular, Volunteer, Contributor, Supporting, Professional)
   - `/support`: Explaining funding needs, strictly displaying the verified *"Payment details coming soon"* placeholder banner with no invented bank details
6. **Newsroom Admin Panel (`/admin`)**:
   - Two server-checked roles: CEO (full access) and Islamic editor (education lessons only)
   - Editorial workflow: Reporter &rarr; Draft &rarr; Editor Review &rarr; Correction &rarr; Publish
   - Breaking News Ticker toggle & headline manager
   - Member management with search, status toggles, and CSV export
   - Advertisement manager (Homepage, Article, Category, Mobile, Desktop) with "Sponsored" distinction
   - Error Reports & Editorial Corrections inbox
   - Newsletter subscribers & CSV export
   - Direct server media upload manager
7. **Persistent Imako Solution Promotion Block** (Section 26):
   - Distinct slim dark footer credit styled site-wide on every page.
