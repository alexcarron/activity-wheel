# Glossary

Definitions of the terms this project defines for itself, and the correct terminology to use for each of these concepts.


## Users

**Low-activity user**: A user who has a small number of activities (e.g. 10 activities).

**High-activity user**: A user who has a large number of activities (e.g. 100 activities).

**High-frequency user**: A user who spins the wheel many times a day (e.g. 10 to 20 times).

**Low-frequency user**: A user who rarely spins the wheel (e.g. 0 to 2 times a day).

**Spin frequency**: How often a user tends to spin the wheel.

**Activity count / Number of activities**: How many activities a user tends to have.


## Core Terminology

**Settings**: Rate later by default, Show tags, Show date added, and the Debug controls. They're remembered across sessions and devices. Other choices, such as compact view, sort order, and the pinned wheel, are not settings.

**Modal**: A box over the dimmed app that has to be answered or closed before using anything else.

**Confirmation phrase**: The words a user has to type in a modal before its action can be confirmed.

**Typed quick input**: The add activity field, where tags can be typed along with the name.

**Typed tag**: A piece of the typed quick input like `#games` or `#"Board Games"` that is highlighted and becomes a tag instead of part of the name.

**Escaped typed tag**: A typed tag the user chose to keep as ordinary text.

**Tag suggestion list**: The list of existing tags that opens while typing a typed tag.

**Spin**: One turn of the wheel to get a random activity.

**Landed-on activity**: The activity the wheel landed on after a spin. The user has not decided anything about it yet.

**Chosen activity**: An activity the user decided to do after the wheel landed on it, and has not yet rated or dismissed.

**Cleared chosen activity**: A chosen activity that was just rated or dismissed. It stays in the How was it? list for a moment to say what happened and offer an undo, then fades out.

**Go with this**: The landing button that makes the landed-on activity a chosen activity. It is the opposite of Spin again.

**How was it? list**: The list near the wheel of the user's chosen activities, waiting to be rated or dismissed. Each user has their own.

**Quick activity search**: The place for finding an activity and rating it right away, opened over the app.

**Quick activity search bar**: The bar at the bottom of the screen that opens quick activity search.

**Quick activity search result**: One activity listed in quick activity search, with its rating buttons.

**Session**: A set of back-to-back spins done before resetting or reloading the browser.

**Remaining activities**: The activities that can still be spun this session and have not been spun yet.


## Preference System

**Preference system**: The underlying logic behind what the app learns about how much a user likes each activity.

**Preference-based weighting / Preference-based weight system**: The underlying logic behind how the app decides each activies weight from what it learns about the user's preferences.

**Preference score**: The current guess at how much a user likes an activity.

**Preference score confidence**: How certain we are that the preference score is accurate.

**Preference score uncertainty**: How unsure we are that the preference score is accurate. The opposite of preference score confidence.

**Preference score variance**: The specific value equal to one divided by the preference score confidence.

**Preference score standard deviation**: The specific value equal to one divided by the square root of the preference score confidence. Also, how much a preference score can vary from spin to spin.

**Preference estimate**: The combination of the preference score and its preference score confidence.

**Preference estimate history**: The previous preference estimate that is stored to allow undoing.

**Possible preference score**: A preference score picked for an activity for a specific spin that is within the activity's preference score standard deviation of it's preference score.

**Preference points awarded**: The value a single rating pulls the preference score toward. It is a target, not an amount added, so a rating below the current preference score lowers it.

**Neutral feedback**: A reaction, shown on the button as "Meh", that awards 0 preference points because the user neither liked nor disliked the activity. Unlike spinning again without rating, it still counts as a reaction and increases the preference score confidence.

**Reaction count / Number of reactions**: The amount of reactions an activity has been given.

**Preference change resistance**: How resistant a preference score is to changing in response to new feedback.

**Rating**: A reaction saying how much the user enjoyed really doing an activity, from Love It! to Hate It!. Wanting or not wanting to do an activity right now is never a rating.

**Undoable rating**: The latest rating on an activity, made since the page loaded and not yet undone. Its button is highlighted on the activity's row, next to an undo button.

**Unexpected rating**: A rating that lands far from an activity's current preference score.

**Unexpected rating streak**: How many unexpected ratings in a row an activity has received on the same side of its preference score.

**Changed enjoyment rule**: The rule that lowers preference score confidence when an activity gets enough unexpected ratings in a row, so new ratings count more.


## Tuning Values

**Initial preference score confidence**: The starting preference score confidence for a new activity.

**Feedback strength**: How much a single reaction changes the preference estimate.

**Preference weight strength**: How much an activity's preference score affects its weight on the wheel.

**Confidence decay rate**: How fast confidence lowers as time passes without any feedback.

**Migration previous feedback strength**: The feedback strength used for each past reaction when replaying an activity's old accept and reject counts during migration.


## Weight System and Shown Values

**Weight system**: The underlying logic behind how the app determines each activities's weight and picks an activity.

**Actual current weight**: The random weight an activity gets for a specific spin. This changes every spin.

**Estimated stable weight**: The average weight an activity will get across many spins. This stays steady from spin to spin.

**Actual current probability**: The chance an activity is picked for a specific spin. This changes every spin.

**Estimated stable probability**: The average chance an activity will be picked across many spins. This stays steady from spin to spin.

**Weight spread**: How much to increase or decrease the differences between weights without changing any stored data related to weights.
