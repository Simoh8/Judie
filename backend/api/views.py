from django.shortcuts import render, redirect
from rest_framework import viewsets, status, permissions, parsers
from rest_framework.decorators import action, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import authenticate
from django.utils import timezone
from datetime import datetime, timedelta
from django.db import transaction
from django.db import models
from django.conf import settings
from django.core.mail import send_mail
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
import os
import re
import jwt
import logging
import uuid
from django.http import HttpResponse
from django.utils import timezone


import requests as http_requests
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from io import BytesIO
from .models import User, Session, Booking, Review, LeadRequest, Package, Purchase, SystemSettings, PaymentMethod, UserActivity, ContactMessage
from .serializers import UserSerializer, SessionSerializer, BookingSerializer, BookingCreateSerializer, ReviewSerializer, ReviewCreateSerializer, LeadRequestSerializer, LeadRequestCreateSerializer, PackageSerializer, PackageCreateSerializer, PurchaseSerializer, PurchaseCreateSerializer, PurchaseReconciliationSerializer, SystemSettingsSerializer, SystemSettingsCreateSerializer, SystemSettingsUpdateSerializer, PaymentMethodSerializer, PaymentMethodCreateSerializer, UserActivitySerializer, ContactMessageSerializer
from .zoom_service import ZoomService
from .email_service import EmailService
from .paystack_service import PaystackService
from .subscription_service import SubscriptionService
from .currency_service import CurrencyService
import json

logger = logging.getLogger(__name__)

GOOGLE_TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo"


