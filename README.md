Morant Bay High School — Connected School Portal


Connected pages
- home.html`: public home page
- about.html`: school information
- contact.html`: contact page with a front-end demonstration form
- login.html`: one shared portal login
- admin/admin.html`: administrator student registry
- portal/instructor.html`: instructor workflow and grade/report tools
- portal/finance.html`: finance ledger, payments and reports

Accounts
- Administrator — `admin01` / `Admin@2026`
- Teacher — `teacher01` / `Teach@2026`
- Finance — `finance01` / `Finance@2026`

The read-only viewer option was removed because none of the supplied ZIP folders contained a viewer dashboard. Every link to the Administrator, Instructor, or Finance workspace now returns to the shared login page. The link preselects the requested role, and the user must enter the matching credentials again before the workspace opens.

Shared files and records
All CSS files are in `css/`. All JavaScript files are in `js/`

The administrator, instructor and finance modules use the same `PortalData` collections in browser localStorage. Student IDs and names are shared across registration, grade entry and financial records. Removing a student also removes that student's linked grade, fee and payment demo records.

Group names and role labels
- Student 1: Rennals Forrest
- Student 2: Dominic Cox
- Student 3: Carissa Williams
- Student 4 and 5: Michaelan Davis


W3Schools references used
- HTML semantic elements: https://www.w3schools.com/html/html5_semantic_elements.asp
- HTML forms: https://www.w3schools.com/html/html_forms.asp
- CSS Grid: https://www.w3schools.com/css/css_grid.asp
- CSS Flexbox: https://www.w3schools.com/css/css3_flexbox.asp
- CSS media queries: https://www.w3schools.com/css/css3_mediaqueries.asp
- JavaScript arrays: https://www.w3schools.com/js/js_arrays.asp
- JavaScript objects: https://www.w3schools.com/js/js_objects.asp
- JavaScript events: https://www.w3schools.com/js/js_events.asp
- JavaScript HTML DOM: https://www.w3schools.com/js/js_htmldom.asp
- JavaScript localStorage: https://www.w3schools.com/jsref/prop_win_localstorage.asp
- JavaScript JSON: https://www.w3schools.com/js/js_json.asp