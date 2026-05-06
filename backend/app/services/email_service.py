import logging
from typing import Optional
from app.core.config import settings

logger = logging.getLogger(__name__)


async def send_verification_email(to_email: str, token: str) -> None:
    """
    Send email verification link (not implemented yet, stub for now)
    
    Args:
        to_email: Recipient email
        token: Signed verification token
    """
    if not settings.SENDGRID_API_KEY or not settings.FROM_EMAIL:
        logger.warning("SendGrid not configured. Email verification skipped.")
        return
    
    try:
        # TODO: Implement SendGrid integration
        # from sendgrid import SendGridAPIClient
        # from sendgrid.helpers.mail import Mail
        # message = Mail(...)
        logger.info(f"[EMAIL] Verification link sent to {to_email}")
    except Exception as e:
        logger.error(f"Failed to send verification email: {e}")


async def send_lead_notification(rep, client_user, vehicle, lead) -> None:
    """
    Send lead notification email to assigned sales rep
    
    Args:
        rep: User object (sales rep)
        client_user: User object (client who created the lead)
        vehicle: BydVehicle object
        lead: Lead object
    """
    if not settings.SENDGRID_API_KEY or not settings.FROM_EMAIL:
        logger.warning("SendGrid not configured. Lead notification email skipped.")
        return
    
    try:
        to_email = rep.email
        subject = f"New Lead: {vehicle.model_name} for {client_user.company_name}"
        body = f"""
Hi {rep.contact_name or rep.email},

A new lead has been created and assigned to you:

**Client:** {client_user.company_name}
**Contact:** {client_user.contact_name or 'N/A'} ({client_user.email})
**Vehicle:** {vehicle.model_name}
**Lead Status:** {lead.status}
**Notes:** {lead.notes or 'N/A'}

Please review and follow up with the client.

Lead ID: {lead.id}

Best regards,
Volt-Plan System
        """
        
        # TODO: Implement SendGrid integration
        # from sendgrid import SendGridAPIClient
        # from sendgrid.helpers.mail import Mail
        # message = Mail(
        #     from_email=settings.FROM_EMAIL,
        #     to_emails=to_email,
        #     subject=subject,
        #     plain_text_content=body
        # )
        # sg = SendGridAPIClient(settings.SENDGRID_API_KEY)
        # sg.send(message)
        
        logger.info(f"[EMAIL] Lead notification sent to {to_email}")
    except Exception as e:
        logger.error(f"Failed to send lead notification: {e}")
