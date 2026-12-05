import json

from django.http import JsonResponse


def api_error(status, code, message, details=None):
    body = {"error": {"code": code, "message": message}}
    if details is not None:
        body["error"]["details"] = details
    return JsonResponse(body, status=status)


def parse_json(request):
    try:
        if not request.body:
            return {}
        return json.loads(request.body.decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None


def require_auth(view):
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return api_error(401, "UNAUTHORIZED", "Authentication required")
        return view(request, *args, **kwargs)

    return wrapper
