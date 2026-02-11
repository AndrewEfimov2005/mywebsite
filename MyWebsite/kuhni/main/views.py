from django.shortcuts import render
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_protect
from django.http import JsonResponse
from django.db.models import Count


from .models import Lead, Kitchen
from .models import Category


def index(request):
    # Кухни, которые отмечены "Показывать на главной"
    kitchens = (
        Kitchen.objects.filter(show_on_main=True)
        .prefetch_related("categories", "images")
        .order_by("-created_at")
    )

    # ТОП-5 категорий (по количеству кухонь на главной)
    categories = (
        Category.objects
        .filter(kitchen__show_on_main=True)
        .annotate(cnt=Count("kitchen"))
        .order_by("-cnt", "name")[:5]
    )

    return render(
        request,
        "main/index.html",
        {
            "kitchens": kitchens,
            "categories": categories,
        },
    )

    return render(
        request,
        "main/index.html",
        {"kitchens": kitchens, "categories": list(categories)},
    )


def catalog(request):
    kitchens = (
        Kitchen.objects.all()
        .prefetch_related("categories", "images")
        .order_by("-created_at")
    )
    return render(request, "main/catalog.html", {"kitchens": kitchens})


def about(request):
    return render(request, "main/about.html")


@require_POST
@csrf_protect
def create_lead(request):
    phone = (request.POST.get("phone") or "").strip()
    liked = (request.POST.get("liked") or "").strip()
    comment = (request.POST.get("comment") or "").strip()

    if len(phone) < 5:
        return JsonResponse({"ok": False, "error": "Введите телефон"}, status=400)
    if not liked:
        return JsonResponse({"ok": False, "error": "Укажите, что понравилось"}, status=400)

    Lead.objects.create(phone=phone, liked=liked, comment=comment)
    return JsonResponse({"ok": True})
