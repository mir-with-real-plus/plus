// ===== Navigation & Smooth Scrolling =====
const navLinks = document.querySelectorAll('.nav-link');
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
let isMenuOpen = false;

// Backend + owner configuration (not exposed in UI)
const OWNER_WHATSAPP_NUMBER = '923146810782';
const BACKEND_WHATSAPP_API = '/api/send-whatsapp';

// Hamburger menu toggle
if (hamburger) {
  hamburger.addEventListener('click', () => {
    isMenuOpen = !isMenuOpen;
    navMenu.style.display = isMenuOpen ? 'flex' : 'none';
  });
}

// Navigation link clicks
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    
    // Remove active class from all links
    navLinks.forEach(l => l.classList.remove('active'));
    // Add active class to clicked link
    link.classList.add('active');
    
    // Get target section
    const targetId = link.getAttribute('href').substring(1);
    const targetSection = document.getElementById(targetId);
    
    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Close mobile menu
    if (isMenuOpen) {
      navMenu.style.display = 'none';
      isMenuOpen = false;
    }
  });
});

// Update active nav link on scroll
window.addEventListener('scroll', () => {
  const scrollPosition = window.scrollY + 100;
  
  const sections = document.querySelectorAll('section');
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    
    if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
      const sectionId = section.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${sectionId}`) {
          link.classList.add('active');
        }
      });
    }
  });
});

// ===== Features Tab Switching =====
const tabButtons = document.querySelectorAll('.tab-button');
const tabPanes = document.querySelectorAll('.tab-pane');

tabButtons.forEach(button => {
  button.addEventListener('click', () => {
    // Remove active class from all buttons and panes
    tabButtons.forEach(b => b.classList.remove('active'));
    tabPanes.forEach(p => p.classList.remove('active'));
    
    // Add active class to clicked button and corresponding pane
    button.classList.add('active');
    
    const tabId = button.getAttribute('data-tab');
    const targetPane = document.getElementById(`${tabId}-pane`);
    if (targetPane) {
      targetPane.classList.add('active');
    }
  });
});

// Initialize first tab as active
if (tabButtons.length > 0) {
  tabButtons[0].classList.add('active');
}
if (tabPanes.length > 0) {
  tabPanes[0].classList.add('active');
}

// ===== Registration Form Submission =====
const registrationForm = document.getElementById('registrationForm');

if (registrationForm) {
  registrationForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get form data
    const formData = {
      fullName: document.getElementById('fullName')?.value || '',
      fatherName: document.getElementById('fatherName')?.value || '',
      cnic: document.getElementById('cnic')?.value || '',
      email: document.getElementById('email')?.value || '',
      city: document.getElementById('city')?.value || '',
      country: document.getElementById('country')?.value || '',
      area: document.getElementById('area')?.value || '',
      submissionDate: document.getElementById('submissionDate')?.value || new Date().toISOString().split('T')[0]
    };
    
    // Show processing message
    showNotification('⏳ Processing your registration...', 'info');
    
    // Generate PDF and send to WhatsApp
    await generateAndSendRegistrationPDF(formData);
    
    // Show success with checkmark
    showNotification('✅ Registration submitted successfully! Check WhatsApp for your PDF.', 'success');
    
    // Reset form
    registrationForm.reset();
    document.getElementById('submissionDate').value = new Date().toISOString().split('T')[0];
  });
}

// Theme Toggle
function toggleTheme() {
  document.body.classList.toggle('light-theme');
  localStorage.setItem('theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
}

// Load theme on start
document.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-theme');
  }
  
  // Add toggle button to navbar
  const navContainer = document.querySelector('.nav-container');
  if (navContainer) {
    const existingToggle = navContainer.querySelector('.theme-toggle');
    if (!existingToggle) {
      const themeBtn = document.createElement('button');
      themeBtn.innerHTML = '🌙';
      themeBtn.className = 'theme-toggle';
      themeBtn.title = 'Toggle Dark/Light Mode';
      themeBtn.onclick = (e) => {
        e.preventDefault();
        toggleTheme();
      };
      navContainer.appendChild(themeBtn);
    }
  }
  
  // Set today's date in form
  const submissionDateInput = document.getElementById('submissionDate');
  if (submissionDateInput && !submissionDateInput.value) {
    submissionDateInput.value = new Date().toISOString().split('T')[0];
  }
  
  // Render stories
  if (typeof renderStories === 'function') {
    renderStories();
  }
  
  // Set first nav link as active
  if (navLinks.length > 0) {
    navLinks[0].classList.add('active');
  }
});

// Format registration data for WhatsApp message
function formatRegistrationMessage(data) {
  return `
🎤 *MIR WITH REAL PLUS* 
🎙️ Pakistan's Premier Podcast & TV Platform

━━━━━━━━━━━━━━━━━━━━
✅ *REGISTRATION SUBMITTED*
━━━━━━━━━━━━━━━━━━━━

📋 *Submitted Information:*

👤 Name: ${data.fullName}
👨‍👦 Father: ${data.fatherName}
🆔 CNIC: ${data.cnic}
 Email: ${data.email}
🏙️ City: ${data.city}
📍 Area: ${data.area}
🌍 Country: ${data.country}
📅 Date: ${data.submissionDate}

━━━━━━━━━━━━━━━━━━━━
📎 *Please attach the PDF document*
━━━━━━━━━━━━━━━━━━━━

🌟 *Next Steps:*
✓ Your registration has been received
✓ We will review and contact you within 24-48 hours
✓ Stay tuned for exciting opportunities!

📞 Contact Us:
WhatsApp: +92 314-6810782
Email: mg7364512@gmail.com

Thank you for joining the revolution! 🚀
`.trim();
}

// Generate PDF and send to WhatsApp automatically
async function generateAndSendRegistrationPDF(formData) {
  const pdfContent = `
    <div style="font-family: 'Playfair Display', Georgia, serif; background: linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%); padding: 50px; min-height: 100vh; color: white;">
      <div style="max-width: 900px; margin: 0 auto; background: rgba(19, 24, 41, 0.95); padding: 50px; border-radius: 20px; border: 2px solid #d4af37;">
        
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 40px; border-bottom: 3px solid #d4af37; padding-bottom: 30px;">
          <h1 style="color: #d4af37; margin: 0; font-size: 36px; font-weight: 700;">Mir With Real Plus</h1>
          <p style="color: #fbbf24; margin: 10px 0 5px 0; font-size: 18px; font-weight: 600;">Pakistan's Premier Podcast & TV Show Platform</p>
          <p style="color: #b8bcc4; margin: 0; font-size: 14px;">Professional Registration Submission</p>
        </div>

        <!-- Registration Details -->
        <div style="margin-bottom: 40px;">
          <h2 style="color: #fbbf24; font-size: 24px; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 2px;">✓ Registration Confirmed</h2>
          <p style="color: #b8bcc4; font-size: 14px; margin: 0 0 30px 0; line-height: 1.8;">Thank you for registering with Mir With Real Plus! Your submission has been received and processed. Below is your official registration record.</p>
        </div>

        <!-- Data Table -->
        <div style="margin-bottom: 40px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr style="background: linear-gradient(90deg, #d4af37 0%, #fbbf24 100%);">
              <td style="padding: 15px; color: #0a0e27; font-weight: 700; width: 35%;">Field</td>
              <td style="padding: 15px; color: #0a0e27; font-weight: 700;">Information</td>
            </tr>
            <tr style="background: rgba(212, 175, 55, 0.1);">
              <td style="padding: 15px; color: #fbbf24; font-weight: 600; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">Full Name</td>
              <td style="padding: 15px; color: #ffffff; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">${formData.fullName}</td>
            </tr>
            <tr>
              <td style="padding: 15px; color: #fbbf24; font-weight: 600; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">Father's Name</td>
              <td style="padding: 15px; color: #ffffff; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">${formData.fatherName}</td>
            </tr>
            <tr>
              <td style="padding: 15px; color: #fbbf24; font-weight: 600; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">CNIC Number</td>
              <td style="padding: 15px; color: #ffffff; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">${formData.cnic}</td>
            </tr>
            <tr>
              <td style="padding: 15px; color: #fbbf24; font-weight: 600; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">Email Address</td>
              <td style="padding: 15px; color: #ffffff; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">${formData.email}</td>
            </tr>
            <tr style="background: rgba(212, 175, 55, 0.1);">
              <td style="padding: 15px; color: #fbbf24; font-weight: 600; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">City</td>
              <td style="padding: 15px; color: #ffffff; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">${formData.city}</td>
            </tr>
            <tr>
              <td style="padding: 15px; color: #fbbf24; font-weight: 600; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">Area</td>
              <td style="padding: 15px; color: #ffffff; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">${formData.area}</td>
            </tr>
            <tr style="background: rgba(212, 175, 55, 0.1);">
              <td style="padding: 15px; color: #fbbf24; font-weight: 600; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">Country</td>
              <td style="padding: 15px; color: #ffffff; border-bottom: 1px solid rgba(212, 175, 55, 0.3);">${formData.country}</td>
            </tr>
            <tr>
              <td style="padding: 15px; color: #fbbf24; font-weight: 600;">Submission Date</td>
              <td style="padding: 15px; color: #ffffff;">${formData.submissionDate}</td>
            </tr>
          </table>
        </div>

        <!-- Footer Message -->
        <div style="background: linear-gradient(90deg, #d4af37 0%, #fbbf24 100%); padding: 25px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
          <p style="color: #0a0e27; margin: 0; font-weight: 700; font-size: 16px;">
            ✅ Your registration has been successfully submitted
          </p>
          <p style="color: #1a1f3a; margin: 8px 0 0 0; font-size: 13px;">
            You will be contacted shortly with next steps
          </p>
        </div>

        <!-- Contact Info -->
        <div style="border-top: 2px solid #d4af37; padding-top: 30px;">
          <h3 style="color: #fbbf24; font-size: 16px; margin: 0 0 15px 0; text-transform: uppercase;">� Contact Information</h3>
          <p style="color: #b8bcc4; margin: 10px 0; font-size: 14px;">
            <strong style="color: #d4af37;">Email:</strong> mg7364512@gmail.com
          </p>
          <p style="color: #7a7f88; margin: 20px 0 0 0; font-size: 12px; border-top: 1px solid rgba(212, 175, 55, 0.2); padding-top: 20px;">
            Generated on ${new Date().toLocaleString()} | Document ID: REG-${Date.now()}
          </p>
        </div>

      </div>
    </div>
  `;

  // Create temporary element for PDF
  const element = document.createElement('div');
  element.innerHTML = pdfContent;
  document.body.appendChild(element);

  try {
    // Generate PDF
    if (window.html2pdf) {
      const pdf = html2pdf().set({
        margin: 0.3,
        filename: `Mir_With_Real_Plus_Registration_${formData.fullName.replace(/\s+/g, '_')}_${Date.now()}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
      }).from(element);

      // Generate PDF blob and handle download + backend sending
      const pdfBlob = await pdf.outputPdf('blob');

      // Download to user's device immediately
      const blobUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `Mir_With_Real_Plus_Registration_${formData.fullName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
      link.click();
      URL.revokeObjectURL(blobUrl);

      // Send to backend for owner's WhatsApp delivery (fallback to direct WhatsApp if backend fails)
      const formDataObj = new FormData();
      formDataObj.append('pdf', pdfBlob, `Mir_With_Real_Plus_Registration_${formData.fullName.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
      formDataObj.append('registrationData', JSON.stringify(formData));

      try {
        const response = await fetch(BACKEND_WHATSAPP_API, {
          method: 'POST',
          body: formDataObj
        });

        if (response.ok) {
          console.log('✅ PDF sent to owner via backend');
        } else {
          // Fallback: Open WhatsApp with registration details
          console.log('⚠️ Backend unavailable, using WhatsApp Web fallback');
          openWhatsAppWithDetails(formData, pdfBlob);
        }
      } catch (error) {
        console.log('ℹ️ Backend unavailable, using WhatsApp Web fallback');
        openWhatsAppWithDetails(formData, pdfBlob);
      }
    }
  } catch (error) {
    console.error('PDF generation error:', error);
  } finally {
    document.body.removeChild(element);
  }
}

