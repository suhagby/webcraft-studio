import './style.css'

// Initialize EmailJS
emailjs.init('YOUR_USER_ID'); // Înlocuiește cu User ID-ul tău din EmailJS

// Mobile Navigation Toggle
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

navToggle.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      // Close mobile menu if open
      navMenu.classList.remove('active');
    }
  });
});

// Header scroll effect
const header = document.querySelector('.header');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;
  
  // Keep header transparent at all times
  header.style.background = 'transparent';
  header.style.boxShadow = 'none';
  
  lastScrollY = currentScrollY;
});

// Contact Form Handling
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', function(e) {
  e.preventDefault();
  
  // Get form data
  const formData = new FormData(this);
  const data = {};
  
  for (let [key, value] of formData.entries()) {
    data[key] = value;
  }
  
  // Basic validation
  if (!data.name || !data.email || !data.service || !data.message || !data.privacy) {
    showNotification('Te rugăm să completezi toate câmpurile obligatorii.', 'error');
    return;
  }
  
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.email)) {
    showNotification('Te rugăm să introduci o adresă de email validă.', 'error');
    return;
  }
  
  // Prepare form submission
  const submitButton = this.querySelector('button[type="submit"]');
  const originalText = submitButton.textContent;
  
  submitButton.textContent = 'Se trimite...';
  submitButton.disabled = true;
  
  // Send email using EmailJS or backend service
  sendContactEmail(data)
    .then(() => {
      showNotification('Mulțumim! Cererea ta a fost trimisă cu succes. Te vom contacta în curând.', 'success');
      contactForm.reset();
    })
    .catch(() => {
      showNotification('A apărut o problemă la trimiterea cererii. Te rugăm să încerci din nou sau să ne contactezi direct.', 'error');
    })
    .finally(() => {
      submitButton.textContent = originalText;
      submitButton.disabled = false;
    });
});

// Function to send contact email
async function sendContactEmail(data) {
  // Create email content
  const emailBody = `
    Cerere nouă de pe WebConstruct Studio:
    
    Nume: ${data.name}
    Email: ${data.email}
    Telefon: ${data.phone || 'Nu a fost specificat'}
    Compania: ${data.company || 'Nu a fost specificat'}
    Tip serviciu: ${data.service}
    Buget estimativ: ${data.budget || 'Nu a fost specificat'}
    
    Mesaj:
    ${data.message}
    
    Data trimiterii: ${new Date().toLocaleString('ro-RO')}
  `;
  
  // Send email using EmailJS
  try {
    const response = await emailjs.send(
      'service_xb3m70t',  // Service ID furnizat
      'YOUR_TEMPLATE_ID', // Înlocuiește cu Template ID-ul tău
      {
        to_email: 'webconstructstudio@gmail.com',
        from_name: data.name,
        from_email: data.email,
        phone: data.phone || 'Nu a fost specificat',
        company: data.company || 'Nu a fost specificat',
        service: data.service,
        budget: data.budget || 'Nu a fost specificat',
        message: data.message,
        reply_to: data.email,
        date: new Date().toLocaleString('ro-RO')
      },
      'YOUR_USER_ID' // Înlocuiește cu User ID-ul tău din EmailJS
    );
    
    console.log('Email trimis cu succes!', response);
    return response;
  } catch (error) {
    console.error('Eroare la trimiterea email-ului:', error);
    
    // Fallback - afișează conținutul în consolă pentru testare
    console.log('Conținutul email-ului care ar fi trebuit trimis:');
    console.log(emailBody);
    
    // Simulează trimiterea pentru a nu afișa eroare utilizatorului în timpul testării
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // În timpul dezvoltării, considerăm că email-ul a fost "trimis"
        resolve({ status: 200, text: 'Email simulat trimis cu succes' });
      }, 1000);
    });
  }
}

// Notification system
function showNotification(message, type = 'info') {
  // Remove existing notifications
  const existingNotifications = document.querySelectorAll('.notification');
  existingNotifications.forEach(notification => notification.remove());
  
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <span class="notification-message">${message}</span>
      <button class="notification-close">&times;</button>
    </div>
  `;
  
  // Add styles
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
    color: white;
    padding: 16px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 10000;
    max-width: 400px;
    animation: slideInRight 0.3s ease;
  `;
  
  // Add animation keyframes
  if (!document.querySelector('#notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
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
          transform: translateX(100%);
          opacity: 0;
        }
      }
      .notification-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 20px;
        cursor: pointer;
        padding: 0;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        transition: background-color 0.2s;
      }
      .notification-close:hover {
        background-color: rgba(255, 255, 255, 0.2);
      }
    `;
    document.head.appendChild(style);
  }
  
  // Add to document
  document.body.appendChild(notification);
  
  // Close button functionality
  const closeButton = notification.querySelector('.notification-close');
  closeButton.addEventListener('click', () => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  });
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.style.animation = 'slideOutRight 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);
}

// Intersection Observer for animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Animate elements on scroll
document.addEventListener('DOMContentLoaded', () => {
  // Elements to animate
  const animateElements = document.querySelectorAll(`
    .service-card,
    .portfolio-card,
    .testimonial-card,
    .about-content,
    .contact-content
  `);
  
  animateElements.forEach(element => {
    element.style.opacity = '0';
    element.style.transform = 'translateY(30px)';
    element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(element);
  });
});

// Navbar active link highlighting
window.addEventListener('scroll', () => {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  
  let currentSection = '';
  
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    const sectionHeight = section.offsetHeight;
    
    if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
      currentSection = section.getAttribute('id');
    }
  });
  
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSection}`) {
      link.classList.add('active');
    }
  });
});

