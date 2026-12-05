[[toc]]

## Native tools

The EEG interface module contains a set of analysis tools that can be used in the native JavaScript mode. These tools can be used to analyse signal segments.
- Fast-Fourier transform (FFT) tool to compute signal frequency spectrums of selected signal segments.
- Displaying exact durations and amplitudes of signal segments.
- Inspecting segments more closely, including time and amplitude difference between exact positions (e.g. to calculate spike duration).
- Scalp voltage field topogram at the cursor position, drawn both as a flat map and on a three-dimensional head surface.
- A channel survey, which measures the amplitude and dominant frequency of every channel over one time range at once.

### Usage

To select a signal segment drag over a signal in the EEG view. Using the right mouse button will automatically open the previously used analysis tool (FFT by default).

To select multiple segments for comparison, drag over them with the left mouse button while pressing down the `Ctrl` key. Clicking (instead of dragging) [`[[icon:mouse]]`] on a signal while pressing the `Ctrl` key will select a segment at the exact same time position as the first selected segment on that channel. The active signal segment can be selected from the upper right corner of the analysis tool window.

After selecting the desired segments the analysis tool can be opened by using a hotkey or by selecting the last segment using the right mouse button. Hotkeys for the different analysis tools are:
- `F`: Fast-Fourier transform tool.
- `E`: Segment examination tool.
- `T`: Voltage field topogram.

The tools open in a window of their own: a Picture-in-Picture window, which stays on top and can be moved outside the browser, for example to a second screen, or a window over the viewer, moved by its title bar. The button in the window's corner moves it from one to the other, and the tools open the same way the next time. Picture-in-Picture is available in Chromium-based browsers; elsewhere the window is always over the viewer. The viewer stays usable while the window is open, but its keyboard shortcuts work only while the viewer itself has focus. A page shows one such window at a time, so opening the report, or a panel of the page the viewer is embedded in, closes the analysis window.

