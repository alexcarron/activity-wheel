# Activity Wheel: Product Overview

This is the deeper companion to the [README](../README.md). The README tells you how to run the app and gives the short version of how it behaves. This doc walks through every feature in more detail, for anyone who wants to understand exactly what the app does before touching the code.

## What it's for

You've got a list of things you could do and no idea which one you're in the mood for. You spin the wheel until it lands on something you want to do, you go do it, and afterward you say how much you enjoyed it. Over time the wheel gets better at suggesting what you'll enjoy, without you ever typing in a number.

Wanting to do something and enjoying it are separate on purpose. See [`enjoyment-rating-plan.md`](./enjoyment-rating-plan.md) for the reasoning and evidence.

## Spinning and selection

Pressing **Spin the wheel** (or `Space`) picks the activity immediately using a cumulative weighted random selection over this session's remaining activities, then plays a deceleration animation that lands the canvas on that precomputed slice. The animation is purely visual: nothing about the outcome depends on how the wheel looks while it spins.

Slices are rendered with the highest probability first starting at the top, sized by the estimated weight each activity has.

Once it lands, you answer one question: do you want to do this right now?

- **Go with this** (`Enter`): You'll do it. The rating buttons appear in its place under "How was the activity?" so you can rate it, and once you do the wheel is ready to spin again. "Rate it later", next to Reset wheel, puts it in your How was it? list instead.
- **Spin again** (`Space`): Not this one. Spins from whatever activities are left this session.
- **Reset wheel**: Makes every excluded activity available again.

Neither Go with this nor Spin again changes an activity's chance of coming up later. Only ratings do, so a bad mood can never bury something you'd enjoy.

Whatever you spin is excluded from the rest of the session no matter which button you press, so the next spin always shows you something new.

## Rating

A rating means how much you enjoyed really doing an activity, from best to worst:

- **Love It!** (`L`): Rates it 2 preference points.
- **Like It** (`Y`): Rates it 1 preference point.
- **Meh** (`M`): Rates it 0 preference points.
- **Dislike It** (`N`): Rates it -1 preference point.
- **Hate It!** (`H`): Rates it -2 preference points.

These are ratings, not increments. Each one pulls the preference score toward that rating, so pressing Like It on an activity you've loved many times actually lowers it a little.

You can rate in four places:

- **How was it? list**: Appears near the wheel when you've gone with something. Activities wait there until you rate them or remove them with the `×`, with no timers, so a meal and a month-long game both work. It never blocks anything, an activity in it can still come up on the wheel, and going with it again doesn't add a duplicate. Rating an activity anywhere or pressing `×` clears it from the list. Its buttons change to a label in the past tense like "Loved It!", or "Removed", next to an undo button. The label's color drains from right to left as a countdown, then it fades out, and the panel slides away once the list is empty. The countdown pauses while your mouse is over the item.
- **Landing panel**: The rating buttons and their keys only work after you click Go with this, so a habit press can't rate something you haven't done yet.
- **Activity list**: Every row has the same rating buttons. Rating there also shows a short message like "Liked Balatro".
- **Quick activity search**: The fastest way to rate something you did without spinning for it.

After a rating from any of these places, the activity's row highlights that rating and shows an undo button. Undoing puts everything back the way it was before the rating, including the activity's spot in the How was it? list if the rating cleared it from there. Undo only goes back one rating, so the highlight and the button both disappear afterward. They also disappear when you reload the page, and they're hidden along with the rating buttons on compact rows on small screens. On a shared wheel, everyone who has the page open when a rating comes in sees the highlight and can undo it. A second rating on the same activity within a second of the last one is ignored as an accidental double click.

You can rename the winning activity directly from this panel by clicking its name.

## The preference system

Every activity has a **preference score**, the app's guess at how much you like it, and a **confidence in preference score**, how sure it is about that guess. A new activity starts at a neutral preference score that the app is barely confident in.

Each rating is worth some **preference points**. Every rating moves the preference score part of the way toward those points and increases the confidence.

How much a single reaction changes the preference score depends on how confident the app is in it. While it it is very unconfident, your first few reactions change the preference score a lot. Once you have given feedback on the same activity again and again, more feedback in the same direction barely changes it.

If your enjoyment really changes, the app catches up quickly. When two ratings in a row land far from the preference score on the same side, it lowers its confidence first, so new ratings count more. One rating alone never triggers this, so one bad day doesn't undo a favorite.

