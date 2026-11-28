[[toc]]

## Viewer components

### General controls

![eeg-controls](/img/eeg-controls.png)
_EEG controls row above the EEG viewer._

The first three icons on the bar belong to the dataset navigator:
- `[[icon:bars]]` Toggles the dataset navigator; if the navigator is visible clicking this hides it and vice versa.
- `[[icon:angle-up]]` Selects the item that is above the currently open item in the dataset navigation. This control is disabled when the open item is the first in the dataset.
- `[[icon:angle-down]]` Selects the item that is below the currently open item in the dataset navigation. This control is disabled when the open item is the last in the dataset.

The controls toolbar above the signals apply general settings on the recording level or to preconfigured channel types. Controls include:
- **Montage**: A list of preconfigured montages to display the signals in, with `Raw signals` at the bottom of the list for the source channels without a montage. The keys `1` to `4` switch to the first four montages.
- **Sensitivity**: Signal sensitivity in uV/cm units; larger values will attenuate signal amplitudes and smaller values will increase them. `Alt+↑` steps to the next smaller value and `Alt+↓` to the next larger one.
- **Timebase**: Controls the amount of time displayed on the screen. The dynamic 3cm/second is recommended for general EEG viewing, but a list of static number of seconds per screen is also provided.
- **Filters**: Settings for high-pass, low-pass and band-reject filters can be chosen from a predefined list of options. The `Low` option applies to the lower (highpass) filter, the `High` to the higher (lowpass) filter, and `Notch` to the band-reject filter. With the `eeg.notchDefaultFrequency` setting at its default of 50 Hz, `Notch` is an on/off toggle for that frequency, which the `N` key also toggles; with the setting unset, it is a dropdown with off, 50 Hz and 60 Hz. A frequency outside the list — one the deployment configured as a default, for example — is shown as `Custom` at its place in the list and can be reselected there. See [Default filters](docs/eeg-module#default-filters) for configuring the defaults.

On the right end of the controls bar is a set of tool buttons:
- The `[[icon:magnifying-glass-waveform]]` **inspection tool** allows selecting (by `[[icon:mouse]]` dragging) an EEG signal segment for closer inspection in the [EEG analysis window](docs/eeg-module/analysis-tools). Alternatively, the `I` key can be used to toggle the inspection tool.
- The `[[icon:highlighter]]` **annotate tool** creates an annotation where the signal is clicked or dragged over (see [creating annotations](docs/annotations#creating-annotations)). It is disabled while the recording's annotations are locked. `Shift+A` repeats the last saved annotation over the selection, or at the cursor with nothing selected.
- The `[[icon:message-middle]]` opens the **annotation display** on the right end of the viewer. Optionally, the `A` key can be used to toggle the drawer when no selection is active.
- The `[[icon:layer-group]]` opens the **channel groups** sidebar, which lists the groups of the active montage — the temporal and parasagittal chains of a double banana, the shafts of a stereo-EEG recording — with a switch for each. The two sides of a homologous chain share a row, with a switch for each side. *Show all groups* undoes every change. The button is disabled for a montage that is not built from [channel groups](docs/eeg-module#channel-groups-and-side-order).
- The `[[icon:file-lines]]` opens the **report window**. The `R` key toggles it as well.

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

Double-clicking [`[[icon:mouse]]`] on the navigator will browse to that point in the recording, attempting to position the clicked point in time in the middle of the screen.

### Trend strip

The trend strip is an optional band rendered just above the navigator, showing one or more derived signals computed over the full recording. Each *trend* compresses an entire epoch of EEG into a single value (or a pair of values) per epoch, so the full recording fits on one horizontal line and lets the user spot long-term patterns at a glance.

The strip is hidden by default, unless the `eeg.trends.showStrip` setting opens it with the recording. Toggle it from the `Display` → `Trends` → `Display trend` menu item in the menu's Biosignal section; the menu shows a check mark while the strip is visible. The same submenu selects the trend type shown in the strip, one at a time: aEEG, the band ratios (TAR / DAR / DTABR), pdBSI or the spectrogram. Toggling on expands the bottom compartment to make room for the strip; toggling off collapses it back to the navigator's natural height. The same red view-position marker that appears on the navigator is mirrored on the trend strip so the user can see where the current page sits in the wider trend.

Four trend types are implemented — amplitude-integrated EEG, a power spectrogram, a frequency-band ratio and the pairwise derived brain symmetry index. Only the selected trend is computed, and only once the strip is opened, because the per-epoch work shares a worker with the signal requests that fill the first page. A deployment can have the aEEG trend start on its own as soon as caching completes, for a display where the trend is the point rather than an aid; the other three always wait for the strip.

**Amplitude-integrated EEG (aEEG)** is the default:
- For each epoch the signal is band-pass filtered (2–15 Hz), an amplitude envelope is computed, and the minimum and maximum envelope width within the epoch are recorded. The epoch length is not fixed: it scales with the length of the recording, so an excerpt is summarised more finely than a multi-day study. It runs 2 s for a routine EEG, 5 s past 45 minutes and 10 s past an hour and a half, and longer still for a recording of several hours. The cog in the strip's controls sets it per trend for the session — leave the field empty to go back to scaling with the recording — and a deployment can pin it or redefine the ladder through the trend settings.
- The pair is rendered as a vertical line per epoch on a semi-log scale: linear up to 10 µV, logarithmic above (the Hellström-Westas scale). Tick marks on the right of each trend mark 10, 20, 50, 100, 200 and 500 µV; 10 and 100 carry labels.
- Two homologous derivations (one per hemisphere — C3/C4 or P3/P4 by default) are computed in parallel and shown side-by-side. The left-hemisphere band uses the EEG left-side trace colour, the right-hemisphere band uses the right-side colour, and each band carries the corresponding electrode label aligned to the bottom of its band.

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

The annotation editor of the EEG viewer can code an annotation as a HED-SCORE finding, and the `[[icon:file-lines]]` button opens a structured report form; both are described on the [findings and reports](docs/eeg-module/findings-and-reports) page. Saving the recording as a de-identified EDF file, or sending it to a destination the host application offers, is described under [exporting a recording](docs/getting-started/opening-files#exporting-a-recording).
