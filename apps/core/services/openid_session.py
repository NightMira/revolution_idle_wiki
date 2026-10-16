# apps/core/services/openid_session.py
import base64
import pickle


class OpenIDSession:
    """
    Адаптер Django session для python3-openid.
    Все ключи openid хранятся в одном JSON-совместимом значении.
    """

    SESSION_KEY = "_openid_consumer_state"

    def __init__(self, django_session):
        self._session = django_session

    def _load(self) -> dict:
        raw = self._session.get(self.SESSION_KEY)
        if not raw:
            return {}
        try:
            return pickle.loads(base64.b64decode(raw.encode("ascii")))
        except Exception:
            return {}

    def _save(self, data: dict) -> None:
        payload = base64.b64encode(pickle.dumps(data)).decode("ascii")
        self._session[self.SESSION_KEY] = payload
        self._session.modified = True

    def get(self, key, default=None):
        return self._load().get(key, default)

    def __getitem__(self, key):
        data = self._load()
        if key not in data:
            raise KeyError(key)
        return data[key]

    def __setitem__(self, key, value):
        data = self._load()
        data[key] = value
        self._save(data)

    def __delitem__(self, key):
        data = self._load()
        if key in data:
            del data[key]
            self._save(data)

    def __contains__(self, key):
        return key in self._load()

    def pop(self, key, default=None):
        data = self._load()
        value = data.pop(key, default)
        self._save(data)
        return value