// Notification system
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  const bgColor = type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6';
  
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1.5rem 2rem;
    background: ${bgColor};
    color: white;
    border-radius: 8px;
    font-weight: 600;
    z-index: 9999;
    animation: slideInRight 0.3s ease;
    box-shadow: 0 10px 25px rgba(0,0,0,0.2);
    max-width: 400px;
    font-size: 14px;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 4000);
}

// ===== WHATSAPP FALLBACK FUNCTION =====
async function openWhatsAppWithDetails(formData, pdfBlob) {
  try {
    // Create WhatsApp message with registration details
    const message = encodeURIComponent(`🎤 *Mir With Real Plus - New Registration*

👤 Name: ${formData.fullName}
👨‍👦 Father: ${formData.fatherName}
🆔 CNIC: ${formData.cnic}
📧 Email: ${formData.email}
🏙️ City: ${formData.city}
📍 Area: ${formData.area}
🌍 Country: ${formData.country}
📅 Date: ${formData.submissionDate}

✅ Registration PDF has been generated and downloaded to user's device.
📎 Please request the user to attach the PDF when contacting you.

*Generated by Mir With Real Plus Registration System*`);

    // Open WhatsApp Web with the message (user will need to send it manually)
    const whatsappUrl = `https://wa.me/923146810782?text=${message}`;
    window.open(whatsappUrl, '_blank');

    console.log('📱 WhatsApp opened with registration details');
  } catch (error) {
    console.error('Error opening WhatsApp:', error);
  }
}

// ===== Responsive Design Handler =====
function handleResize() {
  if (window.innerWidth > 768) {
    if (navMenu) navMenu.style.display = 'flex';
    isMenuOpen = false;
  } else {
    if (navMenu) navMenu.style.display = 'none';
  }
}

window.addEventListener('resize', handleResize);
handleResize();

// Add animation keyframes to document
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

console.log('✅ Mir With Real Plus - JavaScript loaded successfully');

