from django.contrib.auth import authenticate, login, logout
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .utils import api_error, parse_json


def user_payload(user):
    return {"id": user.id, "username": user.username}


@csrf_exempt
@require_http_methods(["POST"])
def login_view(request):
    data = parse_json(request)
    if data is None:
        return api_error(400, "INVALID_JSON", "Invalid JSON body")

    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return api_error(400, "VALIDATION_ERROR", "Username and password are required")

    user = authenticate(request, username=username, password=password)
    if user is None:
        return api_error(401, "INVALID_CREDENTIALS", "Invalid username or password")

    login(request, user)
    return JsonResponse({"user": user_payload(user)})


@csrf_exempt
@require_http_methods(["POST"])
def logout_view(request):
    logout(request)
    return HttpResponse(status=204)


@require_http_methods(["GET"])
def me_view(request):
    if request.user.is_authenticated:
        return JsonResponse({"user": user_payload(request.user)})
    return JsonResponse({"user": None})
