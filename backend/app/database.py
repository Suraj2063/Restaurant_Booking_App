from dataclasses import dataclass
from typing import Any, Optional

import httpx

from app.config import settings

_client: httpx.Client | None = None


@dataclass
class QueryResult:
    data: Any = None
    count: Optional[int] = None


class SupabaseQuery:
    def __init__(self, client: "SupabaseRestClient", table: str):
        self._client = client
        self._table = table
        self._method = "GET"
        self._select = "*"
        self._filters: list[tuple[str, str]] = []
        self._order: Optional[str] = None
        self._range: Optional[tuple[int, int]] = None
        self._count: Optional[str] = None
        self._single = False
        self._payload: Any = None

    def select(self, columns: str = "*", count: str | None = None):
        self._method = "GET"
        self._select = columns
        self._count = count
        return self

    def eq(self, column: str, value: Any):
        self._filters.append((column, f"eq.{value}"))
        return self

    def ilike(self, column: str, value: str):
        self._filters.append((column, f"ilike.{value}"))
        return self

    def gte(self, column: str, value: Any):
        self._filters.append((column, f"gte.{value}"))
        return self

    def in_(self, column: str, values: list[Any]):
        joined = ",".join(str(value) for value in values)
        self._filters.append((column, f"in.({joined})"))
        return self

    def or_(self, value: str):
        self._filters.append(("or", f"({value})"))
        return self

    def order(self, column: str, desc: bool = False):
        self._order = f"{column}.{'desc' if desc else 'asc'}"
        return self

    def range(self, start: int, end: int):
        self._range = (start, end)
        return self

    def single(self):
        self._single = True
        return self

    def insert(self, payload: Any):
        self._method = "POST"
        self._payload = payload
        return self

    def update(self, payload: Any):
        self._method = "PATCH"
        self._payload = payload
        return self

    def delete(self):
        self._method = "DELETE"
        self._payload = None
        return self

    def execute(self) -> QueryResult:
        headers = self._client.base_headers.copy()
        params: dict[str, Any] = {}

        if self._method == "GET":
            params["select"] = self._select
            if self._count:
                headers["Prefer"] = f"count={self._count}"
            if self._single:
                headers["Accept"] = "application/vnd.pgrst.object+json"
        else:
            headers["Prefer"] = "return=representation"

        for key, value in self._filters:
            params[key] = value

        if self._order:
            params["order"] = self._order

        url = f"{self._client.rest_url}/{self._table}"
        request_kwargs: dict[str, Any] = {"headers": headers, "params": params}

        if self._range is not None:
            request_kwargs["headers"]["Range"] = f"items={self._range[0]}-{self._range[1]}"

        if self._method in ("POST", "PATCH"):
            request_kwargs["json"] = self._payload

        response = self._client.http.request(self._method, url, **request_kwargs)

        if response.status_code == 406 and self._single:
            return QueryResult(data=None, count=0)

        response.raise_for_status()

        if response.status_code == 204:
            return QueryResult(data=[])

        data = response.json()
        if self._single and isinstance(data, list):
            data = data[0] if data else None

        count = None
        if response.headers.get("Content-Range"):
            content_range = response.headers["Content-Range"]
            if "/" in content_range:
                total = content_range.split("/")[-1]
                if total != "*":
                    try:
                        count = int(total)
                    except ValueError:
                        count = None

        return QueryResult(data=data, count=count)


class SupabaseRestClient:
    def __init__(self, supabase_url: str, supabase_key: str):
        if not supabase_url:
            raise ValueError("supabase_url is required")
        if not supabase_key:
            raise ValueError("supabase_key is required")

        self.supabase_url = supabase_url.rstrip("/")
        self.supabase_key = supabase_key
        self.rest_url = f"{self.supabase_url}/rest/v1"
        self.http = httpx.Client(timeout=30.0)
        self.base_headers = {
            "apikey": self.supabase_key,
            "Authorization": f"Bearer {self.supabase_key}",
            "Content-Type": "application/json",
        }

    def table(self, table: str) -> SupabaseQuery:
        return SupabaseQuery(self, table)


def get_supabase() -> SupabaseRestClient:
    global _client
    if _client is None:
        _client = SupabaseRestClient(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
    return _client


def get_supabase_admin() -> SupabaseRestClient:
    """Returns admin client with service role key (bypasses RLS)."""
    return get_supabase()
