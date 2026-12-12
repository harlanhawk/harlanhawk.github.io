# HARLAN HAWK — Official Author Website

English-only official author website with a responsive promotional banner slider, book catalogue, individual book pages, and a secure Supabase-backed admin dashboard.

## Main pages
- `index.html` — homepage, featured videos/promotions, about, selected books, coming next, contact.
- `books.html` — all published books.
- `book.html?id=<book-id>` — individual book details.
- `admin/` — protected content management dashboard.

## Before the admin features can work
1. Create a Supabase project.
2. Add the Project URL and anon/publishable key to `site-config.js`.
3. Run `supabase-setup.sql` in the Supabase SQL Editor.
4. Create the administrator in Supabase Authentication → Users and disable public sign-ups.
5. Follow `SETUP-GUIDE.md` for details.

Never place the Supabase service-role key in this repository. The admin login uses the administrator email and password via Supabase Auth.
