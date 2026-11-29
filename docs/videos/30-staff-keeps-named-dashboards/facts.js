// Recorded by shots.ts from the running system. Do not edit.
window.FILM_FACTS = {
 "web": "localhost:4330",
 "api": "localhost:5230",
 "first": {
  "path": "/dashboards/dsh_2nrgtq5dztj7",
  "heading": "My dashboard",
  "badge": "Default",
  "switcher": "My dashboard · 1 dashboard",
  "cards": 9
 },
 "newDialog": {
  "title": "New dashboard",
  "description": "Make a dashboard for another view of the data.",
  "help": "1 to 60 characters. Only you see your dashboards.",
  "starts": [
   "Empty",
   "From the default layout"
  ],
  "actions": [
   "Cancel",
   "Create dashboard"
  ]
 },
 "createdEvents": {
  "path": "/dashboards/dsh_x6tmszkrke4s",
  "toast": {
   "title": "Dashboard created",
   "text": "Events desk is open. Add cards for what you watch."
  },
  "cards": 9,
  "switcher": "Events desk · 2 dashboards"
 },
 "createdEmpty": {
  "path": "/dashboards/dsh_r5cu3fcyqs6v",
  "toast": {
   "title": "Dashboard created",
   "text": "Sunday checks is open. Add cards for what you watch."
  },
  "empty": "This dashboard has no cards yet",
  "switcher": "Sunday checks · 3 dashboards"
 },
 "moreOnNew": [
  "New dashboard",
  "Rename",
  "Set as default",
  "Delete dashboard"
 ],
 "renameDialog": {
  "title": "Rename dashboard",
  "description": "Only you see this name.",
  "value": "Sunday checks",
  "actions": [
   "Cancel",
   "Save name"
  ]
 },
 "renamed": {
  "heading": "Sunday morning checks",
  "switcher": "Sunday morning checks · 3 dashboards",
  "toast": {
   "title": "Dashboard renamed",
   "text": "It is now called Sunday morning checks."
  }
 },
 "switcher": {
  "choices": [
   "My dashboard Default",
   "Events desk",
   "Sunday morning checks"
  ],
  "checked": "Sunday morning checks"
 },
 "back": {
  "from": "/dashboards/dsh_r5cu3fcyqs6v",
  "chosen": "/dashboards/dsh_x6tmszkrke4s",
  "afterBack": "/dashboards/dsh_r5cu3fcyqs6v"
 },
 "moreOnEvents": [
  "New dashboard",
  "Rename",
  "Set as default",
  "Delete dashboard"
 ],
 "setDefault": {
  "badge": "Default",
  "announcement": "Events desk is now your default dashboard"
 },
 "switcherAfterDefault": [
  "My dashboard",
  "Events desk Default",
  "Sunday morning checks"
 ],
 "moreOnDefault": [
  "New dashboard",
  "Rename",
  "Delete dashboard"
 ],
 "bareAddress": {
  "opened": "/dashboards/dsh_x6tmszkrke4s",
  "events": "/dashboards/dsh_x6tmszkrke4s"
 },
 "deleteDialog": {
  "title": "Delete My dashboard?",
  "description": "This can’t be undone.",
  "text": "Its 9 cards are deleted with it. Your other dashboards stay as they are.",
  "focused": "Cancel",
  "confirm": "Delete dashboard"
 },
 "deleted": {
  "path": "/dashboards/dsh_x6tmszkrke4s",
  "toast": {
   "title": "Dashboard deleted",
   "text": "My dashboard was deleted. Events desk is open."
  },
  "switcher": "Events desk · 2 dashboards"
 },
 "deleteEmpty": {
  "title": "Delete Sunday morning checks?",
  "text": "It has no cards. Your other dashboards stay as they are."
 },
 "only": {
  "switcher": "Events desk · 1 dashboard",
  "item": "Delete dashboard · Your only dashboard can’t be deleted",
  "disabled": "true",
  "dialogOpened": 0
 },
 "askedAnyway": {
  "request": "DELETE /admin/v1/dashboards/dsh_x6tmszkrke4s",
  "status": 409,
  "code": "last_dashboard"
 },
 "rows": [
  {
   "name": "Events desk",
   "default": true,
   "cards": 9
  }
 ]
};
