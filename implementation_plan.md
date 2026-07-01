#### [MODIFY] client/src/App.jsx
Register the `/notifications` route.

## Verification Plan

### Automated Verification
- Verify the DB schema structure and required fields.
- Validate the new `/api/v1/notifications` endpoints work as expected.

### Manual Verification
- Log in and verify the Notification Bell appears in the Navbar.
- Trigger an event (like a Scan completion or new User joining the Workspace) and verify a real-time notification drops in.
- Click the notification in the dropdown to mark it as read.
- Navigate to the Notification Center page and verify filtering/clearing works.
