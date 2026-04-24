---
name: verify-work
description: Verify work by running bash commands to test, validate, and check results
---

When verifying your work, always:

1. **Run application with docker**: Run application with docker compose
2. **Make migrations**: If there is a migartion requiered then create it and apply
3. **Send request to newly created view**: Send request via curl to newly created view.
5. **Validate response**: Validate response.
4. **Read logs of docker container if needed**: Read logs of docker container.
6. **Report results**: Show the output and explain what passed or failed

Use bash commands to:
- Run application: `dc up -d`
- To read logs: `dc logs -n 100 backend`
- To send requests: `!.claude/skills/verify-work/scripts/send_request.py <args>`
- Validate response

**Login (saves token for subsequent requests):**
```
!/path/to/send_request.py login <email> <password>
```

**GET request (uses saved token):**
```
!/path/to/send_request.py GET /protected/api/mobile/v0/donation/history/
```

**POST with JSON body:**
```
!/path/to/send_request.py POST /protected/api/mobile/v0/donation/ '{"receiver_id":"<uuid>","currency":"KZT","amount":"100"}'
```

**With explicit token:**
```
!/path/to/send_request.py GET /protected/api/mobile/v0/donation/history/ --token eyJ...
```

**Via Kong gateway (port 3000) instead of backend directly (port 8000):**
```
API_BASE_URL=http://localhost:3000 !/path/to/send_request.py GET /protected/api/mobile/v0/donation/history/
```

### Common endpoints
- Login: `POST /public/api/mobile/v0/auth/email/login/`  body: `{"email":"...","password":"..."}`
- Donations: `POST /protected/api/mobile/v0/donation/`  body: `{"receiver_id":"<uuid>","currency":"KZT","amount":"100"}`
- Donation history: `GET /protected/api/mobile/v0/donation/history/`
- Stream donations: `GET /protected/api/mobile/v0/streams/<stream_id>/donations/`

Always show the command output so the user can see what was verified.
