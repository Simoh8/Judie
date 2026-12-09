from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    SignupView, LoginView,
    GoogleLoginView, GoogleOAuthCallbackView,
    SessionViewSet, UserViewSet, ReviewViewSet, LeadRequestViewSet,
    ForgotPasswordView, ResetPasswordView, VerifyResetTokenView,
    PackageViewSet, PurchaseViewSet, SystemSettingsViewSet, EnvironmentVariablesView,
    PaymentMethodViewSet, InvoiceDownloadView,
    CurrencyView, ServerRestartView, ContactMessageViewSet,
)

router = DefaultRouter()
router.register(r'sessions', SessionViewSet, basename='session')
router.register(r'users', UserViewSet, basename='user')
router.register(r'reviews', ReviewViewSet, basename='review')
router.register(r'lead-requests', LeadRequestViewSet, basename='lead-request')
router.register(r'packages', PackageViewSet, basename='package')
router.register(r'purchases', PurchaseViewSet, basename='purchase')
router.register(r'payment-methods', PaymentMethodViewSet, basename='payment-method')
router.register(r'settings', SystemSettingsViewSet, basename='settings')
router.register(r'contact-messages', ContactMessageViewSet, basename='contact-message')

urlpatterns = [
    path('auth/signup/', SignupView.as_view(), name='signup'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/forgot-password/', ForgotPasswordView.as_view(), name='forgot_password'),
    path('auth/reset-password/', ResetPasswordView.as_view(), name='reset_password'),
    path('auth/verify-reset-token/', VerifyResetTokenView.as_view(), name='verify_reset_token'),
    # Step 2 (optional fallback): Direct token verification for GSI token flow
    path('auth/google/', GoogleLoginView.as_view(), name='google_login'),
    # Step 3: allauth's callback triggers LOGIN_REDIRECT_URL → this view
    path('auth/google/callback/', GoogleOAuthCallbackView.as_view(), name='google_oauth_callback'),
    # Paystack webhook endpoint
    path('payments/webhook/', PurchaseViewSet.as_view({'post': 'webhook'}), name='paystack_webhook'),
    # Invoice download endpoint
    path('purchases/<int:pk>/download_invoice/', InvoiceDownloadView.as_view(), name='purchase_download_invoice'),
    # Environment variables management
    path('environment-variables/', EnvironmentVariablesView.as_view(), name='environment_variables'),
    path('environment-variables/restart/', ServerRestartView.as_view(), name='server_restart'),
    # Currency operations
    path('currency/', CurrencyView.as_view(), name='currency'),
    path('', include(router.urls)),
]
