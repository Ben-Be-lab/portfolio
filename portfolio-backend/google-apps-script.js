function doPost(event) {
  try {
    const data = JSON.parse(event.postData.contents);
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('CONTACT_FORM_SECRET');

    if (!expectedSecret || data.secret !== expectedSecret) {
      return jsonResponse({ success: false, error: 'Unauthorized request.' });
    }

    const { recipient, name, email, subject, message } = data;
    if (![recipient, name, email, subject, message].every((value) => typeof value === 'string' && value.trim())) {
      return jsonResponse({ success: false, error: 'All contact fields are required.' });
    }

    if (name.length > 100 || email.length > 254 || subject.length > 150 || message.length > 5000) {
      return jsonResponse({ success: false, error: 'A contact field exceeds its allowed length.' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return jsonResponse({ success: false, error: 'The sender email address is invalid.' });
    }

    const safeName = name.trim();
    const safeEmail = email.trim();
    const safeSubject = subject.trim().replace(/[\r\n]+/g, ' ');
    const safeMessage = message.trim();
    const htmlMessage = escapeHtml(safeMessage).replace(/\n/g, '<br>');

    GmailApp.sendEmail(
      recipient.trim(),
      `Portfolio contact: ${safeSubject}`,
      `Name: ${safeName}\nEmail: ${safeEmail}\n\nMessage:\n${safeMessage}`,
      {
        htmlBody: `
          <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
            <h2>New portfolio contact</h2>
            <p><strong>Name:</strong> ${escapeHtml(safeName)}</p>
            <p><strong>Email:</strong> ${escapeHtml(safeEmail)}</p>
            <p><strong>Subject:</strong> ${escapeHtml(safeSubject)}</p>
            <p>${htmlMessage}</p>
          </div>
        `,
        replyTo: safeEmail,
      },
    );

    return jsonResponse({ success: true });
  } catch (error) {
    console.error(`Contact email delivery failed: ${error.message}`);
    return jsonResponse({ success: false, error: 'Gmail could not send the notification.' });
  }
}

function authorizeGmail() {
  GmailApp.getAliases();
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
