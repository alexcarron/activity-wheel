# Activity Wheel

A weighted activity wheel that learns your preferences over time to help you decide what to do next.

Everything lives in your browser via IndexedDB by default, with no backend and no accounts required. Signing in with Google is optional, and switches your wheels over to private cloud storage instead.

<p align="center">
	<img src="docs/screenshots/wheel-component.png" alt="Activity Wheel showing a spun wheel of games and activities" width="500">
</p>

<details>
<summary>More screenshots</summary>
<br>

| | |
|---|---|
| ![Activities list](docs/screenshots/activities-list-component.png) | ![Compact mode](docs/screenshots/activities-list-compact-mode-cropped.png) |
| ![Sorted by most enjoyed](docs/screenshots/activities-list-sorted-by-most-enjoyed.png) | ![Sorted by name reversed](docs/screenshots/activities-list-sorted-by-name-reversed.png) |
| ![Filter by tags](docs/screenshots/filter-tags-component.png) | ![Debug panel](docs/screenshots/debug-component.png) |
| ![Backup and restore](docs/screenshots/backup-and-restore-component.png) | ![Signed in](docs/screenshots/signed-in-top-of-page.png) |
| ![Signed out, no wheels](docs/screenshots/signed-out-no-wheels-full-page.png) | ![Compact mode, long list](docs/screenshots/activity-list-compact-mode-long.png) |

</details>

## Get Started

1. Open https://alexcarron.github.io/activity-wheel/
2. Add activities you might want to do next (games, movies, hobbies, anything you'd be happy doing)
3. Spin the wheel
4. Spin again until you land on something you want to do, then click "Go with this"
5. Do the activity
6. Come back and rate it from Love It! to Hate It! in the "How was it?" list. Over time, the wheel will learn your preferences and becomes more likely to suggest activities you enjoy
7. If you want to access your wheels and activities on another browser or device, click "Sign in with Google" and then "Import local wheels"

## How it works

### Data persistence

By default, the app stores everything in a single IndexedDB database, `activity-wheel`, split across object stores for wheels, activities, and tag metadata.

- The database lives entirely in the browser profile that opens the app.
- Clearing site data, or switching browsers or devices, wipes the data.
- Use **Backup and Restore** if you want the data to survive any of that.

Signing in with Google switches you over to private cloud storage instead (see **Signing in** below), where none of the above applies.

### Signing in (optional)

Signing in with Google saves your wheels privately to your account instead of just this browser, so they follow you to any other browser or device you sign into. Each account only ever sees its own data.

You can keep using the app fully signed out. The first time you sign in, an **Import local wheels** button lets you copy whatever you already have in this browser into your new account one time without touching the local copy.

### Weight system

Every activity has a preference score that quietly shifts based on how you rate it. A rating means how much you enjoyed really doing the activity. Each rating (Love It!, Like It, Meh, Dislike It, Hate It!) pulls the score toward that rating, so the score ends up matching how you usually feel about the activity. Rating something you love as only Like It lowers it a bit, because a rating says how much you like it, not which way to move it.

Choosing an activity or spinning again doesn't change its chance of coming up. Only ratings do.

A few things shape how much a single piece of feedback actually moves the needle:

- A newly added activity can also get a temporary head start so it has a fair chance of being seen early on, fading away over its first week or so.
- As a weight gets close to its upper or lower bound, further nudges in that direction matter less and less, which keeps things from swinging to an extreme too abruptly.

No activity can ever be silenced completely, and none can be guaranteed either: there is always a floor beneath which a weight cannot fall and a ceiling it cannot cross, both of which loosen or tighten automatically depending on how many activities are in the wheel.

None of this changes what the numbers mean, only how much influence each one carries when the wheel is spun.

### Activity Selection

The chosen activity is randomly chosen based on the a random number within the total summed weights.

The winning activity is computed before the wheel animates. The animation just rotates the canvas to a precomputed final angle.

### Sessions

A **session** is a single round of "spin until I find something".

- Whatever activity you spin is excluded from the rest of the session, whether you go with it, rate it, or spin again, so the next spins always show different options
- Reseting a session puts everything back (Reloading the page resets it too)
- Going with an activity does not auto-reset the session, so you can still change your mind afterward or spin for your next activity

### Backup and Restore

Using the backup and restore buttons, you can export the full database to a JSON file you can keep on disk, email to yourself, or import into a different browser

## Debug mode

Open the **Debug** disclosure to toggle:

- Show weights: Adds an effective-weight pill to each activity row
- Show probabilities: Adds a current-spin probability pill
- RNG seed: When set, every spin uses Mulberry32 seeded by your string + the current pool size and a tick counter, so the same state and seeds gives an identical sequence
- Weight spread: A slider that exaggerates or compresses the differences between activities' weights for previewing, without touching the stored weights themselves
- Allow extreme weight spread: Unlocks a much wider range on the weight spread slider, for stress-testing very lopsided pools

All of these are remembered in your browser, and saved to your account when you're signed in so they follow you across devices.

## AI Disclosure

This project was developed with the help of Claude Code via the CLI tool.
