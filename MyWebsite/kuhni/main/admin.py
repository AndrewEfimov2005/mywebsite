from django.contrib import admin
from .models import Lead, Category, Kitchen, KitchenImage


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ("phone", "liked", "created_at")
    list_filter = ("created_at",)
    search_fields = ("phone", "liked", "comment")
    readonly_fields = ("created_at",)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name",)
    search_fields = ("name",)


class KitchenImageInline(admin.TabularInline):
    model = KitchenImage
    extra = 1


@admin.register(Kitchen)
class KitchenAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "price",
        "show_on_main",
        "author",
        "created_at",
    )
    list_filter = ("show_on_main", "categories")
    search_fields = ("title", "description")
    filter_horizontal = ("categories",)
    inlines = [KitchenImageInline]

    def save_model(self, request, obj, form, change):
        if not change:
            obj.author = request.user
        super().save_model(request, obj, form, change)
