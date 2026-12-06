XC FLEET LOOKUP

Standalone, offline-capable CrossCountry rolling-stock lookup PWA.

Contents:
- index.html: app interface
- app.js: search and formation display
- fleet-register-seed.json: fleet data copied from fleet-register-seed.json in ShiftXCDiary PWA v1.3.472
- manifest.json and service-worker.js: install/offline support

Dataset summary: 70 units (34 Class 220 and 36 Class 221), 312 vehicle records.
Class 220 records are marked reference formations based on the source app notes. Class 221 records are marked provisional in the source data. The app preserves these status labels and notes. This is not a live fleet feed; verify current formations and vehicle swaps before operational use.

To use: extract the ZIP and host the folder on HTTPS (e.g. GitHub Pages). Open index.html; after first load, the service worker caches the app for offline use. Install from the browser menu where supported.


Version 2.7 updates:
- Shop catering reference now lists the actual 607xx vehicle number(s) in the selected unit.
- Large luggage storage reference now lists the actual 603xx vehicle number(s) in the selected unit.
- Unit notes display as readable text with an Edit notes button; empty units show 'No notes about this unit'.


Version 2.8 updates:
- Added a guided Add a unit form with six-digit validation, class selection and automatic default vehicle count.
- Added a Remove a unit selector with a clear confirmation step.
- Removing a unit also removes its vehicle entries and unit/vehicle notes from local storage.
- Unit selectors refresh after adding, removing or importing fleet data.


Version 3.0 fleet defaults:
- Units 221107–221118 default to Shop service and Old XC livery.
- All other units default to Trolley service.
- Existing locally saved fleet records receive this default mapping once on first launch after update.
- Newly added units receive the matching defaults automatically.
- Users can still change catering and livery manually.


Version 3.1 updates:
- Replaced the top-right save shortcut with a refresh button.
- Removed redundant Save unit details button; unit catering and livery settings autosave.
- Changed Catering style to Catering type and made Trolley service / Shop service mutually exclusive radio choices.
- Coach B, C and D are labelled (MS) Motor standard; existing local fleet data receives a one-time migration.
- Backup export remains available in Settings.
