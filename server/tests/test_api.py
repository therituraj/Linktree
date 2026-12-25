import sqlite3
from datetime import datetime, timedelta, timezone

import pytest
from alembic import command

import main
import storage
from config import CLIENT_DIST
from database import SessionLocal
from models import Event, User
from scripts import import_sqlite

PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 32


def add_link(client, headers, **fields):
    body = {"title": "Site", "url": "https://example.com", **fields}
    response = client.post("/api/links", json=body, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


def add_note(client, headers, **fields):
    body = {"title": "Note", "content": "Text", **fields}
    response = client.post("/api/notes", json=body, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


# --- Accounts ---


def test_signup_token_works_and_signin_ignores_email_case(client, account):
    headers = account("ana")
    assert client.get("/api/me", headers=headers).json()["username"] == "ana"
    ok = client.post(
        "/api/signin", json={"email": "ANA@Example.com", "password": "correct-horse"}
    )
    assert ok.status_code == 200
    bad = client.post("/api/signin", json={"email": "ana@example.com", "password": "nope"})
    assert bad.status_code == 401


@pytest.mark.parametrize("username", ["admin", "ab", "has space", "a/b", "ANA"])
def test_unusable_usernames_are_refused(client, account, username):
    account("ana")
    response = client.post(
        "/api/signup",
        json={"username": username, "email": "x@example.com", "password": "correct-horse"},
    )
    assert response.status_code in (409, 422)
    assert isinstance(response.json()["detail"], str)


def test_signin_is_rate_limited(client):
    body = {"email": "x@example.com", "password": "wrong"}
    codes = [client.post("/api/signin", json=body).status_code for _ in range(11)]
    assert codes == [401] * 10 + [429]


def test_changing_password_ends_other_sessions(client, account):
    old = account("ana")
    body = {"current_password": "correct-horse", "new_password": "battery-staple"}
    response = client.put("/api/me/password", json=body, headers=old)
    new = {"Authorization": f"Bearer {response.json()['access_token']}"}
    assert client.get("/api/me", headers=old).status_code == 401
    assert client.get("/api/me", headers=new).status_code == 200


def test_profile_update_leaves_unsent_fields_alone(client, account):
    ana = account("ana")
    client.put("/api/me", json={"bio": "Hello"}, headers=ana)
    me = client.put("/api/me", json={"display_name": "Ana"}, headers=ana).json()
    assert (me["bio"], me["display_name"]) == ("Hello", "Ana")
    account("bob")
    assert client.put("/api/me", json={"username": "bob"}, headers=ana).status_code == 409


def stored(bucket):
    return [x["Key"] for x in bucket.list_objects_v2(Bucket="test-bucket").get("Contents", [])]


def test_avatar_is_checked_by_content(client, account):
    ana = account("ana")
    fake = client.post("/api/me/avatar", files={"file": ("a.png", b"<svg>")}, headers=ana)
    assert fake.status_code == 415
    big = client.post(
        "/api/me/avatar", files={"file": ("a.png", PNG + b"0" * 2**21)}, headers=ana
    )
    assert big.status_code == 413


def test_avatar_lives_in_storage_and_is_cleaned_up(client, account, bucket):
    ana = account("ana")

    def upload(data):
        response = client.post("/api/me/avatar", files={"file": ("a", data)}, headers=ana)
        return response.json()["avatar_url"]

    first = upload(PNG)
    response = client.get(first)
    assert response.content == PNG
    assert response.headers["content-type"] == "image/png"
    assert "immutable" in response.headers["cache-control"]

    second = upload(PNG + b"1")
    assert client.get(first).status_code == 404
    assert len(stored(bucket)) == 1

    client.delete("/api/me/avatar", headers=ana)
    assert client.get(second).status_code == 404
    upload(PNG)
    client.post("/api/me/delete", json={"password": "correct-horse"}, headers=ana)
    assert stored(bucket) == []


def test_only_picture_names_can_be_read(client, bucket):
    bucket.put_object(Bucket="test-bucket", Key="secret.txt", Body=b"x")
    for name in ("secret.txt", "..%2fsecret.txt", "a" * 32 + ".png"):
        assert client.get(f"/api/uploads/{name}").status_code == 404


def test_storage_trouble_is_explained(client, account, bucket, monkeypatch):
    ana = account("ana")
    bucket.delete_bucket(Bucket="test-bucket")
    files = {"file": ("a", PNG)}
    assert client.post("/api/me/avatar", files=files, headers=ana).status_code == 502
    assert client.get("/api/me", headers=ana).json()["avatar_url"] is None
    monkeypatch.setattr(storage, "S3_ACCESS_KEY", "")
    assert client.post("/api/me/avatar", files=files, headers=ana).status_code == 503


def test_setup_check_creates_the_bucket_once(bucket):
    bucket.delete_bucket(Bucket="test-bucket")
    assert "created" in storage.check()
    assert "found" in storage.check()
    assert stored(bucket) == []


def test_theme_rejects_values_that_are_not_colours(client, account):
    ana = account("ana")
    ok = client.put(
        "/api/me/theme",
        json={"theme": {"accent": "#ff0000", "background": "void", "font": "mono"}},
        headers=ana,
    )
    assert ok.json()["theme"]["accent"] == "#ff0000"
    bad = client.put(
        "/api/me/theme", json={"theme": {"accent": "url(//evil)"}}, headers=ana
    )
    assert bad.status_code == 422


def test_export_holds_everything_but_secrets(client, account):
    ana = account("ana")
    add_link(client, ana)
    add_note(client, ana)
    response = client.get("/api/me/export", headers=ana)
    assert len(response.json()["links"]) == len(response.json()["notes"]) == 1
    assert "password" not in response.text


# --- Content ---


def test_content_belongs_to_its_owner(client, account):
    ana, bob = account("ana"), account("bob")
    link, note = add_link(client, ana), add_note(client, ana)
    group = client.post("/api/collections", json={"name": "Work"}, headers=ana).json()

    for kind in ("links", "notes", "collections"):
        assert client.get(f"/api/{kind}", headers=bob).json() == []
        assert client.get(f"/api/{kind}").status_code == 401
    for path in (f"links/{link['id']}", f"notes/{note['id']}"):
        assert client.put(f"/api/{path}", json={"title": "x"}, headers=bob).status_code == 404
        assert client.delete(f"/api/{path}", headers=bob).status_code == 404
    stolen = client.post(
        "/api/links",
        json={"title": "x", "url": "x.com", "collection_id": group["id"]},
        headers=bob,
    )
    assert stolen.status_code == 404


@pytest.mark.parametrize(
    "url", ["javascript:alert(1)", "data:text/html,x", "nope", 'https"//x.com', "ftp://x.com"]
)
def test_unsafe_urls_are_refused(client, account, url):
    response = client.post(
        "/api/links", json={"title": "x", "url": url}, headers=account("ana")
    )
    assert response.status_code == 422


def test_url_gets_a_scheme(client, account):
    assert add_link(client, account("ana"), url="example.com/a")["url"] == (
        "https://example.com/a"
    )


def test_links_can_be_edited_and_reordered(client, account):
    ana = account("ana")
    ids = [add_link(client, ana, title=t)["id"] for t in "abc"]
    order = ids[::-1]
    assert client.put(
        "/api/links/reorder", json={"order": order}, headers=ana
    ).status_code == 204
    assert [x["id"] for x in client.get("/api/links", headers=ana).json()] == order
    assert client.put(
        "/api/links/reorder", json={"order": ids[:2]}, headers=ana
    ).status_code == 409

    edited = client.put(f"/api/links/{ids[0]}", json={"is_public": False}, headers=ana)
    assert (edited.json()["title"], edited.json()["is_public"]) == ("a", False)
    empty = client.put(f"/api/links/{ids[0]}", json={"title": None}, headers=ana)
    assert empty.status_code == 422


def test_deleting_a_collection_keeps_its_contents(client, account):
    ana = account("ana")
    group = client.post("/api/collections", json={"name": "Work"}, headers=ana).json()["id"]
    add_link(client, ana, collection_id=group)
    before = add_note(client, ana, collection_id=group)
    client.delete(f"/api/collections/{group}", headers=ana)
    assert client.get("/api/links", headers=ana).json()[0]["collection_id"] is None
    after = client.get("/api/notes", headers=ana).json()[0]
    assert after["collection_id"] is None
    assert after["updated_at"] == before["updated_at"]


# --- Public page ---


def test_public_page_shows_only_what_is_live(client, account):
    ana = account("ana")
    now = datetime.now(timezone.utc)
    add_link(client, ana, title="live")
    add_link(client, ana, title="private", is_public=False)
    add_link(client, ana, title="later", starts_at=(now + timedelta(days=1)).isoformat())
    add_link(client, ana, title="over", ends_at=(now - timedelta(days=1)).isoformat())
    add_note(client, ana, title="secret")
    add_note(client, ana, title="shared", is_public=True)

    page = client.get("/api/profile/Ana").json()
    assert [x["title"] for x in page["links"]] == ["live"]
    assert [x["title"] for x in page["notes"]] == ["shared"]
    assert "email" not in page

    client.put("/api/me", json={"is_published": False}, headers=ana)
    assert client.get("/api/profile/ana").status_code == 404
    assert client.get("/api/profile/ana", headers=ana).json()["is_owner"] is True


def test_visits_are_counted_once_and_never_for_the_owner(client, account):
    ana = account("ana")
    link = add_link(client, ana)
    visit = {"referrer": "https://www.news.example/post"}
    assert client.post("/api/profile/ana/view", json=visit).json()["counted"]
    assert not client.post("/api/profile/ana/view", json=visit).json()["counted"]
    assert not client.post("/api/profile/ana/view", json={}, headers=ana).json()["counted"]
    assert client.post(f"/api/links/{link['id']}/click", json={}).json()["counted"]
    assert not client.post(
        "/api/profile/ana/view", json={}, headers={"User-Agent": "Googlebot"}
    ).json()["counted"]

    stats = client.get("/api/analytics?range=7d", headers=ana).json()
    assert stats["totals"] == {"views": 1, "clicks": 1, "visitors": 1, "click_rate": 100.0}
    assert stats["sources"] == [{"label": "news.example", "value": 1}]
    assert len(stats["series"]) == 7 and stats["series"][-1]["views"] == 1
    assert client.get("/api/links", headers=ana).json()[0]["clicks"] == 1


# --- Admin ---


def test_admin_api_needs_an_admin(client, account):
    ana = account("ana")
    paths = ["overview", "users", "users/1", "links", "reports", "activity"]
    for path in paths:
        assert client.get(f"/api/admin/{path}").status_code == 401
        assert client.get(f"/api/admin/{path}", headers=ana).status_code == 403
    assert client.patch(
        "/api/admin/users/1", json={"role": "admin"}, headers=ana
    ).status_code == 403
    client.put("/api/me", json={"role": "admin"}, headers=ana)
    assert client.get("/api/me", headers=ana).json()["role"] == "user"


def test_admin_suspends_resets_and_deletes(client, account):
    root, ana = account("root", admin=True), account("ana")
    add_link(client, ana)
    client.post("/api/profile/ana/view", json={})
    user = client.get("/api/admin/users?q=ana", headers=root).json()["items"][0]
    path = f"/api/admin/users/{user['id']}"

    client.patch(path, json={"is_suspended": True}, headers=root)
    assert client.get("/api/me", headers=ana).status_code == 401
    assert client.get("/api/profile/ana").status_code == 404
    login = {"email": "ana@example.com", "password": "correct-horse"}
    assert client.post("/api/signin", json=login).status_code == 403

    client.patch(path, json={"is_suspended": False}, headers=root)
    login["password"] = client.post(f"{path}/reset-password", headers=root).json()[
        "temporary_password"
    ]
    assert client.post("/api/signin", json=login).status_code == 200

    assert client.delete(path, headers=root).status_code == 204
    assert client.get(path, headers=root).status_code == 404
    overview = client.get("/api/admin/overview", headers=root).json()
    assert (overview["users"], overview["links"]) == (1, 0)
    assert overview["traffic"]["totals"]["views"] == 0
    log = client.get("/api/admin/activity", headers=root).json()
    assert log["total"] == 4


def test_admin_cannot_lock_themselves_out(client, account):
    root = account("root", admin=True)
    me = client.get("/api/me", headers=root).json()["id"]
    path = f"/api/admin/users/{me}"
    assert client.patch(path, json={"role": "user"}, headers=root).status_code == 409
    assert client.delete(path, headers=root).status_code == 409
    gone = client.post("/api/me/delete", json={"password": "correct-horse"}, headers=root)
    assert gone.status_code == 409


def test_blocked_links_leave_the_page_and_private_ones_stay_private(client, account):
    root, ana = account("root", admin=True), account("ana")
    link = add_link(client, ana)
    hidden = add_link(client, ana, title="hidden", is_public=False)
    listed = client.get("/api/admin/links", headers=root).json()["items"]
    assert [x["id"] for x in listed] == [link["id"]]
    path = f"/api/admin/links/{hidden['id']}"
    assert client.patch(path, json={"is_blocked": True}, headers=root).status_code == 404

    client.patch(f"/api/admin/links/{link['id']}", json={"is_blocked": True}, headers=root)
    client.put(f"/api/links/{link['id']}", json={"is_blocked": False}, headers=ana)
    assert client.get("/api/profile/ana").json()["links"] == []


def test_reports_reach_admins(client, account):
    root = account("root", admin=True)
    account("ana")
    client.post("/api/profile/ana/report", json={"reason": "spam", "details": "Ads"})
    report = client.get("/api/admin/reports", headers=root).json()["items"][0]
    assert report["user"]["username"] == "ana"
    client.patch(
        f"/api/admin/reports/{report['id']}", json={"status": "resolved"}, headers=root
    )
    assert client.get("/api/admin/reports", headers=root).json()["total"] == 0


# --- Plumbing ---


def test_built_client_is_served_with_a_safe_page_title(client, account):
    ana = account("ana")
    client.put("/api/me", json={"display_name": "</title><script>"}, headers=ana)
    CLIENT_DIST.mkdir(exist_ok=True)
    (CLIENT_DIST / "index.html").write_text("<head><title>App</title></head>")
    html = client.get("/ana").text
    assert "&lt;script&gt;" in html and "<script>" not in html
    assert "<title>App</title>" in client.get("/dashboard").text
    assert "<title>App</title>" in client.get("/..%2f..%2fetc/passwd").text
    assert client.get("/api/nope").status_code == 404


def test_link_previews_work_when_the_client_is_hosted_apart(
    client, account, monkeypatch, tmp_path
):
    account("ana")
    monkeypatch.setattr(main, "CLIENT_DIST", tmp_path)
    assert client.get("/ana").status_code == 404
    monkeypatch.setattr(main, "ON_VERCEL", True)
    assert 'property="og:title" content="@ana"' in client.get("/ana").text
    assert "<title>Linktree" in client.get("/signup").text
    assert client.get("/api/nope").status_code == 404


def test_only_listed_origins_may_call_the_api(client):
    def preflight(origin):
        return client.options(
            "/api/me",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "PUT",
                "Access-Control-Request-Headers": "authorization,content-type",
            },
        )

    allowed = preflight("http://localhost:5173")
    assert allowed.status_code == 200
    assert allowed.headers["access-control-allow-origin"] == "http://localhost:5173"
    refused = preflight("https://evil.example")
    assert "access-control-allow-origin" not in refused.headers


def test_migrations_match_the_models(alembic_config):
    command.check(alembic_config)


def test_values_postgres_cannot_store_are_refused(client, account):
    ana = account("ana")
    body = {"title": "a\x00b", "content": "x"}
    assert client.post("/api/notes", json=body, headers=ana).status_code == 400
    assert client.delete(f"/api/notes/{2**40}", headers=ana).status_code == 400


def test_days_are_utc_whatever_the_database_zone(client, account):
    ana = account("ana")
    now = datetime.now(timezone.utc)
    midnight = now.replace(hour=0, minute=0, second=0, microsecond=0)
    moments = [midnight - timedelta(minutes=1), midnight]
    with SessionLocal() as db:
        owner = db.query(User).one().id
        for i, at in enumerate(moments):
            db.add(Event(kind="view", user_id=owner, visitor=str(i), created_at=at))
        db.commit()
    series = client.get("/api/analytics?range=7d", headers=ana).json()["series"]
    assert [day["views"] for day in series[-2:]] == [1, 1]


def test_sqlite_import_keeps_ids_dates_and_pictures(client, tmp_path, monkeypatch, capsys):
    picture = "a" * 32 + ".png"
    (tmp_path / "uploads").mkdir()
    (tmp_path / "uploads" / picture).write_bytes(PNG)
    with sqlite3.connect(tmp_path / "old.db") as old:
        old.executescript(
            f"""
            CREATE TABLE users (id INTEGER PRIMARY KEY, email, username, password_hash, bio,
              avatar_url, theme JSON, display_name, socials JSON, is_published BOOLEAN,
              role, is_suspended BOOLEAN, token_version, created_at, last_login_at);
            CREATE TABLE notes (id INTEGER PRIMARY KEY, title, content, is_public BOOLEAN,
              user_id, is_pinned BOOLEAN, created_at, updated_at, collection_id);
            INSERT INTO users VALUES (7, 'a@b.co', 'ana', 'hash', NULL,
              '/api/uploads/{picture}', '{{"font": "mono"}}', NULL, '[]', 1, 'admin', 0, 0,
              '2026-01-02 03:04:05.000000', NULL);
            INSERT INTO notes VALUES (3, 'Old', 'Text', 1, 7, 0, NULL, NULL, NULL);
            """
        )
    monkeypatch.setattr("sys.argv", ["import", str(tmp_path / "old.db")])
    import_sqlite.main()
    assert "pictures: 1" in capsys.readouterr().out

    page = client.get("/api/profile/ana").json()
    assert page["theme"] == {"font": "mono"}
    assert page["notes"][0]["id"] == 3
    assert client.get(page["avatar_url"]).content == PNG
    with SessionLocal() as db:
        assert db.get(User, 7).created_at == datetime(2026, 1, 2, 3, 4, 5, tzinfo=timezone.utc)
        db.add(User(email="b@b.co", username="bob", password_hash="x"))
        db.commit()  # would collide if the id sequence hadn't moved
        assert db.query(User).filter_by(username="bob").one().id == 8

    with pytest.raises(SystemExit, match="already has accounts"):
        import_sqlite.main()