In a [cascade montage view](docs/eeg-module/eeg-viewer#cascade-montage-view), selections are sized to one channel band (rather than the full viewport) and a drag that crosses row boundaries is split into one bar per affected row. All bars share the same underlying selection — clicking any of them opens the analysis window for the full selected time range.

### Fast-Fourier transform tool

The FFT tool can be used to analyze the frequency components of one or more signal segments. The frequency components are displayed as a line graph, with lower frequencies to the left and higher frequencies to the right.

The graph includes guidelines for the four commonly used frequency ranges:
- `Delta`: below **4 Hz**.
- `Theta`: from **4 Hz** to below **8 Hz**.
- `Alpha`: from **8 Hz** to below **13 Hz**.
- `Beta`: from **13 Hz** to below **30 Hz**.

The graph runs up to 30 Hz and is scaled to the frequencies from 0.5 Hz up; the segment's offset and any slow drift are removed before the spectrum, so they do not swamp the lowest frequencies. Beside it, a table lists the dominant rhythm and each band's relative power as a percentage and its peak frequency, with the largest values in bold. The dominant rhythm is read off the graph as it is drawn and marked on it: here it is the peak holding the most power, among the peaks that stand clearly above the falling background. A segment that is a mix of frequencies with no such peak shows `–`, since its tallest point is then only the largest of its scatter. How clearly a peak has to stand out follows the segment's length. A segment of a second or two gives a single, uncertain estimate of the spectrum, in which a peak has to hold some 16 times the background's power to count; a longer segment averages several estimates and finds a much weaker rhythm. Either way a segment with no rhythm in it is given one about once or twice in a hundred.

EEG power falls as frequency rises, so the graph is highest at its left end whether or not a rhythm is present. The **Relative to background** toggle beside the table's header draws the spectrum divided by that falling background instead, fitted to the shown frequencies, so the background lies level along the dashed line and a rhythm stands up from it. The dominant rhythm then becomes the peak standing highest above the background, the same one the [channel survey](#channel-survey) shows, which can be a faster and smaller rhythm than the peak holding the most power; here too a segment with no peak standing clearly above the background shows `–`. With the toggle on, the table follows the graph: each band shows how many times the background's power it holds in place of its share, and the frequency of its highest point on the graph. The band in bold is the one holding the most power over the background, which the channel survey names for a channel with no clear rhythm, and the band holding the dominant rhythm, if any, has its frequency in bold.

A drag shorter than the `eeg.minSignalSelection` setting (0.2 s by default) is cancelled rather than selected. Selecting longer segments allows for more detailed analysis; for segments under 1 second the analysis may be unreliable.

![fft-tool-two-rhythms](/img/fft-tool-two-rhythms.png)
_A span of EEG with a slow rhythmic background and faster superimposed rhythmic activity shows the slow activity as dominant in plain power mode (left) and the fast activity in the `Relative to background` mode (right)._

![fft-tool-single-rhythm](/img/fft-tool-single-rhythm.png)
_If the slower background is a mix of frequencies, even the power mode may pick up the faster superimposed rhythm as the dominant frequency._

Holding a mouse over the graph will display the exact frequency at that point.

The upper right corner of the analysis window displays channel names and graph colors of up to three signal segments. Clicking [`[[icon:mouse]]`] on the channel name will select that segment. With more than three segments selected, the window compares the first two with the one it was opened on, so clicking any later segment brings that segment into the comparison.

Below the FFT tool is a `signal properties` display that shows the selected signal segment, its duration and maximum positive and negative amplitudes.

### Examination tool

The examination tool makes it possible to more closely examine a selected signal segment.

Left-clicking [`[[icon:mouse]]`] on the signal plot will place a marker; up to eight markers can be placed. Each marker is listed with its time and voltage and the time and voltage difference to the previous marker. With three or more markers, the frequency they mark is displayed as a mean with its range. Markers can be dragged to a new position. Markers can be removed individually by right-clicking [`[[icon:mouse]]`] and all markers can be removed with the `Clear` button.

![signal-examination-tool](/img/signal-examination-tool.png)

Below the examination tool is a segment cropping tool. Dragging [`[[icon:mouse]]`] the handles from the edges of the segment will crop out those parts of the signal and allow closer examination of individual waveforms, for example.

### Voltage field topogram

The topogram displays the scalp voltage field at a single point in time, computed from the signal values under the EEG cursor. Both views are calculated in the browser as the cursor moves, so the tool is available in every deployment and does not need the Python integration.

![voltage-field-map-tool](/img/voltage-field-map-tool.png)
_Voltage field map of the vertex sharp wave._

The tool uses the EEG cursor's position as the analysis time point. Double-clicking [`[[icon:mouse]]`] on the signal will move the cursor to that position, after which the cursor can be either dragged or adjusted one sample at a time by using the `arrow` keys. The cursor tool below the map makes it easier to select the exact position.

Electrode positions are marked on both views, and the electrode of the active channel is drawn in yellow, which shows at a glance where the signal being read sits in the field. Selecting several channels highlights each of their electrodes.

The topogram needs a montage with a common reference — a bipolar montage such as the double banana describes voltage *differences* between electrode pairs, which cannot be placed at a single scalp position. It also needs enough channels whose electrode positions are known; channels the module cannot place, including polygraphic ones, are left out of the interpolation.

#### The two views

Two views are drawn side by side from the same values, using the same colour scale and the same contour levels:
- **Voltage field map** — the familiar flat map, viewed from above with the nose pointing up. It is drawn for any montage that meets the requirements above.
- **Scalp surface** — the same field projected onto an anatomical head surface, which can be rotated by dragging [`[[icon:mouse]]`]. This view needs a surface map prepared in advance for the recording's electrode array, and the module ships two: the classic 19-electrode 10-20 array, and the IFCN standardised array, which adds the inferior temporal chain (F9/F10, T9/T10, P9/P10) to those 19. The richest of the two that the recording can feed is used automatically. If neither matches, the view reports that no surface field map is available for the montage and the flat map is displayed alone.

![scalp-surface-field-map](/img/scalp-surface-field-map.png)\
_The same field on the scalp surface view._

**The two views are not meant to look identical.** They are computed from the same voltages at the same instant, but over different head models: the flat map interpolates over a sphere fitted to the electrode positions, while the surface view interpolates onto the anatomical scalp of an averaged head. Anatomy that a sphere does not have — the temporal flattening, the occipital slope, the frontal curvature — shifts a maximum by a few millimetres and stretches the surrounding field differently in each view. The pair should be read for agreement about where a field is centred and how it is signed, not for a pixel-by-pixel match.

The views also differ in handedness, which is likewise intentional. The scalp surface is a realistic view of a head, so the subject's right side is on the viewer's left when facing them, whereas the flat map is seen from above with the nose up, placing the subject's right side on the right of the image.

#### Display options

The map's appearance is configured under the `Voltage field topogram` heading of the `EEG` settings tab:
- **Colour scale** — displays the voltage limit next to the map.
- **Contour levels** — the number of field contours drawn either side of zero; `0` draws none.
- **Fixed voltage scale** — the voltage in µV mapped to full colour saturation. At `0` every frame is scaled to its own maximum, which is what makes a single field easiest to read but also renders a flat stretch and a burst identically. Setting a fixed scale is what allows amplitudes to be compared across a time window.
- **Colour saturation of the mid range** — at `0` the colour is proportional to the voltage, which is the clearest setting for focal findings such as spikes. Raising it lifts low-amplitude structure into view — a diffuse asymmetry, a background gradient — at the cost of making a focal field appear to spread further than it does.
- **Colours** — the colours of the most negative and most positive values and of the midpoint. The default poles stay distinguishable for the common forms of colour vision deficiency, and the midpoint is deliberately neutral; a hue there reads as a third category.

### Channel survey

The channel survey applies the FFT tool's dominant rhythm to every channel at once. It measures one time range across the whole montage and shows, level with each channel, the channel's amplitude and its dominant frequency, in a column laid over the right end of the plot. Where the traces are drawn in colour, for example with the sides of the head coloured, each channel's measures are shown in the colour of its trace.

The survey is a cursor tool, turned on with its toolbar button or the `S` key, which opens the column. With a fixed page length, the column takes its space from the plot, which fits the page into the width left, so a page keeps its length and paging keeps its boundaries. With a timescale set in centimetres per second, the column instead covers the end of the page, leaving the timescale as it is, and paging steps by the part of the page left uncovered. With it on, dragging [`[[icon:mouse]]`] across the plot, anywhere and on any channel, marks the range, and the measures follow as it is drawn. The range can then be adjusted in place: dragging either edge moves that end, and dragging the range itself moves it as a whole, keeping its length. The measures follow while the range moves and are taken again once it comes to rest. A new drag outside the range replaces it. Turning the tool off, or pressing `Esc`, removes the survey.

- **Amplitude** is the peak-to-peak amplitude, the full excursion of the signal over the range, or its root mean square around the mean. The `p-p` / `RMS` button above the amplitudes switches between the two, and the choice is remembered. RMS is less sensitive to a single sharp transient and reads lower than the visual amplitude; for a sine it is about 0.35 times the peak-to-peak value. To see at a glance which channels exceed or fall short of an amplitude, set *Amplitudes to show in bold* in the EEG settings' channel survey options to below, at or below, at or above, or above the limit, and the *Amplitude limit* to a value between 0 and 1000 µV; the amplitudes that compare to it so are shown in bold. The comparison is made with the measured amplitude before it is rounded for display, so a channel showing `50 µV` may still fall just below a limit of 50 µV. Having separate options for values *at or above/below* and *above/below* makes it possible to support research protocols using any of these definitions verbatim.
- **Frequency** is the dominant rhythm between 0.5 and 30 Hz, from the same Welch spectrum the FFT tool draws. EEG power falls as frequency rises, so the strongest power is nearly always at the lowest frequencies whether or not a rhythm is present; the survey instead shows the spectral peak that stands highest above that falling background. A channel with no peak standing clearly above it shows instead, in italics, the symbol of the frequency band holding the most power over the background, such as *α*, if one clearly does; a rhythm too weak or too brief to form a clear peak often still lifts its band. Holding the pointer over the symbol shows the band's name and how many times the background's power it holds. A channel with neither shows `–`. How clearly is judged against how much the channel's spectrum scatters, as in the FFT tool, so a short range, whose spectrum is less certain, shows only a strong rhythm, and a longer range finds a weaker one. A band is likewise marked on a channel of plain background about once in a hundred ranges. The frequency is shown in whole hertz; the spectrum is read in steps of about 0.5 Hz, though a range shorter than 2 seconds cannot tell frequencies that close apart, and a range shorter than 0.5 seconds is not accepted.

Only EEG and MEG channels are measured; other channels, such as EKG, EOG or EMG, show dashes. Both measures are taken from the signals as displayed: in the active montage and with the active filters. Changing the montage or a filter measures the range again. A gap in the recording is left out of the amplitude. A channel that cannot be measured shows a dash.

The range stays where it is when the view moves on. While none of it is on the page, the column keeps the last measures and offers a `Show` button that brings the range back into view.

The `Range` / `Page` button above the frequencies switches to measuring the whole visible page instead, with no range drawn. The column then stays in place and the cursor is free for other tools, such as selecting signals or annotating, and the measures are taken again each time the view comes to rest on a new page. Any part of the page under the column or an open sidebar is left out. Pressing the button again, or the survey tool's toolbar button, goes back to drawing a range. The *Open recordings with the channel survey measuring the visible page* option in the EEG settings starts the EEG viewer this way when a recording opens, except on a cascade montage.

The survey is not available on a [cascade montage](docs/eeg-module/eeg-viewer#cascade-montage-view), whose rows are not channels.

The colour of the range and the frequency window are set with the `eeg.tools.surveyRange` settings (`color`, `minFrequency`, `maxFrequency`); `amplitudeMode` holds the amplitude choice, `amplitudeMark` and `amplitudeLimit` the bold mark and its limit in µV, and `openPageOnLoad` the option to open recordings in page mode.

## Trends

Long-term changes over a whole recording are shown by the trend strip rather than by an analysis tool: amplitude-integrated EEG, a power spectrogram, a frequency-band ratio and the pairwise derived brain symmetry index, each computed per epoch over the full recording and drawn above the navigator. The trends are computed in the browser and need no Python integration. See [trend strip](docs/eeg-module/eeg-viewer#trend-strip) for using them and [trend derivations](docs/eeg-module#trend-derivations) for configuring them for an electrode array other than 10-20.

![trends-aeeg](/img/trends-aeeg.png)

![trends-aeeg-si](/img/trends-aeeg-si.png)
_Amplitude-integrated EEG trend for both hemispheres separately and superimposed._

![trends-spectrogram](/img/trends-spectrogram.png)
_Spectrogram trend for both hemispheres separately._

## Python tools

The Python integration (using the Pyodide service) unlocks more advanced EEG analysis tools. As the service significantly increases the memory requirement of the application it should be employed only when the features are required.

### Source localisation (experimental)

The `Source` tab of the analysis window estimates the cortical source of a discharge at the EEG cursor by fitting a single equivalent dipole. It is offered only when the Pyodide service is registered, and it is experimental: the result is an aid to reading the field, not a localisation to report.

The forward model cannot be computed in the browser, so the tool fetches a lead field precomputed on the server for the standard montage matching the recording's electrode array. If none has been computed for that array, the tab says so and asks for an administrator to compute it; on the platform this is done in the `compute` app.

To use the tool, place the EEG cursor on the peak of the discharge (double-click [`[[icon:mouse]]`] on the signal, then fine-tune with the `arrow` keys), open the `Source` tab and press `Analyze`. The controls beside the plot set:
- **SNR** — the assumed signal-to-noise ratio of the data.
- **Window** — the length in seconds of the segment around the cursor that is passed to the analysis.
- **View** — `2D` draws the fitted dipole in three orthogonal projections (axial, coronal, sagittal); `3D` draws it in three dimensions from three viewpoints (superior, anterior, lateral).

The dipole is fitted to the field-power peak nearest the cursor, searched within 50 ms either side of it, rather than to the whole window, so a window long enough to show the discharge in context does not pull the fit towards background activity. Its orientation is taken from the data. The result names the electrode nearest to the dipole's negative maximum on the cortex, and the goodness of fit as a percentage of the variance explained.

The fit assumes a spherical head model and a single source, so a widespread or multifocal field, or a low goodness of fit, means the location should not be relied on. Like the topogram, the tool needs a common-reference montage: a bipolar derivation would be matched to the lead field of a single electrode and give a spatially wrong result, and the tool warns when one is in use.