def generate_auth_token(user: "User") -> str:
    """Generate a signed JWT token for the given user."""
    payload = {
        "user_id": user.id,
        "email": user.email,
        "exp": datetime.utcnow() + timedelta(days=7),
        "iat": datetime.utcnow(),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


def verify_google_id_token(id_token: str) -> dict | None:
    """
    Verify a Google ID token by calling Google's tokeninfo endpoint.
    Returns the token payload dict on success, or None on failure.
    """
    try:
        resp = http_requests.get(
            GOOGLE_TOKEN_INFO_URL,
            params={"id_token": id_token},
            timeout=10,
        )
        if resp.status_code != 200:
            return None
        token_data = resp.json()

        # Verify the audience matches our configured client ID
        client_id = os.getenv("GOOGLE_OAUTH_CLIENT_ID", "")
        if client_id and token_data.get("aud") != client_id:
            return None

        return token_data
    except Exception:
        return None


@method_decorator(csrf_exempt, name='dispatch')
class SignupView(APIView):
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        name = request.data.get('name', '')

        if not email or not password:
            return Response(
                {'success': False, 'error': 'Email and password required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate email format
        if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email):
            return Response(
                {'success': False, 'error': 'Invalid email format'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate password strength (minimum 8 characters)
        if len(password) < 8:
            return Response(
                {'success': False, 'error': 'Password must be at least 8 characters'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(email=email).exists():
            return Response(
                {'success': False, 'error': 'User already exists'},
                status=status.HTTP_409_CONFLICT
            )

        user = User.objects.create_user(
            email=email,
            username=email,
            password=password,
            first_name=name
        )

        serializer = UserSerializer(user)
        token = generate_auth_token(user)
        return Response({
            'success': True,
            'user': serializer.data,
            'token': token
        })


@method_decorator(csrf_exempt, name='dispatch')
class LoginView(APIView):
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            return Response(
                {'success': False, 'error': 'Email and password required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate email format
        if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email):
            return Response(
                {'success': False, 'error': 'Invalid email format'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(username=email, password=password)
        
        if not user:
            return Response(
                {'success': False, 'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        serializer = UserSerializer(user)
        token = generate_auth_token(user)
        return Response({
            'success': True,
            'user': serializer.data,
            'token': token
        })


@method_decorator(csrf_exempt, name='dispatch')
class GoogleLoginView(APIView):
    def post(self, request):
        """
        Handle Google Sign-In ID token verification and login.
        The frontend sends the raw Google ID token credential; we verify it
        with Google's tokeninfo endpoint, then create/retrieve the user.
        """
        google_token = request.data.get('token')
        # Accept explicit email/name overrides only as fallbacks
        provided_email = request.data.get('email', '')
        provided_name = request.data.get('name', '')

        if not google_token:
            return Response(
                {'success': False, 'error': 'Google ID token required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verify the token with Google
        token_data = verify_google_id_token(google_token)
        if not token_data:
            return Response(
                {'success': False, 'error': 'Invalid or expired Google token'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Extract verified identity from Google's response
        email = token_data.get('email') or provided_email
        name = token_data.get('name') or provided_name
        first_name = token_data.get('given_name', '')
        last_name = token_data.get('family_name', '')

        if not email:
            return Response(
                {'success': False, 'error': 'Could not retrieve email from Google token'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Only accept verified email addresses from Google
        if not token_data.get('email_verified', False):
            return Response(
                {'success': False, 'error': 'Google email address is not verified'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Create or retrieve the user
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'username': email,
                'first_name': first_name or name.split(' ')[0] if name else '',
                'last_name': last_name,
            }
        )

        # Issue a signed JWT
        token = generate_auth_token(user)
        serializer = UserSerializer(user)
        return Response({
            'success': True,
            'user': serializer.data,
            'token': token,
            'is_new_user': created
        })


@method_decorator(csrf_exempt, name='dispatch')
class GoogleOAuthCallbackView(APIView):
    def get(self, request):
        """
        Handle OAuth callback from Google after successful authentication via django-allauth.
        Generates a signed JWT and redirects to the frontend callback page.
        """
        # Get the authenticated user from the session (set by allauth)
        if not request.user.is_authenticated:
            frontend_url = settings.FRONTEND_URL
            return redirect(f"{frontend_url}/?error=oauth_failed")

        user = request.user

        # Issue a signed JWT so the frontend doesn't need to trust plain IDs
        token = generate_auth_token(user)
        serializer = UserSerializer(user)

        frontend_url = settings.FRONTEND_URL
        redirect_url = (
            f"{frontend_url}/auth/callback"
            f"?token={token}"
            f"&user_id={user.id}"
            f"&email={user.email}"
            f"&name={user.get_full_name()}"
        )
        return redirect(redirect_url)


@method_decorator(csrf_exempt, name='dispatch')
class ForgotPasswordView(APIView):
    def post(self, request):
        """Initiate password reset by sending email with reset link"""
        email = request.data.get('email')
        
        if not email:
            return Response(
                {'success': False, 'error': 'Email is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate email format
        if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email):
            return Response(
                {'success': False, 'error': 'Invalid email format'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Don't reveal if email exists for security
            return Response({
                'success': True,
                'message': 'If an account with this email exists, a password reset link has been sent.'
            })
        
        # Generate reset token
        import secrets
        reset_token = secrets.token_urlsafe(32)
        reset_token_expires = timezone.now() + timedelta(hours=1)
        
        # Save token to user
        import logging
        logger = logging.getLogger(__name__)
        logger.info(f"Password reset token generated for {email}: {reset_token[:8]}... (expires at {reset_token_expires})")
        user.password_reset_token = reset_token
        user.password_reset_token_expires = reset_token_expires
        user.save()
        
        # Generate reset link
        frontend_url = settings.FRONTEND_URL
        reset_link = f"{frontend_url}/reset-password?token={reset_token}"
        
        # Send email
        user_name = user.first_name or user.email.split('@')[0]
        email_sent = EmailService.send_password_reset_email(
            to_email=user.email,
            user_name=user_name,
            reset_link=reset_link
        )
        
        if not email_sent:
            return Response(
                {'success': False, 'error': 'Failed to send reset email'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        return Response({
            'success': True,
            'message': 'If an account with this email exists, a password reset link has been sent.'
        })


@method_decorator(csrf_exempt, name='dispatch')
class ResetPasswordView(APIView):
    def post(self, request):
        """Reset password using valid token"""
        token = request.data.get('token')
        new_password = request.data.get('password')
        
        if not token or not new_password:
            return Response(
                {'success': False, 'error': 'Token and password are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate password strength
        if len(new_password) < 8:
            return Response(
                {'success': False, 'error': 'Password must be at least 8 characters'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Find user with valid token
        try:
            user = User.objects.get(
                password_reset_token=token,
                password_reset_token_expires__gt=timezone.now()
            )
        except User.DoesNotExist:
            return Response(
                {'success': False, 'error': 'Invalid or expired reset token'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Reset password
        user.set_password(new_password)
        user.password_reset_token = None
        user.password_reset_token_expires = None
        user.save()
        
        # Send confirmation email
        user_name = user.first_name or user.email.split('@')[0]
        EmailService.send_password_reset_confirmation_email(
            to_email=user.email,
            user_name=user_name
        )
        
        return Response({
            'success': True,
            'message': 'Password has been reset successfully'
        })


@method_decorator(csrf_exempt, name='dispatch')
class VerifyResetTokenView(APIView):
    def get(self, request):
        """Verify if a reset token is valid"""
        token = request.query_params.get('token')
        
        if not token:
            return Response(
                {'success': False, 'error': 'Token is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user = User.objects.get(
                password_reset_token=token,
                password_reset_token_expires__gt=timezone.now()
            )
            import logging
            logger = logging.getLogger(__name__)
            logger.info(f"Password reset token verified successfully for {user.email}")
            return Response({
                'success': True,
                'valid': True,
                'email': user.email
            })
        except User.DoesNotExist:
            import logging
            logger = logging.getLogger(__name__)
            logger.warning(f"Password reset token verification failed: token {token[:8] if token else 'None'}... not found or expired")
            return Response({
                'success': True,
                'valid': False
            })


@method_decorator(csrf_exempt, name='dispatch')
class SessionViewSet(viewsets.ModelViewSet):
    queryset = Session.objects.all()
    serializer_class = SessionSerializer

    def get_queryset(self):
        queryset = Session.objects.all()
        session_type = self.request.query_params.get('type')
        upcoming = self.request.query_params.get('upcoming')
        status_filter = self.request.query_params.get('status')
        search = self.request.query_params.get('search')
        include_past = self.request.query_params.get('include_past') == 'true'

        if session_type:
            queryset = queryset.filter(type=session_type)

        if status_filter:
            queryset = queryset.filter(status=status_filter)

        if upcoming == 'true':
            queryset = queryset.filter(
                scheduled_for__gt=timezone.now(),
                status='scheduled'
            ).order_by('scheduled_for')

        if search:
            queryset = queryset.filter(
                title__icontains=search
            ) | queryset.filter(
                description__icontains=search
            ) | queryset.filter(
                facilitator__icontains=search
            )

        # By default, filter out past sessions unless explicitly requested
        # Ongoing sessions are always included regardless of date
        if not include_past:
            queryset = queryset.filter(
                models.Q(scheduled_for__gt=timezone.now()) | models.Q(is_ongoing=True)
            )

        return queryset.order_by('-scheduled_for')

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Create the session first
        session = serializer.save()
        
        # For ongoing sessions, set scheduled time to now if not provided
        if session.is_ongoing and not session.scheduled_for:
            session.scheduled_for = timezone.now()
            session.save()
        
        # Generate Zoom meeting
        zoom_meeting = ZoomService.create_meeting(
            topic=session.title,
            start_time=session.scheduled_for,
            duration_minutes=session.duration
        )
        
        if zoom_meeting:
            session.zoom_meeting_id = zoom_meeting['meeting_id']
            session.zoom_join_url = zoom_meeting['join_url']
            session.zoom_start_url = zoom_meeting['start_url']
            session.zoom_password = zoom_meeting['password']
            session.last_regenerated_at = timezone.now()  # Set initial regeneration time
            session.save()
        
        return Response({'success': True, 'session': SessionSerializer(session).data}, status=status.HTTP_201_CREATED)

    def perform_destroy(self, instance):
        # Clean up associated Zoom meeting if present
        if instance.zoom_meeting_id:
            ZoomService.delete_meeting(instance.zoom_meeting_id)
        instance.delete()

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'sessions': serializer.data})

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def book(self, request, pk=None):
        session = self.get_object()
        user_id = request.data.get('user_id')
        
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(
                {'success': False, 'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Skip subscription check for admin/staff users
        if not user.is_staff and not user.is_superuser:
            # Check subscription limits before booking
            has_availability, availability_message = SubscriptionService.check_session_availability(user)
            if not has_availability:
                return Response(
                    {'success': False, 'error': availability_message},
                    status=status.HTTP_403_FORBIDDEN
                )

        # Lock the session row to prevent race conditions
        session = Session.objects.select_for_update().get(pk=session.pk)

        if session.current_participants >= session.max_participants:
            return Response(
                {'success': False, 'error': 'Session is full'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check for existing confirmed booking
        if Booking.objects.filter(session=session, user=user, status='confirmed').exists():
            return Response(
                {'success': False, 'error': 'Already booked'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get active purchase for tracking
        purchase = SubscriptionService.get_active_purchase(user)

        # Reuse cancelled booking if exists, otherwise create new
        booking = Booking.objects.filter(session=session, user=user).first()
        if booking:
            # Only increment sessions_joined if reactivating a cancelled booking
            if booking.status != 'confirmed':
                user.sessions_joined += 1
                user.save()
            booking.status = 'confirmed'
            booking.save()
        else:
            booking = Booking.objects.create(session=session, user=user)
            user.sessions_joined += 1
            user.save()
        session.current_participants += 1
        session.save()

        # Record the booking activity and update usage
        SubscriptionService.record_session_booking(user, session, purchase)

        # Send email with Zoom details
        if session.zoom_join_url:
            try:
                subject = f"Booking Confirmed: {session.title}"
                first_name = user.first_name or user.email.split('@')[0]
                scheduled_str = session.scheduled_for.strftime('%Y-%m-%d %H:%M')
                
                # Plain text fallback
                message = f'''Hi {first_name},

You have successfully booked the session "{session.title}".

Session Details:
- Title: {session.title}
- Type: {session.get_type_display()}
- Scheduled: {scheduled_str}
- Duration: {session.duration} minutes
- Facilitator: {session.facilitator}

Zoom Meeting Details:
- Join URL: {session.zoom_join_url}
- Meeting ID: {session.zoom_meeting_id}
- Password: {session.zoom_password}

Please join the meeting a few minutes before the scheduled start time.

See you there!
'''
                # Premium HTML email design
                html_message = f'''<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Session Booking is Confirmed</title>
  <style>
    body {{
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: #f4f5f6;
      color: #1a1a1a;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }}
    .wrapper {{
      width: 100%;
      background-color: #f4f5f6;
      padding: 20px 0;
    }}
    .container {{
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }}
    .header {{
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      padding: 32px 24px;
      text-align: center;
    }}
    .header h1 {{
      color: #ffffff;
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.025em;
    }}
    .content {{
      padding: 32px 24px;
    }}
    .greeting {{
      font-size: 18px;
      font-weight: 600;
      margin-top: 0;
      margin-bottom: 16px;
      color: #0f172a;
    }}
    .intro {{
      font-size: 16px;
      line-height: 24px;
      color: #475569;
      margin-bottom: 24px;
    }}
    .card {{
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 24px;
    }}
    .card-title {{
      font-size: 16px;
      font-weight: 600;
      color: #0f172a;
      margin-top: 0;
      margin-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 8px;
    }}
    .detail-row {{
      margin-bottom: 8px;
      font-size: 14px;
      line-height: 20px;
    }}
    .detail-label {{
      color: #64748b;
      font-weight: 500;
      display: inline-block;
      width: 120px;
    }}
    .detail-value {{
      color: #0f172a;
      font-weight: 600;
    }}
    .zoom-box {{
      background-color: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 28px;
    }}
    .zoom-title {{
      font-size: 16px;
      font-weight: 600;
      color: #1e40af;
      margin-top: 0;
      margin-bottom: 12px;
    }}
    .zoom-credentials {{
      font-size: 14px;
      color: #1e3a8a;
      margin-bottom: 16px;
      line-height: 1.5;
    }}
    .zoom-btn-container {{
      text-align: center;
      margin-top: 16px;
    }}
    .zoom-btn {{
      display: inline-block;
      background-color: #2563eb;
      color: #ffffff !important;
      text-decoration: none;
      padding: 12px 28px;
      font-size: 15px;
      font-weight: 600;
      border-radius: 6px;
      text-align: center;
      box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
    }}
    .footer {{
      padding: 24px;
      text-align: center;
      font-size: 12px;
      color: #94a3b8;
      background-color: #f8fafc;
      border-top: 1px solid #f1f5f9;
    }}
    .footer p {{
      margin: 4px 0;
    }}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <h1>Booking Confirmed</h1>
      </div>
      <div class="content">
        <p class="greeting">Hi {first_name},</p>
        <p class="intro">You have successfully booked the session <strong>"{session.title}"</strong>. Here are your details and Zoom join link:</p>
        
        <div class="card">
          <div class="card-title">Session Information</div>
          <div class="detail-row">
            <span class="detail-label">Title</span>
            <span class="detail-value">{session.title}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Type</span>
            <span class="detail-value">{session.get_type_display()}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Date & Time</span>
            <span class="detail-value">{scheduled_str}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Duration</span>
            <span class="detail-value">{session.duration} minutes</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Facilitator</span>
            <span class="detail-value">{session.facilitator}</span>
          </div>
        </div>
        
        <div class="zoom-box">
          <div class="zoom-title">🎥 Zoom Meeting Details</div>
          <div class="zoom-credentials">
            <div style="margin-bottom: 6px;"><strong>Meeting ID:</strong> {session.zoom_meeting_id}</div>
            <div><strong>Password:</strong> {session.zoom_password}</div>
          </div>
          <div class="zoom-btn-container">
            <a href="{session.zoom_join_url}" target="_blank" class="zoom-btn">Join Zoom Call</a>
          </div>
        </div>
        
        <p class="intro" style="margin-bottom: 0; font-size: 14px; color: #64748b;">Please join the meeting a few minutes before the scheduled start time. See you there!</p>
      </div>
      <div class="footer">
        <p>&copy; 2026 Actually Doing. All rights reserved.</p>
        <p>This is an automated notification. Please do not reply directly to this email.</p>
      </div>
    </div>
  </div>
</body>
</html>
'''
                import threading
                def _send_booking_email():
                    try:
                        send_mail(
                            subject,
                            message,
                            getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@flown.com'),
                            [user.email],
                            html_message=html_message,
                            fail_silently=True,
                        )
                    except Exception as e:
                        print(f"Failed to send Zoom details email: {e}")

                threading.Thread(target=_send_booking_email, daemon=True).start()
            except Exception as e:
                print(f"Failed to dispatch Zoom details email thread: {e}")

        # Return the updated session data instead of booking data
        session_serializer = SessionSerializer(session)
        return Response({'success': True, 'session': session_serializer.data})

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def cancel_booking(self, request, pk=None):
        """Cancel a booking for a scheduled session (before it starts)"""
        session = self.get_object()
        user_id = request.data.get('user_id')

        try:
            user = User.objects.get(id=user_id)
            booking = Booking.objects.get(session=session, user=user, status='confirmed')
        except (User.DoesNotExist, Booking.DoesNotExist):
            return Response(
                {'success': False, 'error': 'Booking not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        booking.status = 'cancelled'
        booking.save()

        session.current_participants = max(0, session.current_participants - 1)
        if session.leader_id == user.id:
            session.leader = None
        session.save()

        user.sessions_joined = max(0, user.sessions_joined - 1)
        user.save()

        # Delete any lead requests for this user and session when booking is cancelled
        LeadRequest.objects.filter(session=session, user=user).delete()

        # Record the cancellation activity and revert usage
        purchase = SubscriptionService.get_active_purchase(user)
        SubscriptionService.record_session_cancellation(user, session, purchase)

        # Return the updated session data
        session_serializer = SessionSerializer(session)
        return Response({'success': True, 'session': session_serializer.data})

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def leave_session(self, request, pk=None):
        """Leave an ongoing or completed session (marks as completed for review purposes)"""
        session = self.get_object()
        user_id = request.data.get('user_id')

        try:
            user = User.objects.get(id=user_id)
            # Look for confirmed booking, or allow re-leaving a completed booking
            booking = Booking.objects.filter(session=session, user=user, status__in=['confirmed', 'completed']).first()
            if not booking:
                return Response(
                    {'success': False, 'error': 'Booking not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
        except User.DoesNotExist:
            return Response(
                {'success': False, 'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Store original status to check if we need to update focus hours
        was_already_completed = booking.status == 'completed'

        # Mark booking as completed (user attended/participated)
        booking.status = 'completed'
        booking.save()

        session.current_participants = max(0, session.current_participants - 1)
        if session.leader_id == user.id:
            session.leader = None
        session.save()

        # Update focus hours for the user (only if not already completed)
        if not was_already_completed:
            from decimal import Decimal
            focus_hours = Decimal(session.duration) / Decimal(60)
            user.focus_hours += focus_hours
            user.save()

        # Delete any lead requests for this user and session
        LeadRequest.objects.filter(session=session, user=user).delete()

        # Return the updated session data
        session_serializer = SessionSerializer(session)
        return Response({'success': True, 'session': session_serializer.data})

    @action(detail=True, methods=['post'])
    def start_session(self, request, pk=None):
        """Admin action to start a session"""
        session = self.get_object()
        session.status = 'live'
        session.save()
        serializer = self.get_serializer(session)
        return Response({'success': True, 'session': serializer.data})

    @action(detail=True, methods=['post'])
    def end_session(self, request, pk=None):
        """Admin action to end a session"""
        session = self.get_object()
        session.status = 'completed'
        session.save()

        # Update focus hours for all participants
        bookings = Booking.objects.filter(session=session, status='confirmed')
        focus_hours = session.duration / 60
        for booking in bookings:
            booking.status = 'completed'
            booking.user.focus_hours += focus_hours
            booking.user.save()
            booking.save()
            
            # Record session completion activity
            SubscriptionService.record_session_completion(booking.user, session)

        serializer = self.get_serializer(session)
        return Response({'success': True, 'session': serializer.data})

    @action(detail=True, methods=['post'])
    @permission_classes([permissions.IsAdminUser])
    def regenerate_zoom(self, request, pk=None):
        """Admin action to manually regenerate Zoom meeting for ongoing sessions"""
        session = self.get_object()
        
        if not session.is_ongoing:
            return Response(
                {'success': False, 'error': 'This is not an ongoing session'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Delete old Zoom meeting if exists
            if session.zoom_meeting_id:
                ZoomService.delete_meeting(session.zoom_meeting_id)
            
            # Create new Zoom meeting
            new_meeting = ZoomService.create_meeting(
                topic=session.title,
                start_time=timezone.now() + timedelta(minutes=5),
                duration_minutes=session.duration
            )
            
            if new_meeting:
                session.zoom_meeting_id = new_meeting['meeting_id']
                session.zoom_join_url = new_meeting['join_url']
                session.zoom_start_url = new_meeting['start_url']
                session.zoom_password = new_meeting['password']
                session.last_regenerated_at = timezone.now()
                session.save()
                
                serializer = self.get_serializer(session)
                return Response({'success': True, 'session': serializer.data})
            else:
                return Response(
                    {'success': False, 'error': 'Failed to create new Zoom meeting'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
        except Exception as e:
            return Response(
                {'success': False, 'error': f'Error regenerating session: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['get'])
    @permission_classes([permissions.IsAdminUser])
    def participants(self, request, pk=None):
        """Get all participants for a session (admin only)"""
        session = self.get_object()
        bookings = Booking.objects.filter(session=session, status='confirmed')
        participants = []
        for booking in bookings:
            participants.append({
                'id': booking.user.id,
                'email': booking.user.email,
                'firstName': booking.user.first_name,
                'lastName': booking.user.last_name,
                'bookedAt': booking.booked_at.isoformat()
            })

        return Response({
            'success': True,
            'participants': participants,
            'count': len(participants)
        })

    @action(detail=True, methods=['get'])
    def reviews(self, request, pk=None):
        """Get all reviews for a session"""
        session = self.get_object()
        reviews = session.reviews.all()
        serializer = ReviewSerializer(reviews, many=True)
        return Response({'success': True, 'reviews': serializer.data})

    @action(detail=False, methods=['get'])
    @permission_classes([permissions.IsAdminUser])
    def stats(self, request):
        """Get session statistics (admin only)"""
        total_sessions = Session.objects.count()
        scheduled_sessions = Session.objects.filter(status='scheduled').count()
        live_sessions = Session.objects.filter(status='live').count()
        completed_sessions = Session.objects.filter(status='completed').count()
        total_bookings = Booking.objects.filter(status='confirmed').count()

        return Response({
            'success': True,
            'stats': {
                'totalSessions': total_sessions,
                'scheduledSessions': scheduled_sessions,
                'liveSessions': live_sessions,
                'completedSessions': completed_sessions,
                'totalBookings': total_bookings
            }
        })


@method_decorator(csrf_exempt, name='dispatch')
class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action == 'list':
            return [permissions.IsAdminUser()]
        elif self.action == 'update':
            # Allow users to update their own profile (for currency preference)
            return [permissions.IsAuthenticated()]
        elif self.action == 'retrieve':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated()]

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'users': serializer.data})

    def retrieve(self, request, *args, **kwargs):
        user = self.get_object()
        serializer = self.get_serializer(user)
        return Response({'success': True, 'user': serializer.data})

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        
        # Allow users to update their own profile (for currency preference)
        if instance != request.user and not request.user.is_staff:
            return Response(
                {'success': False, 'error': 'You can only update your own profile'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response({'success': True, 'user': serializer.data})

    @action(detail=True, methods=['get'])
    def sessions(self, request, pk=None):
        user = self.get_object()
        bookings = Booking.objects.filter(user=user, status='confirmed')
        sessions = [booking.session for booking in bookings]
        serializer = SessionSerializer(sessions, many=True)
        return Response({'success': True, 'sessions': serializer.data})

    @action(detail=True, methods=['post'])
    def set_currency(self, request, pk=None):
        """Set user's preferred currency"""
        # Allow users to update their own currency without full object retrieval
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response(
                {'success': False, 'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check if user is updating their own currency or is admin
        if user != request.user and not request.user.is_staff:
            return Response(
                {'success': False, 'error': 'You can only update your own currency preference'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        currency = request.data.get('currency')
        if not currency:
            return Response(
                {'success': False, 'error': 'Currency code is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate currency code (3 letters)
        if not isinstance(currency, str) or len(currency) != 3:
            return Response(
                {'success': False, 'error': 'Invalid currency code. Must be 3 letters (e.g., USD, EUR, NGN)'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Update user's preferred currency
        user.preferred_currency = currency.upper()
        user.save()
        
        return Response({
            'success': True,
            'currency': user.preferred_currency,
            'message': f'Currency preference updated to {user.preferred_currency}'
        })

    @action(detail=True, methods=['get'])
    @permission_classes([permissions.IsAdminUser])
    def activity_log(self, request, pk=None):
        """Get activity log for a specific user (admin only)"""
        user = self.get_object()
        limit = int(request.query_params.get('limit', 50))
        
        activities = SubscriptionService.get_user_activity_log(user, limit)
        
        activity_data = []
        for activity in activities:
            activity_data.append({
                'id': activity.id,
                'activity_type': activity.activity_type,
                'description': activity.description,
                'created_at': activity.created_at,
                'sessions_consumed': activity.sessions_consumed,
                'lead_requests_consumed': activity.lead_requests_consumed,
                'metadata': activity.metadata,
                'session_title': activity.session.title if activity.session else None,
                'package_name': activity.purchase.package.name if activity.purchase else None,
            })
        
        return Response({
            'success': True,
            'activities': activity_data,
            'user': user.email
        })

    @action(detail=True, methods=['get'])
    @permission_classes([permissions.IsAdminUser])
    def usage_summary(self, request, pk=None):
        """Get usage summary for a specific user (admin only)"""
        user = self.get_object()
        summary = SubscriptionService.get_user_usage_summary(user)
        
        return Response({
            'success': True,
            'usage': summary,
            'user': user.email
        })

    @action(detail=False, methods=['get'])
    @permission_classes([permissions.IsAdminUser])
    def all_activities(self, request):
        """Get all recent activities across all users (admin only)"""
        limit = int(request.query_params.get('limit', 100))
        activity_type = request.query_params.get('activity_type')
        
        activities = UserActivity.objects.all().select_related(
            'user', 'session', 'purchase', 'lead_request'
        ).order_by('-created_at')
        
        if activity_type:
            activities = activities.filter(activity_type=activity_type)
        
        activities = activities[:limit]
        
        activity_data = []
        for activity in activities:
            user_display_name = f"{activity.user.first_name} {activity.user.last_name}".strip() if (activity.user.first_name or activity.user.last_name) else activity.user.username
            activity_data.append({
                'id': activity.id,
                'user_id': activity.user.id,
                'user_name': user_display_name,
                'user_email': activity.user.email,
                'activity_type': activity.activity_type,
                'description': activity.description,
                'created_at': activity.created_at,
                'sessions_consumed': activity.sessions_consumed,
                'lead_requests_consumed': activity.lead_requests_consumed,
                'metadata': activity.metadata,
                'session_id': activity.session.id if activity.session else None,
                'session_title': activity.session.title if activity.session else None,
                'purchase_id': activity.purchase.id if activity.purchase else None,
                'package_name': activity.purchase.package.name if (activity.purchase and activity.purchase.package) else None,
                'lead_request_id': activity.lead_request.id if activity.lead_request else None,
            })
        
        return Response({
            'success': True,
            'activities': activity_data
        })

    @action(detail=False, methods=['get'], permission_classes=[])
    def me(self, request):
        """Get current user from token (for auth restoration after payment callback)"""
        # Try to get user from Authorization header
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.replace('Bearer ', '')
            try:
                # Decode JWT token to get user_id
                import jwt
                from django.conf import settings
                payload = jwt.decode(token, settings.SECRET_KEY, algorithms=['HS256'])
                user_id = payload.get('user_id')
                
                user = User.objects.get(id=user_id)
                serializer = UserSerializer(user)
                return Response({'success': True, 'user': serializer.data})
            except (jwt.DecodeError, User.DoesNotExist):
                return Response({'success': False, 'error': 'Invalid token'}, status=status.HTTP_401_UNAUTHORIZED)
        
        return Response({'success': False, 'error': 'No token provided'}, status=status.HTTP_401_UNAUTHORIZED)

    @action(detail=False, methods=['get'])
    def my_usage(self, request):
        """Get current user's subscription usage summary"""
        if not request.user.is_authenticated:
            return Response({'success': False, 'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)
        
        summary = SubscriptionService.get_user_usage_summary(request.user)
        return Response({'success': True, 'usage': summary})


@method_decorator(csrf_exempt, name='dispatch')
class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.action == 'list' or self.action == 'retrieve':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_serializer_class(self):
        if self.action == 'create':
            return ReviewCreateSerializer
        return ReviewSerializer

    def get_queryset(self):
        queryset = Review.objects.all()
        session_id = self.request.query_params.get('session')
        user_id = self.request.query_params.get('user')

        if session_id:
            queryset = queryset.filter(session_id=session_id)
        if user_id:
            queryset = queryset.filter(user_id=user_id)

        return queryset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Verify user participated in the session (must have completed/attended)
        session = serializer.validated_data['session']
        user = serializer.validated_data['user']
        
        # Only allow reviews for completed bookings (user actually attended/participated)
        if not Booking.objects.filter(session=session, user=user, status='completed').exists():
            return Response(
                {'success': False, 'error': 'User must have completed the session to review it'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        self.perform_create(serializer)
        return Response({'success': True, 'review': ReviewSerializer(serializer.instance).data}, status=status.HTTP_201_CREATED)

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'reviews': serializer.data})


@method_decorator(csrf_exempt, name='dispatch')
class LeadRequestViewSet(viewsets.ModelViewSet):
    queryset = LeadRequest.objects.all()
    serializer_class = LeadRequestSerializer

    def get_serializer_class(self):
        if self.action == 'create':
            return LeadRequestCreateSerializer
        return LeadRequestSerializer

    def get_queryset(self):
        queryset = LeadRequest.objects.all()
        session_id = self.request.query_params.get('session')
        user_id = self.request.query_params.get('user')
        status_filter = self.request.query_params.get('status')

        if session_id:
            queryset = queryset.filter(session_id=session_id)
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'leadRequests': serializer.data})

    def create(self, request, *args, **kwargs):
        # Extract session and user from request data before validation
        session_id = request.data.get('session')
        user_id = request.data.get('user')
        
        # Check for existing request and delete if not pending
        existing_request = LeadRequest.objects.filter(session_id=session_id, user_id=user_id).first()
        if existing_request:
            if existing_request.status == 'pending':
                return Response(
                    {'success': False, 'error': 'You already have a pending request for this session'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            # Delete rejected/approved requests to allow resubmission
            existing_request.delete()
        
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Verify user has booked the session
        session = serializer.validated_data['session']
        user = serializer.validated_data['user']

        if not Booking.objects.filter(session=session, user=user, status='confirmed').exists():
            return Response(
                {'success': False, 'error': 'User must have booked the session to request to lead'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check subscription limits before creating lead request
        has_availability, availability_message = SubscriptionService.check_lead_request_availability(user)
        if not has_availability:
            return Response(
                {'success': False, 'error': availability_message},
                status=status.HTTP_403_FORBIDDEN
            )

        self.perform_create(serializer)
        
        # Record the lead request activity and update usage
        purchase = SubscriptionService.get_active_purchase(user)
        SubscriptionService.record_lead_request(user, session, serializer.instance, purchase)
        
        # Send email notification to admin
        try:
            admin_email = getattr(settings, 'ADMIN_EMAIL', 'admin@flown.com')
            subject = f'New Lead Request: {user.email} wants to lead "{session.title}"'
            message = f'''
User {user.email} ({user.get_full_name() or user.email}) has requested to lead the session "{session.title}".

Session Details:
- Title: {session.title}
- Type: {session.get_type_display()}
- Scheduled: {session.scheduled_for.strftime('%Y-%m-%d %H:%M')}
- Duration: {session.duration} minutes

You can approve or reject this request in the admin dashboard.
'''
            import threading
            def _send_lead_email():
                try:
                    send_mail(
                        subject,
                        message,
                        getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@flown.com'),
                        [admin_email],
                        fail_silently=True,
                    )
                except Exception as e:
                    print(f"Failed to send email notification: {e}")

            threading.Thread(target=_send_lead_email, daemon=True).start()
        except Exception as e:
            # Log error but don't fail the request if email fails
            print(f"Failed to dispatch email notification thread: {e}")
        
        return Response({'success': True, 'leadRequest': LeadRequestSerializer(serializer.instance).data}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    @permission_classes([permissions.IsAdminUser])
    def approve(self, request, pk=None):
        """Admin action to approve a lead request"""
        lead_request = self.get_object()
        
        if lead_request.status != 'pending':
            return Response(
                {'success': False, 'error': 'Request is not pending'},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            # Set the session leader
            lead_request.session.leader = lead_request.user
            lead_request.session.save()

            # Update lead request status
            lead_request.status = 'approved'
            lead_request.save()

            # Record approval activity
            purchase = SubscriptionService.get_active_purchase(lead_request.user)
            SubscriptionService.record_lead_request_status(lead_request.user, lead_request, 'approved', purchase)

            # Reject all other pending requests for this session
            rejected_requests = LeadRequest.objects.filter(
                session=lead_request.session,
                status='pending'
            ).exclude(id=lead_request.id)
            
            for rejected_request in rejected_requests:
                rejected_request.status = 'rejected'
                rejected_request.save()
                # Record rejection activity for each
                rejected_purchase = SubscriptionService.get_active_purchase(rejected_request.user)
                SubscriptionService.record_lead_request_status(rejected_request.user, rejected_request, 'rejected', rejected_purchase)

        serializer = self.get_serializer(lead_request)
        return Response({'success': True, 'leadRequest': serializer.data})

    @action(detail=True, methods=['post'])
    @permission_classes([permissions.IsAdminUser])
    def reject(self, request, pk=None):
        """Admin action to reject a lead request"""
        lead_request = self.get_object()
        
        if lead_request.status != 'pending':
            return Response(
                {'success': False, 'error': 'Request is not pending'},
                status=status.HTTP_400_BAD_REQUEST
            )

        lead_request.status = 'rejected'
        lead_request.save()
        
        # Record rejection activity
        purchase = SubscriptionService.get_active_purchase(lead_request.user)
        SubscriptionService.record_lead_request_status(lead_request.user, lead_request, 'rejected', purchase)

        serializer = self.get_serializer(lead_request)
        return Response({'success': True, 'leadRequest': serializer.data})


@method_decorator(csrf_exempt, name='dispatch')
class PackageViewSet(viewsets.ModelViewSet):
    queryset = Package.objects.all()
    serializer_class = PackageSerializer

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return PackageCreateSerializer
        return PackageSerializer

    def get_queryset(self):
        queryset = Package.objects.all()
        active_only = self.request.query_params.get('active')
        featured_only = self.request.query_params.get('featured')
        
        if active_only == 'true':
            queryset = queryset.filter(is_active=True)
        
        if featured_only == 'true':
            queryset = queryset.filter(is_featured=True)
        
        return queryset.order_by('sort_order', 'price')

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'packages': serializer.data})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response({'success': True, 'package': PackageSerializer(serializer.instance).data}, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response({'success': True, 'package': PackageSerializer(serializer.instance).data})


@method_decorator(csrf_exempt, name='dispatch')
class PurchaseViewSet(viewsets.ModelViewSet):
    queryset = Purchase.objects.all()
    serializer_class = PurchaseSerializer

    def get_serializer_class(self):
        if self.action == 'create':
            return PurchaseCreateSerializer
        return PurchaseSerializer

    def get_queryset(self):
        queryset = Purchase.objects.all()
        user_id = self.request.query_params.get('user')
        status_filter = self.request.query_params.get('status')
        paystack_ref = self.request.query_params.get('paystack_reference')
        
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        if paystack_ref:
            queryset = queryset.filter(paystack_reference=paystack_ref)
        
        return queryset.order_by('-created_at')

    def list(self, request, *args, **kwargs):
        # Allow unauthenticated access when filtering by paystack_reference (for callback)
        paystack_ref = self.request.query_params.get('paystack_reference')
        if paystack_ref:
            queryset = self.get_queryset()
            serializer = self.get_serializer(queryset, many=True)
            return Response({'success': True, 'purchases': serializer.data})
        
        # Require authentication for other queries
        if not request.user.is_authenticated:
            return Response(
                {'success': False, 'error': 'Authentication required'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'purchases': serializer.data})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Get package details
        package = serializer.validated_data['package']
        user = serializer.validated_data['user']

        # Check if user already has an active subscription to this package
        existing_purchase = Purchase.objects.filter(
            user=user,
            package=package,
            status='completed',
            valid_until__gte=timezone.now()
        ).first()

        if existing_purchase:
            return Response(
                {
                    'success': False,
                    'error': f'You already have an active subscription to {package.name}. Your subscription is valid until {existing_purchase.valid_until.strftime("%B %d, %Y")}.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Set amount from package price if not provided
        if 'amount' not in serializer.validated_data or not serializer.validated_data['amount']:
            serializer.validated_data['amount'] = package.price

        # Set default currency if not provided
        if 'currency' not in serializer.validated_data or not serializer.validated_data['currency']:
            serializer.validated_data['currency'] = 'USD'

        # Auto-complete only truly free packages (price == 0)
        # Trial packages (trial_days > 0) remain pending to allow payment initiation
        if package.price == 0 or serializer.validated_data.get('amount') == 0:
            serializer.validated_data['status'] = 'completed'

        # Calculate validity period based on trial days or package duration
        valid_from = serializer.validated_data.get('valid_from', timezone.now())
        if package.trial_days and package.trial_days > 0:
            valid_until = valid_from + timedelta(days=package.trial_days)
        elif package.duration == 'monthly':
            valid_until = valid_from + timedelta(days=30)
        elif package.duration == 'quarterly':
            valid_until = valid_from + timedelta(days=90)
        elif package.duration == 'yearly':
            valid_until = valid_from + timedelta(days=365)
        else:  # lifetime
            valid_until = valid_from + timedelta(days=365*10)  # 10 years for practical purposes
        
        serializer.validated_data['valid_from'] = valid_from
        serializer.validated_data['valid_until'] = valid_until
        
        self.perform_create(serializer)
        return Response({'success': True, 'purchase': PurchaseSerializer(serializer.instance).data}, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'])
    def webhook(self, request):
        """Handle Paystack webhook events"""
        try:
            # Get the raw request body
            payload = json.loads(request.body)
            
            # Get the signature from headers
            signature = request.headers.get('x-paystack-signature', '')
            
            # Process the webhook
            if PaystackService.process_webhook(payload, signature):
                return Response({'success': True}, status=status.HTTP_200_OK)
            else:
                return Response({'success': False}, status=status.HTTP_400_BAD_REQUEST)
                
        except json.JSONDecodeError:
            return Response({'success': False, 'error': 'Invalid JSON'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'success': False, 'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=True, methods=['post'])
    def initiate_payment(self, request, pk=None):
        """Initiate Paystack payment for a purchase"""
        purchase = self.get_object()

        # If purchase is already completed, no payment needed (e.g., free packages)
        if purchase.status == 'completed':
            return Response({
                'success': True,
                'message': 'Purchase is already completed. No payment required.',
                'paymentUrl': None,
                'reference': purchase.paystack_reference
            })

        if purchase.status != 'pending':
            return Response(
                {'success': False, 'error': f'Purchase is not in pending status (current status: {purchase.status}). Payment can only be initiated for pending purchases.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Get auth token from request headers if available
            auth_token = request.META.get('HTTP_AUTHORIZATION', '').replace('Bearer ', '') if request.META.get('HTTP_AUTHORIZATION') else None
            
            # Get user's preferred currency (default to NGN if not set)
            user_currency = getattr(purchase.user, 'preferred_currency', 'NGN') or 'NGN'
            
            # Generate Paystack payment URL
            payment_url = PaystackService.initiate_payment(
                email=purchase.user.email,
                amount=purchase.amount,
                reference=purchase.paystack_reference or PaystackService.generate_reference("PURCHASE"),
                user_currency=user_currency,
                metadata={
                    'purchase_id': purchase.id,
                    'user_id': purchase.user.id,
                    'package_id': purchase.package.id,
                    'auth_token': auth_token,
                    'user_email': purchase.user.email,
                    'user_name': purchase.user.get_full_name(),
                    'user_currency': user_currency
                }
            )
            
            if payment_url:
                # Update purchase with reference
                if not purchase.paystack_reference:
                    purchase.paystack_reference = payment_url.get('reference', PaystackService.generate_reference("PURCHASE"))
                    purchase.save()
                
                return Response({
                    'success': True,
                    'paymentUrl': payment_url.get('authorization_url'),
                    'reference': purchase.paystack_reference
                })
            else:
                return Response(
                    {'success': False, 'error': 'Failed to initiate payment'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
        except Exception as e:
            return Response(
                {'success': False, 'error': f'Payment initiation failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['post'], permission_classes=[])
    def verify_payment(self, request, pk=None):
        """Verify Paystack payment and update purchase status (no auth required for callback)"""
        purchase = self.get_object()
        reference = request.data.get('reference')
        
        if not reference:
            return Response(
                {'success': False, 'error': 'Reference is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Verify payment with Paystack
            verification_result = PaystackService.verify_payment(reference)
            
            if verification_result and verification_result.get('status'):
                # Update purchase status
                purchase.status = 'completed'
                purchase.paystack_transaction_id = verification_result.get('transaction_id')
                purchase.payment_date = timezone.now()
                purchase.save()
                
                # Generate PDF invoice
                try:
                    from .pdf_service import PDFInvoiceService
                    invoice_url = PDFInvoiceService.generate_and_save_invoice(purchase)
                    if invoice_url:
                        print(f"Generated invoice PDF for purchase {purchase.id}: {invoice_url}")
                except Exception as pdf_error:
                    print(f"Failed to generate PDF invoice: {pdf_error}")
                
                # Send payment confirmation email
                try:
                    from .email_service import EmailService
                    user_name = purchase.user.first_name if purchase.user.first_name else purchase.user.email.split('@')[0]
                    
                    # Get frontend URL for invoice download
                    frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:3000')
                    invoice_download_link = f"{frontend_url}/billing"
                    
                    EmailService.send_payment_confirmation_email(
                        to_email=purchase.user.email,
                        user_name=user_name,
                        package_name=purchase.package.name,
                        amount=f"${purchase.amount:.2f} {purchase.currency}",
                        invoice_number=purchase.invoice_number or f"INV-{purchase.id}",
                        payment_date=purchase.payment_date.strftime('%B %d, %Y') if purchase.payment_date else purchase.created_at.strftime('%B %d, %Y'),
                        invoice_download_link=invoice_download_link
                    )
                    print(f"Sent payment confirmation email to {purchase.user.email}")
                except Exception as email_error:
                    print(f"Failed to send payment confirmation email: {email_error}")
                
                return Response({
                    'success': True,
                    'purchase': PurchaseSerializer(purchase).data
                })
            else:
                purchase.status = 'failed'
                purchase.save()
                return Response(
                    {'success': False, 'error': 'Payment verification failed'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        except Exception as e:
            return Response(
                {'success': False, 'error': f'Payment verification failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def user_active_packages(self, request):
        """Get active packages for a user"""
        user_id = request.query_params.get('user_id')
        
        if not user_id:
            return Response(
                {'success': False, 'error': 'User ID is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(
                {'success': False, 'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Get active purchases for the user
        active_purchases = Purchase.objects.filter(
            user=user,
            status='completed',
            valid_from__lte=timezone.now(),
            valid_until__gte=timezone.now()
        )
        
        packages = []
        for purchase in active_purchases:
            packages.append({
                'package': PackageSerializer(purchase.package).data,
                'purchase': PurchaseSerializer(purchase).data,
                'remainingSessions': purchase.package.max_sessions - purchase.sessions_used,
                'remainingLeadRequests': purchase.package.max_lead_requests - purchase.lead_requests_used,
                'validUntil': purchase.valid_until
            })
        
        return Response({
            'success': True,
            'activePackages': packages
        })

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def reconcile_payment(self, request, pk=None):
        """Admin endpoint to reconcile payment status"""
        purchase = self.get_object()
        
        serializer = PurchaseReconciliationSerializer(purchase, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        
        # Update reconciliation details
        purchase.reconciliation_status = serializer.validated_data.get('reconciliation_status', purchase.reconciliation_status)
        purchase.admin_notes = serializer.validated_data.get('admin_notes', purchase.admin_notes)
        purchase.receipt_url = serializer.validated_data.get('receipt_url', purchase.receipt_url)
        purchase.invoice_number = serializer.validated_data.get('invoice_number', purchase.invoice_number)
        
        # Update status if provided
        if 'status' in serializer.validated_data:
            purchase.status = serializer.validated_data['status']
            # Set payment date if status is being set to completed
            if purchase.status == 'completed' and not purchase.payment_date:
                purchase.payment_date = timezone.now()
        
        # Track who reconciled and when
        purchase.reconciled_by = request.user
        purchase.reconciled_at = timezone.now()
        
        purchase.save()
        
        return Response({
            'success': True,
            'purchase': PurchaseSerializer(purchase).data,
            'message': 'Payment reconciled successfully'
        })


class CurrencyView(APIView):
    """API endpoint for currency-related operations"""
    permission_classes = []  # Allow public access
    
    def get(self, request):
        """Get supported currencies and current exchange rates"""
        try:
            # Get all supported currencies
            supported_currencies = CurrencyService.get_supported_currencies()
            
            # Get base currency (USD)
            base_currency = 'USD'
            
            # Get current exchange rates for all supported currencies
            currencies_with_rates = []
            for currency in supported_currencies:
                currency_code = currency['code']
                if currency_code == base_currency:
                    rate = 1.0
                else:
                    rate = CurrencyService.get_exchange_rate(base_currency, currency_code)
                
                currencies_with_rates.append({
                    **currency,
                    'rate': rate,
                    'paystack_supported': CurrencyService.is_paystack_supported(currency_code),
                    'is_user_supported': CurrencyService.is_paystack_supported(currency_code)  # For compatibility
                })
            
            return Response({
                'success': True,
                'baseCurrency': base_currency,
                'currencies': currencies_with_rates
            })
        except Exception as e:
            return Response(
                {'success': False, 'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def post(self, request):
        """Convert amount between currencies"""
        try:
            amount = request.data.get('amount')
            from_currency = request.data.get('from_currency', 'USD')
            to_currency = request.data.get('to_currency', 'USD')
            
            if not amount:
                return Response(
                    {'success': False, 'error': 'Amount is required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            converted_amount = CurrencyService.convert_amount(float(amount), from_currency, to_currency)
            exchange_rate = CurrencyService.get_exchange_rate(from_currency, to_currency)
            
            return Response({
                'success': True,
                'originalAmount': float(amount),
                'originalCurrency': from_currency,
                'convertedAmount': converted_amount,
                'targetCurrency': to_currency,
                'exchangeRate': exchange_rate,
                'symbol': CurrencyService.get_currency_symbol(to_currency)
            })
        except Exception as e:
            return Response(
                {'success': False, 'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def generate_invoice(self, request, pk=None):
        """Admin endpoint to generate invoice number for a purchase"""
        purchase = self.get_object()
        
        if purchase.invoice_number:
            return Response(
                {'success': False, 'error': 'Invoice already exists'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Generate unique invoice number
        import uuid
        invoice_prefix = "INV"
        timestamp = timezone.now().strftime('%Y%m%d')
        unique_id = str(uuid.uuid4())[:8].upper()
        invoice_number = f"{invoice_prefix}-{timestamp}-{unique_id}"
        
        purchase.invoice_number = invoice_number
        purchase.save()
        
        return Response({
            'success': True,
            'purchase': PurchaseSerializer(purchase).data,
            'invoiceNumber': invoice_number
        })

    @action(detail=True, methods=['post'])
    def user_generate_invoice(self, request, pk=None):
        """User endpoint to generate invoice for their own purchase"""
        if not request.user.is_authenticated:
            return Response(
                {'success': False, 'error': 'Authentication required'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        purchase = self.get_object()
        
        # Check if the purchase belongs to the current user
        if purchase.user != request.user:
            return Response(
                {'success': False, 'error': 'You can only generate invoices for your own purchases'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if purchase.invoice_number:
            # Invoice already exists, return it
            return Response({
                'success': True,
                'purchase': PurchaseSerializer(purchase).data,
                'invoiceNumber': purchase.invoice_number,
                'invoice_url': purchase.receipt_url
            })
        
        # Generate unique invoice number
        import uuid
        invoice_prefix = "INV"
        timestamp = timezone.now().strftime('%Y%m%d')
        unique_id = str(uuid.uuid4())[:8].upper()
        invoice_number = f"{invoice_prefix}-{timestamp}-{unique_id}"
        
        purchase.invoice_number = invoice_number
        purchase.save()
        
        return Response({
            'success': True,
            'purchase': PurchaseSerializer(purchase).data,
            'invoiceNumber': invoice_number,
            'invoice_url': purchase.receipt_url
        })

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAdminUser])
    def payment_report(self, request):
        """Admin endpoint to get payment statistics and reports"""
        # Get query parameters for filtering
        status_filter = request.query_params.get('status')
        reconciliation_filter = request.query_params.get('reconciliation_status')
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        
        queryset = Purchase.objects.all()
        
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        if reconciliation_filter:
            queryset = queryset.filter(reconciliation_status=reconciliation_filter)
        
        if date_from:
            queryset = queryset.filter(created_at__gte=date_from)
        
        if date_to:
            queryset = queryset.filter(created_at__lte=date_to)
        
        # Calculate statistics
        total_purchases = queryset.count()
        completed_payments = queryset.filter(status='completed').count()
        pending_payments = queryset.filter(status='pending').count()
        failed_payments = queryset.filter(status='failed').count()
        refunded_payments = queryset.filter(status='refunded').count()
        
        # Reconciliation statistics
        pending_reconciliation = queryset.filter(reconciliation_status='pending').count()
        matched_payments = queryset.filter(reconciliation_status='matched').count()
        disputed_payments = queryset.filter(reconciliation_status='disputed').count()
        
        # Revenue calculations
        total_revenue = queryset.filter(status='completed').aggregate(
            total=models.Sum('amount')
        )['total'] or 0
        
        # Get recent purchases
        recent_purchases = queryset.order_by('-created_at')[:20]
        
        return Response({
            'success': True,
            'statistics': {
                'totalPurchases': total_purchases,
                'completedPayments': completed_payments,
                'pendingPayments': pending_payments,
                'failedPayments': failed_payments,
                'refundedPayments': refunded_payments,
                'pendingReconciliation': pending_reconciliation,
                'matchedPayments': matched_payments,
                'disputedPayments': disputed_payments,
                'totalRevenue': float(total_revenue)
            },
            'recentPurchases': PurchaseSerializer(recent_purchases, many=True).data
        })

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAdminUser])
    def unreconciled_payments(self, request):
        """Admin endpoint to get all payments pending reconciliation"""
        unreconciled = Purchase.objects.filter(
            reconciliation_status='pending'
        ).order_by('-created_at')
        
        return Response({
            'success': True,
            'unreconciledPayments': PurchaseSerializer(unreconciled, many=True).data,
            'count': unreconciled.count()
        })

    @action(detail=True, methods=['get'])
    def user_payment_history(self, request, pk=None):
        """Get payment history for a specific purchase (user-facing)"""
        purchase = self.get_object()
        
        # Ensure user can only see their own purchases
        if purchase.user != request.user and not request.user.is_staff:
            return Response(
                {'success': False, 'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        return Response({
            'success': True,
            'purchase': PurchaseSerializer(purchase).data
        })




@method_decorator(csrf_exempt, name='dispatch')
class InvoiceDownloadView(APIView):
    """Dedicated view for invoice PDF download"""
    
    def get(self, request, pk):
        """Download invoice PDF for a specific purchase"""
        try:
            print(f"InvoiceDownloadView called for pk={pk}, user={request.user if request.user.is_authenticated else 'anonymous'}")
            
            if not request.user.is_authenticated:
                return Response(
                    {'success': False, 'error': 'Authentication required'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
            
            purchase = Purchase.objects.get(pk=pk)
            print(f"Purchase found: {purchase.id}, user={purchase.user.email}")
            
            # Check if the purchase belongs to the current user or if user is admin
            if purchase.user != request.user and not request.user.is_staff:
                return Response(
                    {'success': False, 'error': 'You can only download invoices for your own purchases'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Generate invoice number if it doesn't exist
            if not purchase.invoice_number:
                import uuid
                invoice_prefix = "INV"
                timestamp = timezone.now().strftime('%Y%m%d')
                unique_id = str(uuid.uuid4())[:8].upper()
                purchase.invoice_number = f"{invoice_prefix}-{timestamp}-{unique_id}"
                purchase.save()
            
            # Generate PDF on-the-fly
            from .pdf_service import PDFInvoiceService
            
            # Generate PDF in memory
            pdf_bytes = PDFInvoiceService.generate_invoice_pdf_bytes(purchase)
            
            if not pdf_bytes:
                return Response(
                    {'success': False, 'error': 'Failed to generate invoice - PDF generation returned None'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
            
            # Create HTTP response with PDF
            response = HttpResponse(pdf_bytes, content_type='application/pdf')
            invoice_filename = f"invoice_{purchase.id}_{purchase.invoice_number}.pdf"
            response['Content-Disposition'] = f'attachment; filename="{invoice_filename}"'
            response['Content-Length'] = len(pdf_bytes)
            
            return response
            
        except Purchase.DoesNotExist:
            return Response(
                {'success': False, 'error': 'Purchase not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        except ImportError as e:
            return Response(
                {'success': False, 'error': f'ReportLab not installed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except Exception as e:
            import traceback
            error_details = traceback.format_exc()
            print(f"PDF Generation Error: {error_details}")
            return Response(
                {'success': False, 'error': f'Failed to generate invoice: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class PaymentMethodViewSet(viewsets.ModelViewSet):
    """ViewSet for managing user payment methods"""
    serializer_class = PaymentMethodSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Users can only see their own payment methods
        return PaymentMethod.objects.filter(user=self.request.user)
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return PaymentMethodCreateSerializer
        return PaymentMethodSerializer
    
    def perform_create(self, serializer):
        # Associate the payment method with the current user
        serializer.save(user=self.request.user)
        
        # If this is set as default, unset other default methods
        if serializer.validated_data.get('is_default', False):
            PaymentMethod.objects.filter(
                user=self.request.user,
                is_default=True
            ).update(is_default=False)
    
    def perform_update(self, serializer):
        # If this is set as default, unset other default methods
        if serializer.validated_data.get('is_default', False):
            PaymentMethod.objects.filter(
                user=self.request.user,
                is_default=True
            ).exclude(id=self.get_object().id).update(is_default=False)
        
        serializer.save()
    
    @action(detail=False, methods=['get'])
    def user_payment_methods(self, request):
        """Get all payment methods for the authenticated user"""
        payment_methods = self.get_queryset()
        serializer = self.get_serializer(payment_methods, many=True)
        return Response({
            'success': True,
            'paymentMethods': serializer.data
        })


@method_decorator(csrf_exempt, name='dispatch')
class EnvironmentVariablesView(APIView):
    """View for managing environment variables from .env file"""
    
    def get_permissions(self):
        # For development, allow read access without strict authentication
        # In production, you should enforce proper authentication
        if self.request.method == 'GET':
            return []  # Allow read access for development
        # Require admin permission for write operations
        return [permissions.IsAdminUser()]
    
    def get_env_file_path(self):
        """Get the path to the .env file"""
        from django.conf import settings as django_settings
        backend_env = django_settings.BASE_DIR / '.env'
        if backend_env.exists():
            return backend_env
        root_env = django_settings.BASE_DIR.parent / '.env'
        if root_env.exists():
            return root_env
        return backend_env
    
    def get(self, request):
        """Read and return environment variables from .env file"""
        try:
            env_file = self.get_env_file_path()
            
            if not env_file.exists():
                try:
                    env_file.touch()
                except Exception:
                    pass

            
            env_vars = []
            with open(env_file, 'r') as f:
                for line in f:
                    line = line.strip()
                    # Skip empty lines and comments
                    if not line or line.startswith('#'):
                        if line.startswith('#'):
                            env_vars.append({
                                'key': '',
                                'value': '',
                                'comment': line[1:].strip(),
                                'isComment': True
                            })
                        continue
                    
                    # Parse key=value pairs
                    if '=' in line:
                        key, value = line.split('=', 1)
                        # Determine if value should be hidden (based on key names)
                        is_sensitive = any(keyword in key.upper() for keyword in 
                                         ['SECRET', 'PASSWORD', 'KEY', 'TOKEN', 'CREDENTIAL'])
                        
                        env_vars.append({
                            'key': key.strip(),
                            'value': value.strip(),
                            'isSensitive': is_sensitive,
                            'isComment': False
                        })
            
            return Response({
                'success': True,
                'envVars': env_vars
            })
            
        except Exception as e:
            return Response({
                'success': False,
                'error': f'Failed to read .env file: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def post(self, request):
        """Update environment variables in .env file"""
        try:
            env_vars = request.data.get('envVars', [])
            
            if not isinstance(env_vars, list):
                return Response({
                    'success': False,
                    'error': 'envVars must be an array'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            env_file = self.get_env_file_path()
            
            # Create backup of current .env file
            backup_file = env_file.with_suffix('.env.backup')
            if env_file.exists():
                import shutil
                shutil.copy2(env_file, backup_file)
            
            # Write new .env file
            with open(env_file, 'w') as f:
                for var in env_vars:
                    if var.get('isComment'):
                        if var.get('comment'):
                            f.write(f"# {var['comment']}\n")
                    else:
                        key = var.get('key', '').strip()
                        value = var.get('value', '').strip()
                        if key:
                            f.write(f"{key}={value}\n")
            
            # Reload environment variables
            from dotenv import load_dotenv
            load_dotenv(override=True)
            
            return Response({
                'success': True,
                'message': 'Environment variables updated successfully. Server restart required for changes to take effect.'
            })
            
        except Exception as e:
            return Response({
                'success': False,
                'error': f'Failed to update .env file: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@method_decorator(csrf_exempt, name='dispatch')
class ServerRestartView(APIView):
    """Restart backend services (gunicorn/nginx) so .env changes take effect.

    The restart is scheduled on a short delay in a detached process because
    restarting gunicorn terminates the worker serving this very request.
    """
    permission_classes = [permissions.IsAdminUser]

    ALLOWED_SERVICES = {'gunicorn': 'judie-gunicorn', 'nginx': 'nginx'}

    def get(self, request):
        """Return current status of managed services."""
        import subprocess
        statuses = {}
        for alias, unit in self.ALLOWED_SERVICES.items():
            try:
                result = subprocess.run(
                    ['systemctl', 'is-active', unit],
                    capture_output=True, text=True, timeout=5,
                )
                statuses[alias] = result.stdout.strip() or 'unknown'
            except Exception:
                statuses[alias] = 'unknown'
        return Response({'success': True, 'services': statuses})

    def post(self, request):
        import subprocess
        import tempfile

        requested = request.data.get('services') or ['gunicorn']
        if isinstance(requested, str):
            requested = [requested]
        services = [self.ALLOWED_SERVICES[s] for s in requested if s in self.ALLOWED_SERVICES]
        if not services:
            return Response({
                'success': False,
                'error': f'No valid services. Allowed: {sorted(self.ALLOWED_SERVICES)}'
            }, status=status.HTTP_400_BAD_REQUEST)

        log_path = '/tmp/judie-service-restart.log'
        service_list = ' '.join(services)
        script = f"""#!/bin/bash
exec >>{log_path} 2>&1
echo "=== Restart triggered at $(date) ==="
sleep 2
for svc in {service_list}; do
  echo "Restarting $svc..."
  if sudo -n systemctl restart "$svc" 2>/dev/null; then
    echo "$svc restarted via sudo"
  elif systemctl restart "$svc" 2>/dev/null; then
    echo "$svc restarted directly"
  elif systemctl --user restart "$svc" 2>/dev/null; then
    echo "$svc restarted via user systemd"
  else
    echo "FAILED to restart $svc - grant passwordless sudo for 'systemctl restart $svc' to the gunicorn user"
  fi
done
echo "=== Done at $(date) ==="
"""
        try:
            with tempfile.NamedTemporaryFile('w', suffix='.sh', delete=False) as f:
                f.write(script)
                script_path = f.name
            os.chmod(script_path, 0o700)
            subprocess.Popen(
                ['bash', script_path],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                stdin=subprocess.DEVNULL,
                start_new_session=True,
                close_fds=True,
            )
        except Exception as e:
            return Response({
                'success': False,
                'error': f'Failed to schedule restart: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            'success': True,
            'message': f'Restart scheduled for: {", ".join(services)}. The site will be briefly unavailable.',
            'services': services,
        })


@method_decorator(csrf_exempt, name='dispatch')
class SystemSettingsViewSet(viewsets.ModelViewSet):
    """ViewSet for managing system settings with encryption support"""
    queryset = SystemSettings.objects.all()
    serializer_class = SystemSettingsSerializer
    
    def get_permissions(self):
        # For development, allow read access without strict authentication
        # In production, you should enforce proper authentication
        if self.action in ['list', 'retrieve', 'public', 'by_category', 'upload_attachment', 'generate_favicon']:
            return []  # Allow access for development
        # Require admin permission for write operations
        if self.action in ['create', 'update', 'partial_update', 'destroy', 'bulk_update']:
            return [permissions.IsAdminUser()]
        return []
    
    def get_serializer_class(self):
        if self.action == 'create':
            return SystemSettingsCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return SystemSettingsUpdateSerializer
        return SystemSettingsSerializer
    
    def get_queryset(self):
        queryset = SystemSettings.objects.all()
        category = self.request.query_params.get('category')
        is_public = self.request.query_params.get('public')
        
        if category:
            queryset = queryset.filter(category=category)
        
        # Non-admin users can only see public settings
        if self.request.user.is_authenticated and self.request.user.is_staff:
            # Admin users can see all settings unless public=true is specified
            if is_public == 'true':
                queryset = queryset.filter(is_public=True)
        else:
            # Non-authenticated or non-admin users can only see public settings
            queryset = queryset.filter(is_public=True)
        
        return queryset.order_by('category', 'key')
    
    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'settings': serializer.data})
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response({'success': True, 'setting': SystemSettingsSerializer(serializer.instance).data}, 
                       status=status.HTTP_201_CREATED)
    
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response({'success': True, 'setting': SystemSettingsSerializer(instance).data})
    
    @action(detail=False, methods=['get'])
    def public(self, request):
        """Get all public settings (accessible by non-admin users)"""
        queryset = SystemSettings.objects.filter(is_public=True)
        serializer = SystemSettingsSerializer(queryset, many=True)
        return Response({'success': True, 'settings': serializer.data})
    
    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """Get settings grouped by category"""
        category = request.query_params.get('category')
        if not category:
            return Response({'success': False, 'error': 'Category parameter is required'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        queryset = SystemSettings.objects.filter(category=category)
        if not request.user.is_staff:
            queryset = queryset.filter(is_public=True)
        
        serializer = SystemSettingsSerializer(queryset, many=True)
        return Response({'success': True, 'settings': serializer.data, 'category': category})
    
    @action(detail=False, methods=['post'])
    def bulk_update(self, request):
        """Bulk update multiple settings"""
        settings_data = request.data.get('settings', [])
        if not settings_data:
            return Response({'success': False, 'error': 'No settings provided'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        updated_settings = []
        errors = []
        
        for setting_data in settings_data:
            setting_id = setting_data.get('id')
            if not setting_id:
                errors.append({'error': 'Setting ID is required', 'data': setting_data})
                continue
            
            try:
                setting = SystemSettings.objects.get(id=setting_id)
                # Handle encryption for updates
                if 'value' in setting_data:
                    if setting.is_encrypted:
                        setting.set_value(setting_data['value'])
                    else:
                        setting.value = setting_data['value']
                
                if 'description' in setting_data:
                    setting.description = setting_data['description']
                
                if 'is_public' in setting_data:
                    setting.is_public = setting_data['is_public']
                
                setting.save()
                updated_settings.append(SystemSettingsSerializer(setting).data)
            except SystemSettings.DoesNotExist:
                errors.append({'error': 'Setting not found', 'id': setting_id})
            except Exception as e:
                errors.append({'error': str(e), 'id': setting_id})
        
        return Response({
            'success': True,
            'updated': updated_settings,
            'errors': errors
        })

    @action(detail=False, methods=['post'], parser_classes=[parsers.MultiPartParser, parsers.FormParser])
    def upload_attachment(self, request):
        """Upload a file attachment (such as favicon or logo) for system settings"""
        file_obj = request.FILES.get('file') or request.FILES.get('attachment')
        if not file_obj:
            return Response({'success': False, 'error': 'No file was uploaded'}, status=status.HTTP_400_BAD_REQUEST)
        
        import os
        import uuid
        from django.conf import settings as django_settings
        
        target_dir = os.path.join(django_settings.MEDIA_ROOT, 'favicons')
        os.makedirs(target_dir, exist_ok=True)
        
        ext = os.path.splitext(file_obj.name)[1].lower()
        if not ext:
            ext = '.png'
        filename = f"favicon_{uuid.uuid4().hex[:8]}{ext}"
        filepath = os.path.join(target_dir, filename)
        
        with open(filepath, 'wb+') as destination:
            for chunk in file_obj.chunks():
                destination.write(chunk)
                
        relative_url = f"/media/favicons/{filename}"
        return Response({
            'success': True,
            'url': relative_url,
            'filename': filename
        })

    @action(detail=False, methods=['get'])
    def generate_favicon(self, request):
        """Generate a text-based favicon from the app name setting"""
        from django.http import HttpResponse
        
        try:
            # Get the app name from settings
            app_name_setting = SystemSettings.objects.filter(key='app_name').first()
            app_name = app_name_setting.value if app_name_setting else 'APP'
            
            # Get color from settings or use default
            color_setting = SystemSettings.objects.filter(key='primary_color').first()
            bg_color = color_setting.value if color_setting else '#2563eb'
            
            # Parse the hex color
            bg_color = bg_color.lstrip('#')
            r = int(bg_color[0:2], 16) if len(bg_color) >= 2 else 37
            g = int(bg_color[2:4], 16) if len(bg_color) >= 4 else 99
            b = int(bg_color[4:6], 16) if len(bg_color) >= 6 else 235
            
            # Create a 32x32 image
            size = 32
            image = Image.new('RGB', (size, size), color=(r, g, b))
            draw = ImageDraw.Draw(image)
            
            # Get the first 1-2 characters from app name
            text = app_name[:2].upper()
            
            # Try to use a simple font, fallback to default
            try:
                # Try to use a system font
                font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
            except:
                try:
                    font = ImageFont.truetype("arial.ttf", 20)
                except:
                    font = ImageFont.load_default()
            
            # Calculate text position to center it
            bbox = draw.textbbox((0, 0), text, font=font)
            text_width = bbox[2] - bbox[0]
            text_height = bbox[3] - bbox[1]
            x = (size - text_width) // 2
            y = (size - text_height) // 2
            
            # Draw white text
            draw.text((x, y), text, fill=(255, 255, 255), font=font)
            
            # Convert to bytes
            buffer = BytesIO()
            image.save(buffer, format='PNG')
            buffer.seek(0)
            
            # Return as image response
            response = HttpResponse(buffer.getvalue(), content_type='image/png')
            response['Cache-Control'] = 'public, max-age=3600'  # Cache for 1 hour
            return response
            
        except Exception as e:
            # Fallback: return a simple colored square
            size = 32
            image = Image.new('RGB', (size, size), color=(37, 99, 235))
            buffer = BytesIO()
            image.save(buffer, format='PNG')
            buffer.seek(0)
            
            response = HttpResponse(buffer.getvalue(), content_type='image/png')
            response['Cache-Control'] = 'public, max-age=3600'
            return response




@method_decorator(csrf_exempt, name='dispatch')
class ContactMessageViewSet(viewsets.ModelViewSet):
    """Public contact form submissions; list/update restricted to admins."""
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    def get_queryset(self):
        queryset = ContactMessage.objects.all()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'messages': serializer.data})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)

        # Notify admin by email (non-blocking, failures are ignored)
        try:
            admin_email = getattr(settings, 'ADMIN_EMAIL', 'admin@flown.com')
            message_obj = serializer.instance
            subject = f"New Contact Message: {message_obj.get_subject_display()} from {message_obj.name}"
            body = f"""
Name: {message_obj.name}
Email: {message_obj.email}
Subject: {message_obj.get_subject_display()}

{message_obj.message}
"""
            import threading
            def _send_contact_email():
                try:
                    send_mail(
                        subject,
                        body,
                        getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@flown.com'),
                        [admin_email],
                        fail_silently=True,
                    )
                except Exception as e:
                    print(f"Failed to send contact email notification: {e}")

            threading.Thread(target=_send_contact_email, daemon=True).start()
        except Exception as e:
            print(f"Failed to dispatch contact email notification thread: {e}")

        return Response(
            {'success': True, 'message': ContactMessageSerializer(serializer.instance).data},
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['post'])
    @permission_classes([permissions.IsAdminUser])
    def reply(self, request, pk=None):
        """Send an email reply to the contact and mark the message as replied"""
        message_obj = self.get_object()
        reply_body = (request.data.get('message') or '').strip()

        if not reply_body:
            return Response(
                {'success': False, 'error': 'Reply message is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        subject = f"Re: {message_obj.get_subject_display()}"
        plain_message = f"Hi {message_obj.name},\n\n{reply_body}\n\n--\nThe Actually Doing Team"
        html_message = EmailService.generate_base_html_template(
            title="Message from Actually Doing",
            content=f'''
            <p style="font-size: 16px; line-height: 24px; color: #475569; margin-top: 0;">
              Hi {message_obj.name},
            </p>
            <p style="font-size: 16px; line-height: 24px; color: #475569; white-space: pre-wrap;">{reply_body}</p>
            <p style="font-size: 16px; line-height: 24px; color: #475569; margin-bottom: 0;">
              Thanks,<br>
              <strong>The Actually Doing Team</strong>
            </p>
            ''',
            preheader=f"Re: {message_obj.get_subject_display()}"
        )

        EmailService.send_email(message_obj.email, subject, plain_message, html_message)

        message_obj.status = 'replied'
        message_obj.save(update_fields=['status', 'updated_at'])

        return Response({
            'success': True,
            'message': ContactMessageSerializer(message_obj).data,
        })
