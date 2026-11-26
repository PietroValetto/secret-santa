# Secret Santa · Bruxelles 🎄

A tiny Secret Santa site for ten friends. People sign up with their name, email and a wishlist. Once all ten have joined, the draw runs in the database (Luigi and Tommaso can never get each other), and ten ready-made emails land in Pietro's Gmail drafts to send by hand.

**What's in here**

- `index.html`, `style.css`, `app.js`, `config.js`: the website, hosted free on GitHub Pages.
- `supabase-setup.sql`: the database (already set up in the `secret-santa` Supabase project). The website can only see names and sign people up. It can't read emails, wishlists or matches.
- `tools/email.ts`: the design of the match email.

If `supabaseUrl` in `config.js` is empty, the site runs in **demo mode**, where data is saved only in your browser.

---

## Put it online (GitHub Pages, ~5 minutes)

1. On GitHub, create a new **public** repo, e.g. `secret-santa`.
2. Click **Add file → Upload files** and drag in everything in this folder except `.claude`. Commit.
3. Go to **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, branch **main**, folder **/ (root)** → Save.
4. After a minute the site is live at `https://YOUR-USERNAME.github.io/secret-santa/`. Send that link to the group.

The key in `config.js` is Supabase's *publishable* key. It's meant to be public and can only call the two sign-up functions.

## When all ten lamps are lit

Ask Claude: *"Everyone's joined the Secret Santa. Run the draw and make the Gmail drafts."* Claude will:

1. run `select ss_run_draw();` in Supabase (it refuses unless all ten have joined, and only ever runs once),
2. read the matches with `select ss_mail_list();`,
3. create one Gmail draft per person, using the design in `tools/email.ts`.

Then open Gmail → **Drafts** and send each one. You'll see the matches as you send, unless you send each draft from the list without opening it.

Without Claude, you can do steps 1 and 2 yourself in Supabase → **SQL Editor** and write the emails by hand.

## Fixing mistakes (Supabase → SQL Editor)

Someone picked the wrong name or mistyped their email, **before** the draw:

```sql
update participants set email = null, wishlist = '', joined_at = null where name = 'Gaia';
```

Start completely over (deletes the draw):

```sql
delete from assignments;
update participants set email = null, wishlist = '', joined_at = null;
```

See who has joined and with which email (no matches shown):

```sql
select name, email, joined_at from participants order by pos;
```

## Changing the details

Edit `config.js` (budget, date, place) and upload it again. The date and place also go into the emails.
