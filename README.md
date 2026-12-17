# Online-Taleem-ul-Quran-wal-Hadith-Academy

Website and classroom portal for Taleem Ul Quraan wl Hadees Academy.

The application uses the Next.js App Router, React and Node.js 22. Next builds the home page and 251 named routes ahead of time. The portal API runs in the Node.js runtime. The old `.html` addresses redirect permanently to clean paths. The original URL comparison is in `page-coverage.csv`.

## Start locally

Install Node.js 22.16 or a newer 22.x release and run these commands from the project folder.

```sh
npm ci
npm run dev
```

Open [the development site](http://localhost:3000). For an optimized preview run these commands after closing the development server.

```sh
npm run build
npm run verify
npm start
```

The development server and production build generate responsive WebP files from the original photos in `public/assets`. Restart development or rebuild after replacing an original. The generated files in `public/assets/photos` and `lib/photos.generated.json` stay out of Git. Deployments generate their own copies.

Windows users can also run `Start-Academy.cmd` to start the existing production build on [the local preview](http://127.0.0.1:3000). Rebuild after changing content. The verification script checks the 247 reference paths, the public directory, unique study exercises, generated page titles, headings, links, fragments, structured data, sitemap entries and the Arabic text of the 30 Juz and the read-along.

## Academy administration

Run `npm run admin:setup` on your local computer. Open the private file `.data/admin-setup.txt`, copy the code into [/admin](http://127.0.0.1:3000/admin) and set your own email and password. The first successful setup creates a single owner. The code cannot sign in or create another owner after that. Keep it out of version control. No default logins are provided.

Without a configured PostgreSQL connection, local records use `.data/academy.sqlite`. The old demonstration database is separate and never imported. Back up this database before moving to another computer. The preview and deployed website have separate storage unless explicitly connected to the same database. Website changes stored in the database are not part of the source archive.

- Add teachers and students under Teaching. Assign a teacher to each student before scheduling. Enter times using the device’s local time. Upcoming meetings appear in the linked accounts. Homework is shared with assigned teachers and students.
- Use Enquiries for messages submitted through the website. External Messenger and WhatsApp conversations are not imported. A fee entry records an accounting status only. No payment or email is sent automatically.
- Use Pricing to publish the real monthly amounts for one or more currencies and trial terms. Use the Fees list for individual learner records. The public website retains the initial sample pricing until rates are published. The office never loads those sample values.
- The Courses and Website pages editors support search titles, descriptions, applicable introductions and a public text section. Restore original removes overrides. They cannot alter the Quran text, page structure or URLs.
- Use Settings for the owner name, sign-in email and password. Changing a password expires older sessions. Sign out before leaving a shared computer. Keep access credentials and downloaded records private.

## Deploy to Vercel

1. Import this folder as the project root using the Next.js preset. Keep the default output directory. Vercel installs the locked packages with `npm ci` and runs `npm run build`.
2. Attach a PostgreSQL database using a pooled `DATABASE_URL` or `POSTGRES_URL`. Add a random, private `ADMIN_SETUP_KEY` with at least 32 characters on the server. Open `/admin` over HTTPS to create the first owner. Remove the setup key after initialisation. Without a database the Vercel office and portals cannot accept records.
3. For a public launch, confirm the fees, schedule, trial, teaching material, photographs, policies, Facebook contact and WhatsApp digits. Set `demo` to `false`. Set `SITE_URL` to the final HTTPS origin. The fallback is the configured academy domain, then the Vercel production hostname. Keep Vercel system environment variables enabled.
4. Use separate database credentials for preview and production. To provision accounts from the command line, use a private local `.env.local` for the intended database. You can also add accounts through the office. Never commit connection strings.
5. Redeploy after changing content or build variables. Check `/robots.txt`, `/sitemap.xml`, `/contact`, the student and teacher portals and the canonical domain. Demo and Vercel preview builds are marked noindex. In production, short activities and private pages stay out of the sitemap.

```sh
npm run account -- init
npm run account -- teacher teacher@example.org "Teacher Name"
npm run account -- student student@example.org "Learner Name" teacher@example.org
```

The account tool prints each new password once. Share it privately. Sessions expire after four hours. Account help is handled by the academy. No automatic email recovery, payment processing, donations or external message sending is included. Learners can submit an enquiry directly to the office or send it in Messenger or a configured WhatsApp chat.

## Editing the site

- `app/` contains the App Router entry points, metadata routes, API and global styles.
- `components/` contains the React navigation, homepage hero, audio player, footer and lesson controls.
- `academy.json` holds the academy profile, courses, demo flag and fees. Keep course order aligned with the catalogue.
- `lib/catalog.mjs` and `source/` turn the existing editorial templates, activities and study guides into static page sections. Only trusted local content belongs here.
- `lib/database.mjs` and `app/api/[action]/route.js` handle accounts, sessions and homework. Keep `.data`, `.env.local` and private student information outside public assets.
- Each short activity in `source/notes.json` has a topic, title, introduction, reflection question, exercise heading and example. Six longer articles use `source/guides.json` for their sections. The blog can list saved notes from this browser. The public directory covers all pages except itself and the private dashboard.
- `source/programmes.mjs` provides the regional timetable selector, printable study sheet and programme guides. The timetable uses the selected city and date to suggest a lesson time. It does not reserve a class. Feedback and fee review drafts follow the same manual messaging flow as trial requests.
- `public/assets` holds the local fonts and media. See [design notes](design-notes.md) for credits.

## Attribution

The Uthmani Quran and metadata are from [Tanzil](https://tanzil.net/). Preserve the verbatim text, attribution and [licence](https://tanzil.net/docs/text_license). The reader uses Amiri Quran. Font licences are included in the assets. The original international demo rates used [QuranHost pricing](https://quranhost.com/pricing) as a reference. PKR values are independent samples.