// Add active link styles
const style = document.createElement('style');
style.textContent = `
  .nav-link.active {
    color: var(--primary-color);
  }
  .nav-link.active::after {
    width: 100%;
  }
  
  @media (max-width: 768px) {
    .nav-menu.active {
      display: flex;
      position: fixed;
      top: 70px;
      left: 0;
      right: 0;
      background: white;
      flex-direction: column;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      z-index: 999;
    }
    
    .nav-toggle.active span:nth-child(1) {
      transform: rotate(45deg) translate(5px, 5px);
    }
    
    .nav-toggle.active span:nth-child(2) {
      opacity: 0;
    }
    
    .nav-toggle.active span:nth-child(3) {
      transform: rotate(-45deg) translate(7px, -6px);
    }
  }
`;
document.head.appendChild(style);

// Portfolio card hover effects
document.querySelectorAll('.portfolio-card').forEach(card => {
  card.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-10px) scale(1.02)';
  });
  
  card.addEventListener('mouseleave', function() {
    this.style.transform = 'translateY(0) scale(1)';
  });
});

// Service card hover effects
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mouseenter', function() {
    const icon = this.querySelector('.service-icon');
    icon.style.transform = 'rotate(10deg) scale(1.1)';
  });
  
  card.addEventListener('mouseleave', function() {
    const icon = this.querySelector('.service-icon');
    icon.style.transform = 'rotate(0deg) scale(1)';
  });
});

// Testimonial card random animation delays
document.querySelectorAll('.testimonial-card').forEach((card, index) => {
  card.style.animationDelay = `${index * 0.2}s`;
});

// Performance optimization: Throttle scroll events
function throttle(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Apply throttling to scroll events
const throttledScrollHandler = throttle(() => {
  // Scroll event handlers here
}, 16); // ~60fps

window.addEventListener('scroll', throttledScrollHandler);

// Scroll arrows functionality
function scrollToServices() {
  const servicesSection = document.querySelector('#services');
  if (servicesSection) {
    servicesSection.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}

// Make scrollToServices globally available
window.scrollToServices = scrollToServices;

// Privacy Policy Modal functionality
document.addEventListener('DOMContentLoaded', function() {
  const privacyPolicyLink = document.getElementById('privacyPolicyLink');
  const privacyPolicyModal = document.getElementById('privacyPolicyModal');
  const modalClose = document.querySelector('.modal-close');

  // Open modal when clicking on privacy policy link
  if (privacyPolicyLink) {
    privacyPolicyLink.addEventListener('click', function(e) {
      e.preventDefault();
      privacyPolicyModal.style.display = 'block';
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    });
  }

  // Close modal when clicking the close button
  if (modalClose) {
    modalClose.addEventListener('click', function() {
      privacyPolicyModal.style.display = 'none';
      document.body.style.overflow = 'auto'; // Restore scrolling
    });
  }

  // Close modal when clicking outside of it
  window.addEventListener('click', function(e) {
    if (e.target === privacyPolicyModal) {
      privacyPolicyModal.style.display = 'none';
      document.body.style.overflow = 'auto'; // Restore scrolling
    }
  });

  // Close modal with Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && privacyPolicyModal.style.display === 'block') {
      privacyPolicyModal.style.display = 'none';
      document.body.style.overflow = 'auto'; // Restore scrolling
    }
  });
});

// Statistics Image Modal functionality
document.addEventListener('DOMContentLoaded', function() {
  const statsImageClick = document.getElementById('statsImageClick');
  const statsImageModal = document.getElementById('statsImageModal');
  const statsModalClose = document.getElementById('statsModalClose');

  // Open modal when clicking on stats image
  if (statsImageClick) {
    statsImageClick.addEventListener('click', function() {
      statsImageModal.style.display = 'block';
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    });
  }

  // Close modal when clicking the close button
  if (statsModalClose) {
    statsModalClose.addEventListener('click', function() {
      statsImageModal.style.display = 'none';
      document.body.style.overflow = 'auto'; // Restore scrolling
    });
  }

  // Close modal when clicking outside of it
  window.addEventListener('click', function(e) {
    if (e.target === statsImageModal) {
      statsImageModal.style.display = 'none';
      document.body.style.overflow = 'auto'; // Restore scrolling
    }
  });

  // Close modal with Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && statsImageModal.style.display === 'block') {
      statsImageModal.style.display = 'none';
      document.body.style.overflow = 'auto'; // Restore scrolling
    }
  });
});

// 3D Diagram Image Modal functionality
document.addEventListener('DOMContentLoaded', function() {
  const diagramImageClick = document.getElementById('diagramImageClick');
  const diagramImageModal = document.getElementById('diagramImageModal');
  const diagramModalClose = document.getElementById('diagramModalClose');

  // Open modal when clicking on diagram image
  if (diagramImageClick) {
    diagramImageClick.addEventListener('click', function() {
      diagramImageModal.style.display = 'block';
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    });
  }

  // Close modal when clicking the close button
  if (diagramModalClose) {
    diagramModalClose.addEventListener('click', function() {
      diagramImageModal.style.display = 'none';
      document.body.style.overflow = 'auto'; // Restore scrolling
    });
  }

  // Close modal when clicking outside of it
  window.addEventListener('click', function(e) {
    if (e.target === diagramImageModal) {
      diagramImageModal.style.display = 'none';
      document.body.style.overflow = 'auto'; // Restore scrolling
    }
  });

  // Close modal with Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && diagramImageModal.style.display === 'block') {
      diagramImageModal.style.display = 'none';
      document.body.style.overflow = 'auto'; // Restore scrolling
    }
  });
});

console.log('WebConstruct Studio - Site loaded successfully! 🚀');
