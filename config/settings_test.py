from .settings import *  # type: ignore


# use SQLite for speed
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": ":memory:",
    }
}

# local email-backend
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"

# light hash for password
PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.MD5PasswordHasher",
]

# using temp dir for static
import tempfile
MEDIA_ROOT = tempfile.mkdtemp()
MEDIA_URL = "/testmedia/"

# turn off a statistic
STATICFILES_STORAGE = "django.contrib.staticfiles.storage.StaticFilesStorage"

# SECRET_KEY
SECRET_KEY = "testing-secret-key"

# settings of DRF to minimum
REST_FRAMEWORK.update({
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.AllowAny",
    ),
    "TEST_REQUEST_DEFAULT_FORMAT": "json",
})

# quick-generating tokens (for simplejwt)
SIMPLE_JWT.update({
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=10),
    "REFRESH_TOKEN_LIFETIME": timedelta(minutes=30),
})

# non-realistic emails
EMAIL_HOST = "localhost"
EMAIL_PORT = 1025

# minimum logging
LOGGING = {
    "version": 1,
    "disable_existing_loggers": True,
}

# Disable Celery in tests (wHen Celery will)
CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True
