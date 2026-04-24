#!/usr/bin/env python3
"""
API request helper for the verify-work skill.
Sends authenticated HTTP requests to the game backend.

Usage:
  send_request.py login <email> <password>
  send_request.py <METHOD> <path> [body_json]
  send_request.py <METHOD> <path> [body_json] --token <jwt>

Token is saved/loaded from /tmp/game-backend-token.txt
Base URL defaults to http://localhost:8000 (override with API_BASE_URL env var)
"""
import argparse
import json
import os
import sys

import requests

BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8000")
TOKEN_FILE = "/tmp/game-backend-token.txt"

RESET  = "\033[0m"
BOLD   = "\033[1m"
DIM    = "\033[2m"
GREEN  = "\033[32m"
RED    = "\033[31m"
CYAN   = "\033[36m"
YELLOW = "\033[33m"


def c(text, *codes):
    return "".join(codes) + str(text) + RESET


def save_token(token: str):
    with open(TOKEN_FILE, "w") as f:
        f.write(token)
    print(c(f"  Token saved → {TOKEN_FILE}", DIM))


def load_token() -> str | None:
    if os.path.exists(TOKEN_FILE):
        content = open(TOKEN_FILE).read().strip()
        return content or None
    return None


def send(method: str, path: str, body=None, token: str | None = None):
    url = BASE_URL + path
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    print(c(f"\n→ {method.upper()} {url}", BOLD + CYAN))
    if token:
        print(c(f"  Authorization: Bearer {token[:24]}…", DIM))
    if body is not None:
        print(c(f"  Body: {json.dumps(body)}", DIM))

    try:
        resp = requests.request(
            method.upper(),
            url,
            json=body,
            headers=headers,
        )
    except requests.ConnectionError as e:
        print(c(f"\n✗ Connection error: {e}", BOLD + RED))
        print(c(f"  Is the server running at {BASE_URL}?", DIM))
        sys.exit(1)

    try:
        parsed = resp.json()
        pretty = json.dumps(parsed, indent=2, ensure_ascii=False)
    except Exception:
        parsed = resp.text
        pretty = parsed

    color = GREEN if resp.ok else RED
    print(c(f"\n← {resp.status_code} {resp.reason}", BOLD + color))
    print(pretty)
    return resp.status_code, parsed


def do_login(email: str, password: str) -> str | None:
    print(c("Logging in…", YELLOW))
    status, data = send(
        "POST",
        "/public/api/mobile/v0/auth/email/login/",
        body={"email": email, "password": password},
    )
    if status == 200 and isinstance(data, dict):
        token = data.get("access_token")
        if token:
            save_token(token)
            print(c("\n✓ Login successful — token saved.", BOLD + GREEN))
            return token
    print(c("✗ Login failed — no access_token in response.", RED))
    return None


def main():
    global BASE_URL
    parser = argparse.ArgumentParser(
        description="Send HTTP requests to the game backend API",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
examples:
  # login and save token
  %(prog)s login test@example.com mypassword

  # GET with saved token
  %(prog)s GET /protected/api/mobile/v0/donation/history/

  # POST with JSON body
  %(prog)s POST /protected/api/mobile/v0/donation/ '{"receiver_id":"<uuid>","currency":"KZT","amount":"100"}'

  # use a specific token
  %(prog)s GET /protected/api/mobile/v0/donation/history/ --token eyJ...

  # hit Kong gateway instead of backend directly
  API_BASE_URL=http://localhost:3000 %(prog)s GET /protected/api/mobile/v0/donation/history/
        """,
    )
    parser.add_argument("action",           help='HTTP method (GET, POST, PATCH, DELETE) or "login"')
    parser.add_argument("path_or_email",    nargs="?", help="URL path, or email address when action=login")
    parser.add_argument("body_or_password", nargs="?", help="JSON body string, or password when action=login")
    parser.add_argument("--token", "-t",    help="JWT Bearer token (overrides saved token)")
    parser.add_argument("--base-url",       default=BASE_URL, dest="base_url",
                        help=f"Base URL (default: {BASE_URL}, or set API_BASE_URL)")

    args = parser.parse_args()
    BASE_URL = args.base_url.rstrip("/")

    if args.action.lower() == "login":
        if not args.path_or_email or not args.body_or_password:
            parser.error("login requires <email> <password>")
        do_login(args.path_or_email, args.body_or_password)
        return

    method = args.action.upper()
    path = args.path_or_email
    if not path:
        parser.error(f"<path> is required for {method}")

    body = None
    if args.body_or_password:
        try:
            body = json.loads(args.body_or_password)
        except json.JSONDecodeError as e:
            print(c(f"Invalid JSON body: {e}", RED))
            sys.exit(1)

    token = args.token or load_token()
    if token is None and "/protected/" in path:
        print(c("⚠ No token found. Run `login` first or pass --token.", YELLOW))

    send(method, path, body=body, token=token)


if __name__ == "__main__":
    main()