Picking an activity is not based on just the preference score. For each spin, every activity comes up with a **possible preference score**, its preference score plus an uncertainty of its score. An activity with high preference score confidence comes up with a possible score close to its real preference score. An activity with low preference score confidence comes up with possible scores all over the place, so ocassionally it's score is high giving it a higher opportunity to be picked. Those possible preference scores are what determine the real activity weights/probabilities. How much a higher preference score leads to a higher weight on the actual wheel is the **preference weight strength**.

If you had activities from before this system existed, their old accept/reject history was replayed into a starting preference score and confidence, weighted less. This automatically ran once the first time you opened the app after the update.

When ratings changed to mean enjoyment, every negative preference score was shrunk once and its confidence reset, because those ratings mostly meant "not right now" rather than "I don't enjoy this". Positive scores stayed as they were. Importing a backup made before this change applies the same fix.

## Wheels

You're not limited to one list of activities. The tab bar above the wheel lets you keep separate wheels for separate contexts, like a "Games" wheel and a "Weekend" wheel, each with its own activities, tags, and weights.

- Click `+` to create a new wheel, either blank or copied from an existing one. Copying gives you the option to carry over the source wheel's preferences or reset everything back to neutral.
- Double-click a tab to rename it.
- Hover a tab to reveal its `×` delete button. You can't delete your last wheel: there always has to be at least one.
- `[` and `]` cycle between wheels without touching the mouse.
- Click the 📌 button above the wheel to pin the wheel header in place while you scroll through a long activity list.

## Tag filtering

The pill bar between the wheel and the activity list lets you narrow the spinnable activities down to a filtered set of activities.

- Click a tag pill to filter to it. Click a second tag and, by default, activities matching *either* tag qualify (OR). An AND/OR toggle appears once you've got two or more tags active, letting you require all of them instead.
- Click **Untagged** to see only activities with no tags at all, useful for finding things you haven't gotten around to organizing.
- Click **All** to clear the filter.
- Typing in the search box narrows the pill list itself, it doesn't touch the wheel directly.
- Digit keys `1`-`9` are bound to the nine most-used tags, sorted by how many activities carry them.

The filter is intentionally session-only. It resets on page load and whenever you switch wheels, so you never get stuck wondering why the wheel seems to be ignoring half your activities.

## Managing activities

