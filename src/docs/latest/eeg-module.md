[[toc]]

## Overview

The default EEG module is designed for viewing normal-density EEG recordings based on the international 10-20-system. It has the following features out-of-the-box:
- Reconstructing EEG signals in the following 10-20 montages:
  * As recorded (with only the 10-20 system electrodes and the inferior temporal extras displayed).
  * Average reference (identical to "as recorded" if the source signals are average referenced).
  * Double banana (longitudinal bipolar).
  * Laplacian (source density).
  * Transverse bipolar.
  * Cz reference.
- Viewing select polygraphic channels (EKG, EMG, EOG, respiration, photic stimulation) *if* they are correctly labeled in the source file.
- Optional polygraphic *cascade* view — N time-shifted slices of a single polygraphic channel stacked vertically, for at-a-glance scanning of long segments.
- Adjusting signal sensitivity for all channels or each channel individually.
- Adjusting signal filters (high-pass, low-pass and notch) for all channels or each channel individually.
- Adjusting signal colors based on signal type (polygraphic signals) or side of the body (for EEG signals).
- Viewing, editing and adding global and channel-specific annotations.
- Scalp voltage field topography at the cursor position, computed natively in the browser and drawn both as a flat map and on an anatomical head surface (see [analysis tools](docs/eeg-module/analysis-tools#voltage-field-topogram)).

## Configuration

### Basic settings

Before browsing EEG recordings, it may be necessary to check that some basic settings are correct. You can find these from the `Settings > User preferences` menu. It is recommendable to at least verify that [the signal scaling setting](docs/user-interface/settings#signal-scaling) is correct.

### Module settings

EEG module settings can be found under the `EEG` tab on the settings screen.

#### Memory management

- **Use the application memory manager with EEG resources** — caches EEG signals in shared memory. Applies only to files opened after the setting is changed.
- **Unload cached signal data when EEG resources are closed** — releases a recording's cached signals when it is closed.

#### Display settings

Display options affect the general look of EEG signals. Options include:

**Invert EEG trace polarity**
- `On`: Signals are displayed with smaller voltage values towards the top of the viewport and larger values towards the bottom the of the viewport (i.e. negative up, positive down). This is the default by general convention.
- `Off`: Signals are displayed with larger voltage values towards the top of the viewport and smaller values towards the bottom of the viewport (i.e. positive up, negative down).

This setting decides which way a trace is drawn and nothing else; the sample values stay as the recording stores them. A recording that was *exported* with a reversed sign needs [the polarity correction](#correcting-a-recording-exported-with-a-reversed-sign) instead.

**Apply antialiasing to traces**
- `On`: Traces are drawn using the browser's WebGL antialiasing. Due to technical limitations the traces can only be drawn at 1px thickness. Antialiasing can improve perceived contrast between the trace and background on high-density displays.
- `Off`: Traces are drawn without antialising applied (default).

In a browser that gives out no WebGL context the traces are drawn on a 2D canvas, and the viewer says so once. Drawing is then slower, most noticeably while scrolling, and this setting changes nothing, since a 2D canvas always smooths its lines.

**How EEG traces are drawn** (`eeg.plotRenderer`)
- `WebGL`: Traces are drawn by the graphics processor, one pixel wide (default). This is the choice that falls back to the 2D canvas where the browser gives out no WebGL context.
- `2D canvas`: Traces are drawn on a 2D canvas, which is slower and can draw a trace of any width.

**Width of the EEG traces** (`eeg.trace.width`)

The width of a trace in pixels, from 0.5 to 5 in steps of 0.5. It can be set while the traces are drawn on the 2D canvas, and is one pixel otherwise.

**Draw no more of a signal than the screen can show** (`eeg.downsampleToPixels`)
- `On`: Where a trace has more than two samples per screen pixel, each pixel column is drawn as the lowest and the highest value that fall on it. Peaks stay visible and the sample values that tools and cursors read are not changed. Long pages and recordings with a high sampling rate scroll faster.
- `Off`: Every sample is drawn, or every *n*th sample of a recording sampled at 1000 Hz or more (default).

#### Montage, navigator and trend options

- **Default montage** — the montage a new recording opens in (`eeg.defaultMontage`, *As recorded* by default). See [built-in setups and montages](#built-in-setups-and-montages).
- **Side order** — whether montages show the left side of the head first (the ACNS standard, default) or the right side first, `eeg.montageSideOrder` with the value `left` or `right`. It applies to every montage built from [channel groups](#channel-groups-and-side-order), the built-in montages included, and a change rebuilds the montages of every open recording.
- **Display time elapsed from the recording start** — the navigator's time format (on by default).
- **Open the trend strip when a recording is opened** (`eeg.trends.showStrip`, off by default) and the default trend type (`eeg.trends.defaultType`, aEEG by default). Only the selected trend is computed, so the default type also decides what a recording spends time calculating.

#### Color options and presets

Color of the three main signal modalities (EEG, EKG and EOG) can be set individually. For EEG, separate colors can be applied to signals on the right hemisphere, left hemisphere and midline.

Color presets have preconfigured options for commonly used signal color configurations.

#### Grid options

The EEG viewer supports individual display of a number of grid lines. For the time axis, there are `major` grid lines displayed every 1 second and `minor` grid lines for every 0.2 seconds (or 5 per second). For the voltage axis there is an `isoelectric` line displayed at zero voltage level of each channel. In addition to hiding or displaying these lines, both the thickness and color of each line can be configured.

## Correcting a recording exported with a reversed sign

Some recordings are written out with the phase of every signal inverted. This is a property of the file rather than a display preference, so it is corrected in the signal data: `Display > Invert signal polarity` negates every sample as it is read, and a checkmark on the entry shows when a recording is being read that way.

Because the correction applies to the data, everything downstream follows it — the plotted traces, the analysis tools, montage derivations, trends, and any computation reading the signals. Toggling it discards the samples already cached and reads them again, so the view refills before it redraws.

The correction is available for every signal format the application can read, and it is not remembered between sessions: a recording opened again is read as stored until the correction is applied to it again.

## Recording, setup, and montage hierarchy

Understanding how the EEG module organises signal data helps when configuring custom electrode setups or deploying the module programmatically.

```
EegRecording
  ├── EegSetup[]            one or more electrode position maps
  │     └── SetupChannel[]  source channels mapped to electrode positions
  └── EegMontage[]          one or more display derivations
        └── EegMontageChannel[]  active minus reference arithmetic per channel
```

**Recording** — the top-level resource. Contains the raw signal data as recorded in the file and holds all setups and montages.

**Setup** — maps the raw file channels to named electrode positions (e.g. 10-20 system). A setup defines which physical channels exist and how they relate to standard electrode names. When a setup is applied to a recording, each file channel label is matched against the setup's channel name patterns. Multiple setups can be registered (e.g. one for 10-20, one for 10-10) and switched at runtime.

**Montage** — defines the displayed derivation. Each montage channel has an *active* electrode and an optional *reference* (or list of references for average reference). The montage worker computes `active − reference` arithmetic, applies filtering, and returns the derived signals. Multiple montages can be registered per setup (e.g. double banana, average reference, Laplacian).

Setting an active montage automatically stops signal caching from the previous montage, updates filters in the worker, and triggers a redraw.

## Built-in setups and montages

The following are included out of the box and loaded automatically when a recording is opened:

**Setups:**
- `default:10-20` — labelled *Default IFCN-25*: the 19 electrodes of the 10-20 system, the inferior chain (F9/F10, T9/T10, P9/P10), FT9/FT10 and TP9/TP10, and the polygraphic channels the module recognises. FT9/FT10 and TP9/TP10 are positions of their own, matched because clinical recordings commonly carry them in place of or beside the IFCN chain; the as-recorded and average-reference montages show all five inferior electrodes of a side as one group in front-to-back order. Electrodes a recording does not carry go unmatched, so the same setup serves a plain 10-20 record and an extended one, and the montages built over it reduce to their traditional 10-20 form. The `name` still reads `default:10-20` — it keys `defaultMontages`, every montage identifier and every host that injects against it, so it is left alone until the setup is reworked properly.
- `default:10-10` — labelled *Default 10-10*: the 74 electrodes of the 10-10 system, including the AF, FC, CP and PO rows, the full midline chain and the earlobe references, for a recording whose montages reach past the 19 electrodes of the 10-20 system. It ships with an as-recorded montage only; the derived montages of the larger array are not bundled.

  **This setup is registered but not selected by default.** The EEG module setting `eeg.defaultSetups` names the 10-20 setup alone, because giving every recording 74 electrodes of channel matching it may have no signals for is a cost a deployment should choose. A deployment with a high-density array adds `'default:10-10'` to that list. The order is the order they are registered in, and the first one becomes the recording's canonical setup.

**Default montages**, listed in `defaultMontages` and added to every recording:
- `rec` — As recorded: source channels only, no re-referencing
- `avg` — Average reference (active electrode included in the average)
- `lon` — Double banana (longitudinal bipolar)
- `trv` — Transverse bipolar

**Extra montages**, shipped with the module and added after the defaults:
- `cz-ref` — Cz reference
- `laplacian` — source density (small Laplacian)

These are textbook derivations any deployment might want. A montage that belongs to one deployment goes in that deployment's own configuration instead — see [Custom setups and montages](#custom-setups-and-montages) below.

The name in each list is the montage's own name, not its full identifier: a montage is registered as `<setup>:<name>` (`default:10-20:laplacian`), and the `eeg.defaultMontage` setting is matched against the trailing segment. Keying the setting by name rather than by position is deliberate — the set of montages available to a deployment changes, and a stored preference has to keep pointing at the same montage when it does. The default-montage dropdown in the settings view is built at render time from the default montages, the module's own extras and anything the host injected, so a montage added by either route appears there without a code change.

`EegRecording.montagesReady` turns true once initial setup has added every montage the recording makes for itself, just before the `INITIAL_SETUP` 'after' event, and is never reset. Wait on it rather than counting montages against `defaultMontages`: a recording subclass decides which montages it makes, as the [PSG module](docs/psg-module) replaces the 10-20 defaults with montages of its own, so the count cannot be derived from the settings.

## Custom setups and montages

Deployment-specific electrode layouts and montage definitions can be injected via the module configuration. They are applied to every recording that is opened, without modifying core module code.

The EEG module configuration (`EegModuleConfiguration`) is given in the launch configuration under `modules.eeg`, and the interface's EEG module applies it with its `applyConfiguration` method when the interface loads its modules:

```ts
await createEpicurrentsApp({
    modules: {
        eeg: {
            extraSetups: [
                { name: 'my-clinic-cap', channels: [ /* channel definitions */ ] },
            ],
            extraMontages: {
                'default:10-20': [
                    { name: 'cz-reference', label: 'Cz ref', /* ... */ },
                    '/montages/laplacian-extended.json',  // URL to a JSON file
                ],
            },
        },
    },
}, register)
```

`modules.eeg` can also be a URL, in which case the whole configuration is fetched from that JSON document. Montage and setup entries given as URLs are fetched as the configuration is applied, resolved against the asset path. The examples further down this page show only the `modules.eeg` object.

Injected montages are added to a recording before its channel layout is applied and before `eeg.defaultMontage` is resolved, so they behave like the built-in ones: they are laid out with the user's spacing settings, and one of them can be the deployment's default montage. (Cascade montages are the exception — they are added after the layout pass on purpose, because a cascade stacks N rows of a single channel and computes its own equidistant offsets that a group layout would overwrite.)

A recording lists its montages in a fixed order: the default montages, then the module's own extras, then the injected ones. The montage hotkeys 1–4 select the first four of that list by position, so an injected montage never takes the key of a default one. To replace a default montage and keep it on its key, change its entry in `eeg.defaultMontages` instead: an entry `[name, label]` may give a montage template as a third item, which is used in place of the module's template of that name. The template goes by the entry's name, whatever its own `name` says, so a montage built on that name as its base is built on the replacement. The setting is read when a recording opens, so set it after the app is created and before the first recording opens:

```ts
const app = await createEpicurrentsApp({ /* ... */ })
app.runtime.SETTINGS.setFieldValue('eeg.defaultMontages.default:10-20', [
    ['rec', 'As recorded'],
    ['avg', 'Average reference', myAverageTemplate],
    ['lon', 'Double banana'],
    ['trv', 'Transverse'],
])
```

Keeping the name of the montage it replaces also keeps a user's saved default montage pointing at the replacement.

## Channel groups and side order

A montage template can be written as named groups of channel derivations rather than as one list of channels. The montage's channel order and layout are then derived from the groups, in the side order the reader has chosen, and the reader can show and hide groups while reading. The built-in montages are written this way; a template with a `channels` list and a numeric `layout` is also accepted.

```json
{
    "name": "lon",
    "label": "Longitudinal",
    "description": ["Longitudinal bipolar (double banana) montage"],
    "electrodes": ["fp1", "f7", "t7", "fp2", "f8", "t8", "fz", "cz"],
    "groups": [
        { "name": "temporal", "label": "Temporal chain", "laterality": "s", "channels": [
            { "name": "fp1-f7", "label": "Fp1-F7", "active": "fp1", "reference": ["f7"], "modality": "eeg", "laterality": "s", "unit": "uV" },
            { "name": "f7-t7", "label": "F7-T7", "active": "f7", "reference": ["t7"], "modality": "eeg", "laterality": "s", "unit": "uV" }
        ] },
        { "name": "temporal", "label": "Temporal chain", "laterality": "d", "channels": [
            { "name": "fp2-f8", "label": "Fp2-F8", "active": "fp2", "reference": ["f8"], "modality": "eeg", "laterality": "d", "unit": "uV" },
            { "name": "f8-t8", "label": "F8-T8", "active": "f8", "reference": ["t8"], "modality": "eeg", "laterality": "d", "unit": "uV" }
        ] },
        { "name": "midline", "label": "Midline chain", "laterality": "z", "channels": [
            { "name": "fz-cz", "label": "Fz-Cz", "active": "fz", "reference": ["cz"], "modality": "eeg", "laterality": "z", "unit": "uV" }
        ] }
    ],
    "layout": ["temporal", "midline"],
    "reference": { "common": false, "description": "longitudinal adjacent", "label": "", "type": "measured electrode", "unit": "uV" }
}
```

| Group property | Type | Description |
|---|---|---|
| `name` | `string` | Name of the group. A left (`s`) and a right (`d`) group sharing a name are a homologous pair; any other name is unique within the template. |
| `laterality` | `'s' \| 'd' \| 'z' \| ''` | Side of the head: left, right, midline, or none (a polygraphic group, an sEEG shaft). |
| `channels` | `array` | The derivations of the group, written in the order they are shown when the left side comes first. |
| `label` | `string` | Label of the group in the list of groups; the name if omitted. |
| `height` | `number` | Relative height of each channel of the group, as `groupHeights` in a flat template. |
| `crossing` | `true` | The group is one chain crossing the midline, such as a transverse row, written from left to right. Requires `laterality: 'z'`. |

**Pairs.** Channel *i* of one side of a pair is the contralateral channel of channel *i* of the other, so the two sides list their channels in the same order and in the same number. A pair whose sides differ in length is shown, but not paired.

**Layout.** `layout` lists the groups in display order. A name places a group, or both sides of a pair in the active side order. An entry object places one side of a pair on its own, which is how a midline group is put between the two sides:

```json
"layout": [
    { "name": "hemisphere", "primary": true },
    "midline",
    { "name": "hemisphere", "secondary": true }
]
```

`primary` places the side that comes first in the reader's side order and `secondary` the side that comes second, so this layout reads left, midline, right in left-first order and right, midline, left in right-first order. `laterality: 's'` or `'d'` places that side whatever the order. A template with no layout shows its groups in declaration order, and a group the layout leaves out is appended with a warning. A group whose channels are all of the `meta` modality, such as the annotation channel, is never drawn and needs no place in the layout.

**Alternating pairs.** `"homologous": "alternate"` on the template interleaves the channels of the two sides of a pair into one group — Fp1, Fp2, F3, F4 — instead of showing one side after the other. The bundled 10-10 montage is written this way.

**Crossing chains.** In right-first order a crossing group is shown from right to left: its derivations in reverse order, each with its active and reference electrode swapped, so that F7-Fp1, Fp1-Fp2, Fp2-F8 becomes F8-Fp2, Fp2-Fp1, Fp1-F7. The swap inverts the polarity of each trace, as the convention intends. Each derivation of a crossing group has one reference electrode and a name and a label of the form `A-B`; a group that does not is shown as written.

**Base montages.** A recording with many channels declares its groups once, in a base template, and builds montages by selecting groups of it. A template naming a `base` has no groups of its own, and its layout is the selection: only the groups it places are shown.

```json
{ "name": "frontal", "label": "Frontal", "base": "gradiometer-areas",
  "layout": [{ "name": "frontal", "primary": true }, "frontal-midline", { "name": "frontal", "secondary": true }] }
```

The base is looked up among the templates of the same setup that the recording has been given before, then among the setup's built-in montages, so an injected montage can name one of those or one listed before it in `extraMontages`. A base may not name a base of its own. The MEG module builds its regional montages this way from one base listing every gradiometer by area and side, and registers the base without showing it as a montage.

**Showing and hiding groups.** A montage built from groups lists them in `BiosignalMontage.groups`, each with its name, side, label and whether it is shown. `setGroupEnabled(name, enabled, laterality?)` shows or hides a group, or one side of a pair, and `resetGroups()` shows every group again; both rebuild the montage's channels and leave its filters and sensitivity as they were. Only a group the montage's layout places can be shown. The choice lasts as long as the recording is open. The EEG viewer offers this as the *channel groups* sidebar, and the EEG runtime module accepts the same change as the properties `montage-group` (`{ name, enabled, laterality? }`) and `reset-montage-groups` (`true`).

> **Note:** a montage is not rebuilt while `precacheMontages` is on, because its precached output is laid out for the channels it was set up with. The side order and the hidden groups are then left as they were.

## References

A derivation's `reference` is either a list of electrodes or an object saying what the reference is meant to be.

| Reference | Meaning |
|---|---|
| `[]` | The recording reference: the signal as it was recorded. |
| `["f7"]` | A bipolar derivation against another electrode. |
| `["f3", "p3", ["t7", 2]]` | The mean of the listed electrodes. An electrode given as `[name, weight]` weighs that much in the mean. |
| `{ "type": "average" }` | The montage's common average. `exclude` lists electrodes to leave out of this derivation's average, and `excludeActive: true` leaves out the derivation's own active electrode. |
| `{ "type": "local", "electrodes": [...] }` | An individual average over the listed neighbours, such as a Laplacian, in the same list form as above. |

The common average is computed over the template's `averageReference.electrodes`, with their `weights` where given, or by default over the active electrodes of the derivations referenced to it. The bundled average montage lists the nineteen 10-20 electrodes there, so its subtemporal derivations are referenced to them without being part of the average:

```json
"averageReference": { "electrodes": ["fp1", "f3", "c3", "p3", "f7", "t7", "p7", "o1", "fp2", "f4", "c4", "p4", "f8", "t8", "p8", "o2", "fz", "cz", "pz"] },
"groups": [
    { "name": "hemisphere", "laterality": "s", "channels": [
        { "name": "fp1-avg", "label": "Fp1-AVG", "active": "fp1", "reference": { "type": "average" }, "modality": "eeg", "laterality": "s", "unit": "uV" }
    ] }
]
```

A reference is the weighted mean of its electrodes: the weighted sum divided by the sum of the weights, so weights only set the shares of the electrodes, and a single reference electrode is taken as it is whatever its weight. Weights must be positive. An electrode the recording lacks is left out of the mean.

`BiosignalMontage.averageElectrodes` lists the electrodes of a montage's common average, and `setAverageExclusions(electrodes)` leaves electrodes out of it for as long as the recording is open, without changing the template, which is how a bad electrode in one recording is handled. An empty list puts every electrode back.

## User montages

Montages a user makes in the [montage editor](docs/eeg-module/eeg-viewer#montage-editor) are given to a recording with `EegRecording.setUserMontages`, which takes the whole list each time: a montage that is not in it any more is removed, a changed one is rebuilt in place, and one for a setup the recording does not have is left out. Each template is checked with core's `validateMontageTemplate` before it is used, since it comes from the user's storage, and is rebuilt from the fields a template has; what was wrong is returned by montage name. A user montage is named `user:<id>` (`EegRecording.USER_MONTAGE_PREFIX`), so it never takes the place of a built-in montage. `setDraftMontage` shows a montage being edited as the montage `EegRecording.DRAFT_MONTAGE`, and the draft takes each new template in place, without a new worker.

The interface keeps the montages in the browser, and on the account as well when the host sets [`app.userMontagesBackend`](docs/implementation#user-montages-backend).

## Group heights and per-channel display

A flat montage template lays its channels out in groups through `layout`, the number of channels in each group; a template written as [channel groups](#channel-groups-and-side-order) gives a group's height as its `height`. Two further options let a montage that mixes signal types draw each type the way it is read.

**Group heights.** `groupHeights` gives each channel of a group a relative height, one entry per `layout` group. A channel in a group of height 2 takes twice the room of a channel in a group of height 1; a missing, zero or negative entry is 1, so a montage without the option lays out as before. The weight is per channel, so a group missing some of its channels on a given recording shrinks rather than spreading the rest over its share. The same option is accepted by `ConfigChannelLayout` and by `calculateSignalOffsets` in core, and a montage keeps its heights with its saved layout when the layout is reapplied with new spacing settings.

```json
{
    "name": "staging",
    "label": "Sleep staging",
    "layout": [6, 2, 1, 1],
    "groupHeights": [2, 1.5, 0.5, 1],
    "channels": [ ... ]
}
```

**Per-channel display.** A template channel may carry display settings of its own, which `mapMontageChannels` copies onto the montage channel:

| Property | Type | Description |
|---|---|---|
| `sensitivity` | `number` | Sensitivity per cm, independent of the recording's sensitivity. For a channel whose range has nothing to do with the main signal's, such as nasal pressure beside EEG. |
| `displayRange` | `[number, number]` | The values at the bottom and the top of the channel's band. The trace is scaled so the range fills the band, in place of a sensitivity. For a channel read against a fixed scale, such as SpO2 between 50 and 100 %, or one not centred on its isoelectric line. |
| `highpassFilter`, `lowpassFilter`, `notchFilter` | `number` | Filters in Hz that replace the recording's for this channel; zero switches the filter off. |
| `polarity` | `-1 \| 0 \| 1` | Display polarity of the channel, if not the recording's default. |

Both `sensitivity` and `displayRange` are in the unit the viewer reads the signal in, which is the file's unit after the recording's signal scaling: volts for a channel recorded in µV or mV, so an SpO2 channel in `%` takes `[50, 100]` as it stands.

A channel with a display range is drawn by the range alone: the sensitivity control, the channel's scale and the display polarity do not affect it, since the range already names its bottom and top. The range is also available on the montage channel at runtime as `BiosignalChannel.displayRange` (null for a channel drawn by sensitivity); a range whose two values are equal is refused.

> **Note:** a range-mode trace is not clipped to its band. A value outside the range is drawn past the band's edge, over the neighbouring channels.

## Default filters

The filters a recording opens with can be set per deployment, in Hz. Each key replaces the default of the matching filter control, and an omitted key keeps the built-in default (0.3 Hz highpass, 70 Hz lowpass, notch off):

```ts
// modules.eeg
{
    filters: {
        highpass: 0.16,
        lowpass: 70,
        notch: 50,
    },
}
```

- The recording's filters apply to its EEG, EOG and EKG channels, all three to each. Other polygraphic channels, EMG and respiration among them, take none of them and are filtered only by a filter set on the channel itself. The module setting `filterChannelTypes` names, per channel type, which of the recording's filters it takes.
- `0` turns a filter off, so a deployment can disable a filter that is on by default.
- A negative or non-numeric value is ignored with a warning, and that filter keeps its built-in default.
- A frequency that is not among the control's predefined options is still applied, for a research protocol that calls for one. The filter dropdown lists it as **Custom** at its place in frequency order, and it stays selectable after the user has switched to another value.
- Use `filters.notch` only when `eeg.notchDefaultFrequency` is not set. With that setting the notch control is an on/off toggle for its frequency rather than a dropdown, and the toggle shows as on only when the recording's notch matches that frequency, so a configured notch at any other frequency is applied but displayed as off.

## Trend derivations

The [trend strip](docs/eeg-module/eeg-viewer#trend-strip) computes its values over derivations resolved against the recording's setup, and the defaults name 10-20 electrodes. A deployment with a different electrode array — a sub-hairline array, an intracranial grid — must declare its own, or the affected trends are silently skipped and the strip stays empty.

The aEEG, ratio and spectrogram trends each build one trend per entry in a derivation list, and pdBSI averages an index over a list of homologous electrode pairs. `aeeg.derivations` doubles as the fallback for the other two, so an array where all three read the same signal declares it once:

```ts
// modules.eeg
{
    aeeg: {
        derivations: [
            {
                id: 'left',
                label: 'Left',
                color: [0.20, 0.45, 0.85, 0.85],
                candidates: [
                    { source: 'C3', reference: 'P3' },
                    { source: 'C3', reference: '' },
                ],
            },
            // ... one entry per trend slot, conventionally one per hemisphere
        ],
    },
    // Optional: only when a trend should not share the aEEG derivations.
    ratio: {
        derivations: [ /* same shape as aeeg.derivations */ ],
    },
    spectrogram: {
        derivations: [ /* same shape as aeeg.derivations */ ],
    },
    pdbsi: {
        pairs: [
            { left: 'Fp1', right: 'Fp2' },
            { left: 'F7', right: 'F8' },
        ],
    },
    trends: {
        pdbsi: { epochLength: 2, band: [1, 4] },
    },
}
```

- `candidates` are tried in order and the first one that resolves wins, so a list can cover several electrode arrays at once. Each entry resolves by three strategies in turn: an empty `reference` matches the named channel on its own; otherwise a single channel named like the pair is tried — in either direction, so both `'c3-p3'` and `'p3-c3'` resolve, since the amplitude trends rectify — and then the two electrodes individually, with the subtraction applied at compute time. Electrode names are matched whole and case-insensitively, so `C3` is never served by a channel named `C3A2`.
- Splitting `ratio` or `spectrogram` off is worth it where the trends want different signals. aEEG measures amplitude, so it wants the widest bipolar span the array offers, while a band-ratio index computed against a common average reference is usually taken from a single electrode (an empty `reference`).
- `pairs` whose left or right electrode is missing from the setup are skipped individually, both sides together: an index over homologous pairs cannot use half of one. A partially-resolving list computes over the pairs that did resolve, so an incomplete list is a silent narrowing rather than an error — declare every pair the array actually carries. Where no pair resolves at all, the trend is not created and the strip simply has no symmetry index in it.
- `trends` holds the per-type math knobs (epoch length, frequency bands, referencing). It merges per trend type over the defaults, so naming one knob leaves the rest of that type's defaults in place.
- `trends.spectrogram` also takes the two settings for how the spectrogram is drawn: `mode`, either `'proportion'` (the default) or `'power'`, and `relativeToBackground`, which is `false` by default and when `true` draws each bin relative to the background fitted to its epoch instead of weighted by its frequency. Neither changes what is computed, so switching them redraws the trend without computing it again.
- **Epoch length is derived from the recording unless you name it.** Every type ships `epochLength: 0`, which asks for a length scaled to the recording being viewed: 2 s for a routine EEG, 5 s past 45 minutes, 10 s past an hour and a half, and beyond about five and a half hours a length that keeps the epoch count near 2000 however long the recording runs. A short excerpt is summarised finely and a multi-day recording coarsely, with nothing to configure. Writing a non-zero `epochLength` — as the `pdbsi` block above does — pins that length for every recording instead, and the derivation never overrides it. Two seconds is the floor of the derivation, because EEG activity worth seeing on a trend routinely lasts longer than a second and a shorter epoch would split such an event across two of them; the ladder itself is `epochScaling` on the same block, should a deployment want different bands.

## Scalp topography

The [voltage field topogram](docs/eeg-module/analysis-tools#voltage-field-topogram) is computed in the module itself. Nothing about it needs the Pyodide service, and a frame costs one matrix-vector product and a colour ramp, which is what lets the map follow the cursor directly instead of trailing it behind a debounce.

Two independent paths back the two views:

- **`EegTopogram`** builds a spherical-spline interpolation operator at runtime, for any electrode set, from a bundled position table covering the 10-20, 10-10 and 10-05 systems. The operator depends only on the electrode positions, so it is built once per montage and reused for every frame. Positions are matched case-insensitively and the pre-1991 temporal names (T3/T4/T5/T6) resolve to their modern equivalents.
- **`EegSurfaceFieldMap`** evaluates `field = mapping @ data` against a matrix computed offline against an anatomical scalp mesh. That matrix is a pseudo-inverse over a whole channel set, so columns cannot be dropped to serve a subset: a map serves exactly the electrode array it was baked for. Two are bundled — the classic 19-electrode 10-20 array and the IFCN standardised array, which adds F9/F10, T9/T10 and P9/P10 — and `EegSurfaceFieldMap.forLabels` picks the richest one a recording can feed, matching electrodes by resolved position rather than by name.

The two views therefore disagree slightly on purpose: one interpolates over a sphere fitted to the electrodes, the other onto an averaged anatomical scalp. Both are seeded from the same sphere origin and share a colour ramp and contour formula, so a feature that moves in one moves correspondingly in the other, but the anatomy shifts maxima by a few millimetres relative to the sphere and spreads the surrounding field differently.

Both paths agree with MNE-Python's own interpolation to about `1e-7` relative on identical input, which the tooling in the package's `tools/topography/` verifies against MNE directly rather than against a stored fixture. Baking a map for a new electrode array is done with the same tooling; its README covers the procedure and the pitfalls.

Adding a surface map is worth it only for arrays that recur across recordings. A dense array is better served by the 2D view, which builds its operator at runtime for any montage — a baked map costs roughly `vertices × channels × 4` bytes in the bundle, which is around 230 KiB for 19 channels and would approach 700 KiB for a full 10-10 array.

> **Third-party material:** the baked assets are not original work of this project. The mapping matrices are computed with MNE-Python (BSD-3-Clause), and the mesh is a modified version of the FreeSurfer fsaverage head surface, under a licence that is not OSI-approved and that requires its text to accompany copies. The package ships `NOTICE` and `licenses/` with the terms, and each generated asset repeats its own provenance internally. Anything that redistributes a built application carries the mesh, and these conditions, with it.

## Cascade montages

A *cascade montage* is a special-purpose view that takes one source channel and renders it as N vertically stacked rows. Each row covers a fixed `pageLength` seconds, so the visible reach across the whole stack is `rowCount * pageLength` and a page-turn advances by the full reach — successive screens do not overlap. The intended use case is fast visual scanning of a single polygraphic signal (EKG, breathing, EMG, EOG) where the user would otherwise have to page through dozens of regular pages to cover the same duration.

Cascade montages are registered against a setup (the same way as regular montages) and ship as part of the EEG module configuration:

```ts
// modules.eeg
{
    cascadeMontages: {
        'default:10-20': [
            {
                id: 'ekg',
                label: 'EKG cascade',
                candidates: ['EKG', 'ECG', 'EKG1'],
                rowCount: 15,
                pageLength: 10,
                sensitivity: 100,
                highpass: 0.5,
                lowpass: 40,
                notch: 50,
            },
        ],
    },
}
```

Per-entry fields:
- `id` — stable identifier; the resulting montage's name is `cascade:<id>`.
- `label` — display name shown in the montage selector.
- `candidates` — source channel labels tried in priority order against the keyed setup. The first label that matches a channel name in that setup wins. An entry whose candidates do not resolve is silently skipped.
- `rowCount` — number of stacked rows (typical scanning ranges from 10 to 15).
- `pageLength` — seconds displayed per row. Becomes the montage's own `pageLength` while it is active.
- `sensitivity`, `highpass`, `lowpass`, `notch` — optional initial display state. Cascade montages own their own state independently from the recording's regular montages: changes the user makes while a cascade is active land on the cascade, and the regular montage settings are preserved and reapplied on switch.

The cascade configuration mirrors the `extraMontages` shape (setup name → list of entries) so the same configuration file or inline object covers both.

## Annotation event filtering

EDF+ files often contain annotation labels that are specific to the recording system — internal event markers, status codes, or vendor-specific strings that are not meaningful to the end user. Two EEG module settings, `eeg.events.ignorePatterns` and `eeg.events.convertPatterns`, handle these before they reach the UI. They are fields of the module's settings rather than of the `modules.eeg` configuration:

**`ignorePatterns`** — a list of regular expressions, as strings. Any annotation label matching one of them is silently discarded. Useful for suppressing recording-system internal events.

**`convertPatterns`** — a list of `[pattern, replacement]` pairs, where `pattern` is a regular expression string and `replacement` names the event properties to write. An annotation whose label matches is kept and rewritten rather than discarded, which is what normalises a vendor's event codes into clinical terminology.

```ts
// The eeg.events settings value
{
    ignorePatterns: ['^\\$', '^Recording (start|end)$'],
    convertPatterns: [
        ['^PHOTIC (\\d+)$', {
            label: 'Photic stimulation $1 Hz',
            class: 'activation',
            channels: [],
            priority: 0,
            text: '',
            type: 'event',
        }],
    ],
}
```

Four things about the rewrite are worth knowing before writing one:

- **The label is rewritten through the pattern**, so a capture group is available in the replacement label — `$1` above carries the stimulation frequency across.
- **Every matching pattern is applied, not just the first**, and each sees the result of the one before it. A label can describe more than one thing worth normalising.
- **A replacement clears the properties it omits.** `channels`, `class`, `priority`, `text` and `type` are written unconditionally, so a rule that names only a label blanks the other five; the example states all of them for that reason. The annotator is the exception and is kept when the rule does not name one, since relabelling an annotation does not change who made it.
- **An ignored annotation is never converted.** Ignoring is checked first, so the two lists cannot both act on one annotation.

Both are set via the EEG module settings object and take effect on every recording loaded while those settings are active.
