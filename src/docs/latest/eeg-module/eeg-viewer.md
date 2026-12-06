[[toc]]

## Viewer components

### General controls

![eeg-controls](/img/eeg-controls.png)
_EEG controls row above the EEG viewer._

The first three icons on the bar belong to the dataset navigator:
- `[[icon:menu]]` Toggles the dataset navigator; if the navigator is visible clicking this hides it and vice versa.
- `[[icon:keyboard_arrow_up]]` Selects the item that is above the currently open item in the dataset navigation. This control is disabled when the open item is the first in the dataset.
- `[[icon:keyboard_arrow_down]]` Selects the item that is below the currently open item in the dataset navigation. This control is disabled when the open item is the last in the dataset.

The controls toolbar above the signals apply general settings on the recording level or to preconfigured channel types. Controls include:
- **Montage**: A menu of the montages to display the signals in. The top of the menu lists the core montages of each setup and the montages you have pinned; *More montages* holds the other montages the viewer and the deployment offer, and *Your montages* every montage you have made. `Raw signals` shows the source channels without a montage. The [montage editor](#montage-editor) is opened from *Montages* in the *Edit* menu, which is shown while an EEG recording is open: *New montage…* starts a new montage and *Edit montages…* opens the montage shown, when it is one of yours, or the list of them. The keys `1` to `4` switch to the first four montages, and `Shift+1` to `Shift+9` to your pinned montages in the order you pinned them; the menu shows each pinned montage's key.
- `[[icon:swap_horiz]]` next to the montage menu switches back to the montage shown before the current one, so two montages can be compared by switching back and forth. The `0` key does the same. It is disabled until you have switched montage on the recording.
- **Sensitivity**: Signal sensitivity in uV/cm units; larger values will attenuate signal amplitudes and smaller values will increase them. `Alt+↑` steps to the next smaller value and `Alt+↓` to the next larger one.
- **Timebase**: Controls the amount of time displayed on the screen. The dynamic 3cm/second is recommended for general EEG viewing, but a list of static number of seconds per screen is also provided.
- **Filters**: Settings for high-pass, low-pass and band-reject filters can be chosen from a predefined list of options. The `Low` option applies to the lower (highpass) filter, the `High` to the higher (lowpass) filter, and `Notch` to the band-reject filter. With the `eeg.notchDefaultFrequency` setting at its default of 50 Hz, `Notch` is an on/off toggle for that frequency, which the `N` key also toggles; with the setting unset, it is a dropdown with off, 50 Hz and 60 Hz. A frequency outside the list — one the deployment configured as a default, for example — is shown as `Custom` at its place in the list and can be reselected there. See [Default filters](docs/eeg-module#default-filters) for configuring the defaults.

On the right end of the controls bar is a set of tool buttons:
- The `[[icon:manage_search]]` **inspection tool** allows selecting (by `[[icon:mouse]]` dragging) an EEG signal segment for closer inspection in the [EEG analysis window](docs/eeg-module/analysis-tools). Alternatively, the `I` key can be used to toggle the inspection tool.
- The `[[icon:query_stats]]` **survey tool** measures the amplitude and dominant frequency of every channel over a time range dragged across the plot, and shows them in a column over the end of the plot; the range can then be moved and resized by dragging (see [channel survey](docs/eeg-module/analysis-tools#channel-survey)). The `S` key toggles it.
- The `[[icon:ink_highlighter]]` **annotate tool** creates an annotation where the signal is clicked or dragged over (see [creating annotations](docs/annotations#creating-annotations)). It is disabled while the recording's annotations are locked. `Shift+A` repeats the last saved annotation over the selection, or at the cursor with nothing selected.
- The `[[icon:chat_bubble]]` opens the **annotation display** on the right end of the viewer. Optionally, the `A` key can be used to toggle the drawer when no selection is active.
- The `[[icon:view_agenda]]` opens the **channel groups** sidebar, which lists the groups of the active montage — the temporal and parasagittal chains of a double banana, the shafts of a stereo-EEG recording — with a switch for each. The two sides of a homologous chain share a row, with a switch for each side. *Show all groups* undoes every change. The button is disabled for a montage that is not built from [channel groups](docs/eeg-module#channel-groups-and-side-order).
- The `[[icon:description]]` opens the **report window**. The `R` key toggles it as well.

### Montage editor

The montage editor makes montages of your own. It opens in a window over the viewer, which can be moved, resized, or detached into a window of its own, and the recording behind it shows the montage as you build it.

A new montage starts from one of three kinds:

- **Grouped**: chains of derivations on each side, all of the left side and then all of the right, like the longitudinal bipolar montage.
- **Alternating**: the derivations of homologous electrodes in turn, left and right.
- **Transverse**: rows of derivations crossing the head from one side to the other.

The kind can be changed later without losing anything, since it only decides how the two sides are shown and how new chains are made. A montage can also start as a copy of an existing one, or be built from an existing montage by choosing which of its groups to show and in which order.

Derivations are made on the head model. With *New derivations are referenced to* set to bipolar, click the active electrode and then its reference; the chain goes on from the last electrode clicked. With any other reference, one click adds the electrode's derivation. In a grouped or alternating montage a chain comes with its contralateral chain, which is always the mirror image of the lateral one: it is shown as a single row and follows every derivation added, moved, re-referenced or removed in the lateral chain. Polygraphic signals, the respiration, EOG, EKG, EMG and photic channels the setup's own montages show, are added from *Add polygraphic signals*: *Add a new polygraphic group* adds a group for them, and a signal chosen from the menu goes into the polygraphic group selected in the list, so they can be split between groups placed anywhere among the chains. A recording without some of them shows the montage without them. Chains, and the derivations in them, are reordered and removed from the list beside the head; removing the lateral chain removes its contralateral chain with it. The montage shows the chains in the order they are listed, so a chain moved between the two sides of a pair is shown between them; in an alternating montage the two sides are interleaved where the lateral chain is listed.

A derivation's reference is one of four kinds, chosen for each derivation or for all of them at once. Choosing one for all of them asks first when some derivations are bipolar, since their reference electrodes would be lost:

| Reference | What it is |
|---|---|
| Recording reference | The signal as it was recorded, against the recording's own reference. |
| Bipolar | Another electrode. |
| Common average | The average of the montage's averaged electrodes. Electrodes are put in it or left out by clicking them with *Clicking an electrode* set to change the average, and *Leave out Fp1 and Fp2* does that for the frontopolar electrodes, which often carry eye movement. *Leave active signal out of the average* removes each derivation's active electrode from its own average. |
| Average of its neighbours | An individual average over the nearest electrodes, such as a Laplacian, with equal weights or weighted by inverse distance as in Hjorth's source derivation. The neighbours of the selected derivation can be changed on the head. |

Leaving an electrode out of the common average without its homologous electrode on the other side makes the average lean to that side, which every derivation referenced to it then shows as a slight asymmetry. The editor points this out and offers to leave the other electrode out too, but does not require it.

With *Show changes as they are made* off, *Apply* shows the montage on the recording. *Save* keeps the montage and shows it; *Save as new* keeps a copy. Closing the editor with changes that are not saved asks whether to save them, discard them — the montage shown before the editor comes back — or use the montage for this session only, which keeps it on the open recording until the page is closed without storing it.

An electrode that is bad in one recording can be left out of the common average without changing the montage: right-click [`[[icon:mouse]]`] the electrode's signal and choose *Leave … out of the average reference*. The menu offers to leave out the homologous electrode as well, for the reason above, and *Put … back in the average reference* undoes it. The change lasts as long as the recording is open.

Montages are saved in your browser, and also to your account when the viewer runs on a platform that keeps them. *Edit montages…* lists them, to edit, pin to the top of the montage menu, or delete. Your montages can also be chosen as the default montage in the settings.

> **Planned:** typing a weight for each electrode of an average, moving derivations by dragging, and editing MEG and stereo-EEG montages. See the interface roadmap.

### Channel labels

Channel names are displayed on labels on the left side of the signals. Right-clicking [`[[icon:mouse]]`] on a channel name will open a context menu that contains individual settings for filters and sensitivity. Settings for multiple channels can be changed at the same time by selecting the channels by left-clicking and then right-clicking [`[[icon:mouse]]`] any of these selected channels (or the final unselected channel).

![eeg-channel-properties](/img/eeg-channel-properties.png)

### Cursor line

Cursor line is a vertical red line that shows the current video position (if video is present). By default it is at the start of the visible page, but can be dragged with the mouse.

### Navigator

The EEG view includes a navigator displaying the whole record span, including data gaps and annotations. The navigator is placed on the bottom of the viewport, but would be relatively simple to move above the trace display, if so desired.

![eeg-navigator](/img/eeg-navigator.png)
_The red area is the visible page, blue bars on top are annotations._

The time displayed on the left side of the navigator shows the time position of the **cursor line**. It reads as time elapsed from the start of the recording by default; unticking *Display time elapsed from the recording start instead of the time of day* under the `EEG` settings tab switches it to the wall-clock time at that point of the recording instead. The same applies to the time intervals displayed below the navigator bar. Absolute time needs the EEG source file to carry a recording start time, and a de-identified recording deliberately does not — which is why relative time is the default.

Sometimes EEG recordings have gaps in the data. These gaps are shown as gray areas in the navigator.

![eeg-navigator-with-gaps](/img/eeg-navigator-gaps.png)
_An EEG file with two longer gaps._

When a file with gaps does not record where they are, their positions are only known once that part of the file has been read. Until then the unread part at the end of the navigator is shaded a darker gray, and browsing stops at its edge; the shading recedes as loading proceeds. The time stamp of the last part of the file shows how long the gaps are in total, so once the gaps found add up to that total, the viewer knows there are no more and the shading disappears. In the common case of a single gap near the start, this happens as soon as the part after it has loaded. The green bar along the bottom of the navigator shows which parts of the recording are loaded.

Double-clicking [`[[icon:mouse]]`] on the navigator will browse to that point in the recording, attempting to position the clicked point in time in the middle of the screen.

### Trend strip

The trend strip is an optional band rendered just above the navigator, showing one or more derived signals computed over the full recording. Each *trend* compresses an entire epoch of EEG into a single value (or a pair of values) per epoch, so the full recording fits on one horizontal line and lets the user spot long-term patterns at a glance.

The strip is hidden by default, unless the `eeg.trends.showStrip` setting opens it with the recording. Toggle it from the `Display` → `Trends` → `Display trend` menu item in the menu's Biosignal section; the menu shows a check mark while the strip is visible. The same submenu selects the trend type shown in the strip, one at a time: aEEG, the band ratios (TAR / DAR / DTABR), pdBSI or the spectrogram. Toggling on expands the bottom compartment to make room for the strip; toggling off collapses it back to the navigator's natural height. The same red view-position marker that appears on the navigator is mirrored on the trend strip so the user can see where the current page sits in the wider trend.

Four trend types are implemented — amplitude-integrated EEG, a power spectrogram, a frequency-band ratio and the pairwise derived brain symmetry index. Only the selected trend is computed, and only once the strip is opened, because the per-epoch work shares a worker with the signal requests that fill the first page. A deployment can have the aEEG trend start on its own as soon as caching completes, for a display where the trend is the point rather than an aid; the other three always wait for the strip.

A trend is computed from the signal the viewer has cached. A recording too large to cache whole is cached a window at a time around the view, so its trend fills in where the view has been: a part the view skipped stays empty in the strip until the view, and so the window, reaches it.

Trends read the recording from the viewer's shared-memory signal storage, which the browser provides only on a cross-origin isolated page served over HTTPS or from localhost. Elsewhere the strip stays empty and the browser console names the reason. On the platform, isolation is the `ENABLE_CROSS_ORIGIN_ISOLATION` setting.

**Amplitude-integrated EEG (aEEG)** is the default:
- For each epoch the signal is band-pass filtered (2–15 Hz), an amplitude envelope is computed, and the minimum and maximum envelope width within the epoch are recorded. The epoch length is not fixed: it scales with the length of the recording, so an excerpt is summarised more finely than a multi-day study. It runs 2 s for a routine EEG, 5 s past 45 minutes and 10 s past an hour and a half, and longer still for a recording of several hours. The cog in the strip's controls sets it per trend for the session — leave the field empty to go back to scaling with the recording — and a deployment can pin it or redefine the ladder through the trend settings.
- The pair is rendered as a vertical line per epoch on a semi-log scale: linear up to 10 µV, logarithmic above (the Hellström-Westas scale). Tick marks on the right of each trend mark 10, 20, 50, 100, 200 and 500 µV; 10 and 100 carry labels.
- Two homologous derivations (one per hemisphere — C3/C4 or P3/P4 by default) are computed in parallel and shown side-by-side. The left-hemisphere band uses the EEG left-side trace colour, the right-hemisphere band uses the right-side colour, and each band carries the corresponding electrode label aligned to the bottom of its band.

The **spectrogram** draws each epoch's power in one-hertz bins, either as a heatmap (power mode) or as stacked bands whose heights are their shares of the epoch (proportion mode). EEG power falls steeply with frequency, so raw power would put most of every epoch in its lowest bins. The trend's settings offer two scales, which apply in either mode: by default each bin is weighted by its frequency, and the background scale draws each bin relative to a power law fitted to its epoch's spectrum, so that a faster rhythm shows by how far it stands out. The fit is the kind the FFT tool's relative view reads against, made from 1 Hz up and beneath the epoch's rhythms: bins standing well above the line are set aside and the line fitted again, so a strong rhythm does not raise the background it is measured against. A deployment chooses the mode and the scale a recording opens with through the [trend settings](docs/eeg-module#trend-derivations).

Those derivations are resolved against the recording's setup, and the ratio and spectrogram trends fall back to them unless they declare their own. A deployment whose electrode array does not carry the default 10-20 electrodes therefore has to declare its own — see [trend derivations](docs/eeg-module#trend-derivations) — or those three trends build nothing at all and the strip stays empty. The symmetry index resolves electrode pairs rather than derivations and is configured separately.

A trend also builds nothing until one full epoch has been cached, so opening the strip early in a long load shows it filling in rather than empty; each trend then extends on its own epoch grid as caching advances.

The strip has two display modes that switch automatically depending on the available height:
- **Stacked** (default when there is room): each derivation gets its own horizontal slot, with a separator line between them at the value-0 line.
- **Superimposed** (when the strip is dragged narrow): the bands overlap on the same slot, drawn with partial transparency so both sides remain visible. Labels stack at the bottom-right of the combined slot in this mode.

If the user drags the bottom compartment too small to fit the strip, the trend is hidden automatically and the navigator takes the full slot — the strip reappears as soon as the compartment is expanded again.

### Cascade montage view

When the active montage is a cascade (see [cascade montage configuration](docs/eeg-module#cascade-montages)), the viewer switches to a stacked-row layout: one source channel rendered as N rows top-to-bottom, each row covering a fixed `pageLength` seconds. The visible reach across the whole stack is `rowCount * pageLength`, and the navigator's red view-position bar widens accordingly to span the full reach.

![eeg-cascade](/img/eeg-cascade.png)
_EKG cascade with ten 30-second rows. Timestamps on the Y axis mark each row's start time, the blue bars above some rows are span annotations, the translucent band marks the recording's main-page position, and the navigator at the bottom spans the full five-minute reach._

The Y-axis column on the left of the viewer carries recording-time stamps instead of the repeated source channel name — each row's label is the start time of the slice it displays, and the labels update live as `viewStart` scrolls. Clicking on a row label has no effect in cascade view because every row points at the same source channel.

A translucent light-blue band sits over the rows that hold the recording's regular page (the time range your last non-cascade montage was parked on). The band scrolls with `viewStart`, so it acts as a continuous "if you switch back to a regular montage, this is what you would see" cue.

Annotations on a cascade are drawn as compact markers only:
- Spot events are vertical lines on the row containing the event time.
- Span events render as narrow horizontal bars at the top edge of each row the duration covers.

Annotation labels are stripped to keep the rows readable — hover over a marker to see the full label and text in the tooltip. Cascade annotations are read-only; to edit or add annotations, switch to a regular montage first.

Filter and sensitivity changes made while a cascade is active stay with the cascade. The recording's regular montage settings are preserved and reapplied when the user switches away. Filter changes apply on the main thread, so the rendered rows update immediately but heavier modality-specific processing is not yet available through the cascade.

## Browsing an EEG

There are six means to browse an EEG:

1. Using the arrow keys `←` and `→`, or `Page up` and `Page down`. Arrow keys move the view by one second and page up/down keys by up to 10 seconds, limited by how much can fit on your screen. If you don't have page up/down keys on your keyboard, holding down the `Shift` key while pressing an arrow key will have the same effect.
2. Rolling the mouse wheel will scroll the EEG by up to 10 seconds at a time (roll down to move forward and up to move backward).
3. Swiping left or right over the EEG traces on a touch screen.
4. Double-clicking [`[[icon:mouse]]`] on the navigation bar below the EEG display will move to that location.
5. If the recording has annotations, clicking on an annotation will jump to that location (annotations can be viewed by pressing `A`).
6. Double-clicking [`[[icon:mouse]]`] on a cascade signal recenters `viewStart` on that point. The light-blue band on the cascade shifts to mark the new location, and any regular montage you switch to afterwards is parked around that time.

## Findings, reports and export

The annotation editor of the EEG viewer can code an annotation as a HED-SCORE finding, and the `[[icon:description]]` button opens a structured report form; both are described on the [findings and reports](docs/eeg-module/findings-and-reports) page. Saving the recording as a de-identified EDF file, or sending it to a destination the host application offers, is described under [exporting a recording](docs/getting-started/opening-files#exporting-a-recording).