The activity list below the wheel shows every activity (or the tag-filtered subset, if a filter's active), with search and three sort options: date added, name, and most enjoyed (by preference score).

Add an activity by typing its name and pressing Enter or the Add button. Ctrl+Enter also adds what you typed, even after you've clicked somewhere else.

You can type tags right into that field. Typing `#` at the start or after a space lists your existing tags, most used first, and narrows the list as you type. Use the arrow keys to move, Enter or Tab to pick, and Escape to close. You can also just type `#outdoor` or `#"Board Games"`, and add several at once with commas like `#outdoor,cheap`. Capitalization doesn't matter when matching an existing tag, and a name that doesn't match one becomes a new tag. Tags are highlighted in their own color, hovering shows whether each is existing or new, and they're taken out of the activity's name when you add it. To keep a `#` as ordinary text, click its highlight or type `\` right before it.

Each row supports:

- Click the name to rename it inline.
- The same five rating buttons as the landing panel (Love It!, Like It, Meh, Dislike It, Hate It!), so you can rate an activity without spinning for it. A rating you can still undo is highlighted, with an undo button to the left of the rating buttons, or between Hate It! and delete when the buttons wrap onto their own line on small screens.
- Tags: add via the `+` combobox (autocompletes from every tag you've ever used, or lets you create a new one), remove with the `×` on hover, right-click a tag to open a small popover where you can rename it (rejecting a name that collides with another tag), change its color from a preset palette or a custom picker, or delete it entirely (with a confirmation prompt, since it strips the tag from every activity that has it).
- Delete, with a confirmation prompt.

Click-and-drag across the circular selector on the left of multiple rows to multi-select them, which opens a batch action bar for adding a tag to everything selected at once, or copying all their names to the clipboard (newline-separated, in the list's current sort order) as a quick way to paste an activity list elsewhere.

The compact-view toggle (the dense-lines icon next to sort) collapses each row to a single line and removes the list's height cap, so it can fill the whole viewport. It's meant for scanning and acting on a large activity list quickly rather than admiring one row at a time.

Every change you make to an activity shows the instant you make it, and the save to storage or the server happens in the background. Saves for the same activity always run in the order you made them. If a background save ever fails, the app reloads that wheel from storage to get back in sync.

## Signing in (optional, cloud sync)

By default your data lives entirely in this browser's IndexedDB and the app never makes a network call. Signing in with Google switches you over to a private Supabase-backed account instead, so your wheels follow you across browsers and devices. Every table is scoped to your account via Postgres row-level security, not by anything the frontend enforces.

The first time you sign in, an **Import local wheels** button appears that copies whatever's currently in this browser's IndexedDB into your new account, one time only, and never touches the local copy. It refuses to run again once your account already has a wheel with activities in it, so you can't accidentally double-import.

You can ignore all of this and just use the app signed out forever. Nothing about local-only behavior changes based on whether cloud sync is configured.

For the full design (schema, RLS policies, the deploy story), see [`user-authentication-plan.md`](./user-authentication-plan.md).

## Shared wheels

A shared wheel is a password-protected wheel that multiple people can view and edit at once, updating live for everyone looking at it. Right now there's exactly one for testing.

Visiting the app with `?sharedWheelId=[ID-HERE]` (with the id of test wheel) in the URL shows a password screen instead of the normal wheel UI. Enter the password once and you get permanent access from then on, on that same browser (or that same signed-in account, if you're signed in with Google) without needing the password again, even without the link. Behind the scenes, unlocking it registers you as a member of that wheel in the backend, so access is enforced by the database, not by anything the frontend remembers.

If `?sharedWheelId=` names a wheel that doesn't exist, you're never shown the password screen. Instead the app loads normally, the bad link is cleaned out of the address bar, and a brief message lets you know no shared wheel exists with that link.

Once unlocked, the shared wheel shows up as an extra tab next to your own wheels, marked with a small multi-user icon. It can't be renamed or deleted from that tab, since it isn't yours to rename or delete.

Everyone on a shared wheel has their own How was it? list, so nobody gets asked about what someone else chose. Ratings from everyone still feed the one shared preference score.

Because other people can be spinning, adding, or editing activities on the same shared wheel at the same time, changes show up live without needing to refresh. If someone else's change lands on the exact activity you're mid-edit-name on, or the activity you just spun and are looking at the result for, you'll see a brief "Wheel updated by another user" notice so the sudden change doesn't look like a bug. Any other change to the wheel just updates quietly. If two people change the same thing at the same time, whichever write reaches the database last wins.

While a shared wheel is the active tab, Backup and Restore only offers Export JSON. Import, Clear wheel, and Clear all wheels are hidden, since it isn't just your data to overwrite or wipe.

## Settings

The Settings panel at the bottom of the page holds every setting, in four sections:

- Spinning has Rate later by default. When it is on, clicking Go with this on the landing panel immediately adds the activity to the How was it? list and swaps the rating buttons for Spin the wheel and Rate it now. Rate it now shows the rating buttons with Rate it later, which just goes back to the two buttons. It is off by default.
- Activity Rows has Show tags and Show date added, the same toggles as the icon buttons above the activity list.
- Backup and Restore, described below.
- Debug, described below, collapsed by default.

Your settings are Rate later by default, Show tags, Show date added, and everything in Debug. This browser always remembers them, even after you sign out. When you're signed in they're also saved to your account, so they follow you across devices. Changes from another device show up the next time the app reloads your profile, such as on a page reload. If your account has nothing saved for a setting yet, it takes the value from the browser you're using. If saving to your account fails, you see a message, and the account's older value comes back the next time your profile loads.

## Quick activity search

The quick activity search bar stays at the bottom of the screen. It floats over the page, stretching across the screen on phones and sitting at the bottom right on bigger screens. Click or tap it, or press `/` or `Ctrl+F` (`Cmd+F` on a Mac). It fills the screen on phones and opens as a centered box elsewhere. Close it with the `×`, `Esc`, the browser's back button, or by clicking outside the box.

Before you type, it lists your How was it? activities, then everything you've rated, newest first. If there's neither, it lists your activities, newest added first. Typing searches every activity on the current wheel by any part of its name, ignoring the tag filter.

Each quick activity search result has the five rating buttons. After you rate, they're replaced by a label like "Liked It" with an undo button, then come back once the label's color drains. The order stays put until you type again, so nothing moves under your finger.

With a keyboard, press the down arrow (or `Enter`) after typing to focus a result, and use the up and down arrows to move between results. Use the left and right arrows to focus a rating button and press `Enter` to rate, or press `L`, `Y`, `M`, `N`, or `H`. Focus returns to the search input afterward. `Esc` goes from a result back to the input, and again to close.

## Confirming actions

Deleting an activity, wheel, or tag, importing a backup, clearing wheels, and importing local wheels all ask first in the app's own modal. Press Enter or Delete to confirm, and Escape or click outside the modal to cancel. The app's other keyboard shortcuts do nothing while a modal is open. On phones the modal slides up from the bottom of the screen.

Import JSON, Clear wheel, and Clear all wheels also make you type a confirmation phrase first (`replace all wheels`, `delete all activities`, and `delete all wheels`), since they can destroy a lot at once.

## Backup and restore

The Backup and Restore section of Settings offers:

- **Export JSON**: downloads every wheel, activity, and tag as a single JSON file.
- **Import JSON**: replaces *all* wheels with the contents of a file you pick, after a confirmation, since this is destructive.
- **Clear wheel**: wipes activities and tags from the wheel you currently have open.
- **Clear all wheels**: wipes everything and leaves you with one blank wheel.

This is the same escape hatch whether you're signed in or not: it always operates on whichever backend (local or cloud) you're currently using.

## Debug mode

Open the **Debug** section of Settings to control what is shown and how spins run.

There is a separate show/hide switch for each internal value, and ticking one adds that value as a pill on every activity row. The available value pills are actual current weight, estimated stable weight, actual current probability, estimated stable probability, preference score, preference score confidence, decayed preference score confidence, and preference score standard deviation. The actual current values are the random ones an activity gets for one exact spin, so their pills change every spin, while the estimated stable values are steady averages across many spins. Everything the user normally sees, including the wheel slice sizes, uses the stable values so nothing shifts under them from spin to spin.

The rest of the panel:

- **RNG seed**: when set, every spin is driven by a Mulberry32 generator seeded from your string plus the current number of activities and a tick counter, so the same starting state and seed reproduces the same sequence of spins.
- **Weight spread**: a slider that exaggerates or compresses the *displayed* differences between activities' weights, for previewing how a lopsided set of activities would feel, without touching anything actually stored.
- **Allow extreme weight spread**: unlocks a much wider range on that slider for stress-testing very unbalanced sets of activities.

These are all settings, so they're remembered the same way as the rest of the Settings panel.

## Edge cases worth knowing about

- **No activities at all** shows a prompt to add your first one instead of an empty wheel.
- **One activity** is always picked, deterministically.
- **No activities left this session** (everything's been spun) offers a Reset wheel button instead of a spin button.
- **Tag filter matches nothing** offers a Clear filter button.
- **Tag filter matches something, but you've spun through all of it this session** offers both Reset wheel and Clear filter.
- **Deleting an activity mid-animation** is handled gracefully: the wheel resets rather than trying to land on something that no longer exists.

## Responsive layout

The app is designed to work well on anything from a small phone to an ultrawide monitor, in portrait or landscape.

- The wheel itself scales fluidly with the viewport rather than staying a fixed size, so it never overflows a narrow phone screen and gets a little more room to breathe on large desktop monitors.
- On touch devices, small icon buttons get an invisibly-extended tap area (the visible button stays the same size, but there's more room around it to tap), and affordances that would otherwise only appear on mouse hover (like the tag remove `×` or the wheel-tab delete `×`) are shown all the time instead, since there's no hover state on touch.
- Popovers like the tag color picker and the add-tag dropdown reposition themselves to stay fully on screen even if they'd otherwise open near the edge of a small viewport.
- On very short viewports (a phone in landscape, for example), padding and spacing shrink so the wheel and its controls still fit without needing to scroll.
- On narrow phone widths, an activity row's name/date, debug pills, tags, and feedback/delete buttons each drop onto their own line instead of competing for space on one row, and keyboard-shortcut hints are hidden entirely since there's no keyboard to reference.

## Layout, top to bottom

1. Auth control (sign in / account name), top-right of the wheel header.
2. Wheel tabs, for switching between wheels.
3. The wheel canvas itself, with the pin button.
4. Landing panel, once you've landed on something.
5. How was it? list, when you have chosen activities waiting.
6. Tag filter bar.
7. Add activity panel: a single row with the add-activity field and Add button.
8. Activities panel: search/sort/compact controls, the list itself. On phones, tapping its search scrolls it to the top of the screen.
9. Settings panel: Spinning, Activity Rows, Backup and Restore, and Debug (collapsed by default).

The quick activity search bar floats over the bottom of all of this.

Styling is plain CSS, no framework, with theme variables in `src/index.css`, full dark-mode support via `prefers-color-scheme`, and each component's styling co-located in its own `.css` file next to it in `src/components/`.
