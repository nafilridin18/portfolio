// ==========================================================================
// PORTFOLIO SCRIPTS — NAFIL ARDUL RIDIN
// Features: Dark/Light Mode, Typewriter, Project Filtering, Clipboard Toast,
// Mobile Menu, Active Scrollspy, and Contact Form Feedback.
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {

  // ---------- 1. Dark / Light Mode Toggle ----------
  const htmlRoot = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  // Check saved preference or fallback to dark
  const savedTheme = localStorage.getItem('nafil_portfolio_theme') || 'dark';
  htmlRoot.setAttribute('data-theme', savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = htmlRoot.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      htmlRoot.setAttribute('data-theme', newTheme);
      localStorage.setItem('nafil_portfolio_theme', newTheme);
      showToast(`Switched to ${newTheme === 'dark' ? 'Dark' : 'Light'} theme`);
    });
  }

  // ---------- 2. Typewriter Effect ----------
  const typewriterElement = document.getElementById('typewriterText');
  if (typewriterElement) {
    const roles = [
      'Machine Learning & Applied AI',
      'Bangla NLP & Factuality Research',
      'Full Stack & Web Engineering',
      'ESP32 IoT & Embedded Systems',
      'Algorithms & Compiler Design',
      'Disaster Relief & Security Systems',
      'Content Strategy & HR Leadership'
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 75;

    function type() {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        typewriterElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 35;
      } else {
        typewriterElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 85;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        typeSpeed = 2000; // Pause at end
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typeSpeed = 400; // Pause before typing next
      }

      setTimeout(type, typeSpeed);
    }

    type();
  }

  // ---------- 3. Project Filter Tabs ----------
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.classList.remove('hidden');
          card.classList.remove('animate-pop-in');
          // Trigger pop animation reflow
          void card.offsetWidth;
          card.classList.add('animate-pop-in');
          card.classList.add('revealed');
        } else {
          card.classList.add('hidden');
          card.classList.remove('animate-pop-in');
        }
      });
    });
  });

  // ---------- 4. Toast Notification & Copy to Clipboard ----------
  const toast = document.getElementById('toastNotification');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }

  // Delegated click listener for copy buttons
  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      e.preventDefault();
      const textToCopy = copyBtn.getAttribute('data-copy');
      navigator.clipboard.writeText(textToCopy).then(() => {
        showToast(`Copied: ${textToCopy}`);
      }).catch(() => {
        showToast('Unable to copy to clipboard');
      });
    }
  });

  // ---------- 5. Mobile Navigation Menu ----------
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileToggle.classList.toggle('open', isOpen);
      mobileToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close when a nav link is clicked
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileToggle.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- 6. Personal Details Focus Button ----------
  const viewBioDetailsBtn = document.getElementById('viewBioDetailsBtn');
  const personalDetailsCard = document.getElementById('personalDetailsCard');
  if (viewBioDetailsBtn && personalDetailsCard) {
    viewBioDetailsBtn.addEventListener('click', () => {
      personalDetailsCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      personalDetailsCard.style.outline = '2px solid var(--peach)';
      personalDetailsCard.style.boxShadow = '0 0 25px var(--peach-glow)';
      setTimeout(() => {
        personalDetailsCard.style.outline = 'none';
        personalDetailsCard.style.boxShadow = 'var(--card-shadow)';
      }, 2000);
    });
  }

  // ---------- 7. Active Nav Link on Scroll (Intersection Observer) ----------
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  // ---------- 8. Contact Form Handler (Real Email Delivery via FormSubmit) ----------
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('.submit-btn');
      const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const subject = document.getElementById('subject').value.trim();
      const message = document.getElementById('message').value.trim();

      // Set Loading UI State
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <span>Sending...</span>
          <svg class="spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-opacity="0.25"/>
            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" stroke-linecap="round"/>
          </svg>
        `;
      }
      formStatus.innerHTML = '<span style="color:var(--text-muted);">⏳ Sending your message directly to Nafil\'s inbox...</span>';

      const formData = new FormData(contactForm);
      formData.set('_subject', subject ? `Portfolio Message: ${subject}` : `New message from ${name} (Portfolio)`);
      formData.set('_replyto', email);

      try {
        const response = await fetch('https://formsubmit.co/ajax/nafilridinssbu@gmail.com', {
          method: 'POST',
          headers: {
            'Accept': 'application/json'
          },
          body: formData
        });

        const data = await response.json();

        if (response.ok && (data.success === 'true' || data.success === true)) {
          formStatus.innerHTML = `✓ Thank you, <strong>${name}</strong>! Your message was delivered straight to my email inbox. I will reply to <em>${email}</em> soon!`;
          formStatus.style.color = 'var(--peach)';
          showToast('Message sent to inbox successfully!');
          contactForm.reset();
        } else if (data.message && data.message.toLowerCase().includes('activation')) {
          formStatus.innerHTML = `📩 <strong>One-time activation required:</strong> FormSubmit just sent an activation link to <em>nafilridinssbu@gmail.com</em>. Please check your Gmail (inbox or Spam folder) and click <strong>"Activate Form"</strong>.`;
          formStatus.style.color = 'var(--peach)';
          showToast('Check your Gmail to activate the form!');
        } else if (data.message && data.message.includes('web server')) {
          formStatus.innerHTML = `⚠️ FormSubmit requires the site to be browsed online (e.g. on GitHub Pages) rather than opened directly as a local HTML file.`;
          formStatus.style.color = '#ef4444';
          showToast('Please test via your GitHub Pages link');
        } else {
          throw new Error(data.message || 'Form submission failed');
        }
      } catch (err) {
        console.error('Contact form delivery error:', err);
        formStatus.innerHTML = `⚠️ Direct delivery failed. Please send an email directly to <a href="mailto:nafilridinssbu@gmail.com" style="color:var(--peach);text-decoration:underline;">nafilridinssbu@gmail.com</a>`;
        formStatus.style.color = '#ef4444';
        showToast('Could not send message. Please email directly.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
        }

        setTimeout(() => {
          if (formStatus.textContent.includes('✓')) {
            formStatus.textContent = '';
          }
        }, 8000);
      }
    });
  }

  // ---------- 9. Profile Picture Interactive Side Dim Light & 3D Tilt ----------
  const avatarCardWrapper = document.getElementById('avatarCardWrapper');
  const avatarFrame = document.getElementById('avatarFrame');

  if (avatarCardWrapper && avatarFrame) {
    let isHovering = false;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let animFrame = null;

    function smoothTilt() {
      if (!isHovering) {
        currentTiltX += (0 - currentTiltX) * 0.12;
        currentTiltY += (0 - currentTiltY) * 0.12;
        if (Math.abs(currentTiltX) < 0.05 && Math.abs(currentTiltY) < 0.05) {
          currentTiltX = 0;
          currentTiltY = 0;
          avatarFrame.style.transform = '';
          cancelAnimationFrame(animFrame);
          animFrame = null;
          return;
        }
      } else {
        currentTiltX += (targetTiltX - currentTiltX) * 0.15;
        currentTiltY += (targetTiltY - currentTiltY) * 0.15;
      }

      avatarFrame.style.transform = `perspective(1000px) rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;
      animFrame = requestAnimationFrame(smoothTilt);
    }

    function updateAvatarLight(e) {
      const rect = avatarCardWrapper.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)); // 0 to 1
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)); // 0 to 1

      // Dynamically track cursor position: light follows cursor directly on whichever side it is
      const outerX = (x * 100).toFixed(1);
      const outerY = (y * 100).toFixed(1);
      const outerShiftX = ((x - 0.5) * 36).toFixed(1);
      const outerShiftY = ((y - 0.5) * 24).toFixed(1);

      avatarCardWrapper.style.setProperty('--outer-light-x', `${outerX}%`);
      avatarCardWrapper.style.setProperty('--outer-light-y', `${outerY}%`);
      avatarCardWrapper.style.setProperty('--outer-shift-x', `${outerShiftX}px`);
      avatarCardWrapper.style.setProperty('--outer-shift-y', `${outerShiftY}px`);

      // Gentle 3D tilt coordinates
      targetTiltX = (y - 0.5) * -12;
      targetTiltY = (x - 0.5) * 12;
    }

    avatarCardWrapper.addEventListener('mouseenter', (e) => {
      isHovering = true;
      updateAvatarLight(e);
      if (!animFrame) {
        animFrame = requestAnimationFrame(smoothTilt);
      }
    });

    avatarCardWrapper.addEventListener('mousemove', (e) => {
      updateAvatarLight(e);
      if (!animFrame) {
        animFrame = requestAnimationFrame(smoothTilt);
      }
    });

    avatarCardWrapper.addEventListener('mouseleave', () => {
      isHovering = false;
      targetTiltX = 0;
      targetTiltY = 0;
    });
  }

  // ---------- 10. Scroll Slide & Pop Appear Reveal Observer ----------
  const revealTargets = document.querySelectorAll(
    '.slide-appear-up, .slide-appear-down, .slide-appear-left, .slide-appear-right, .pop-appear, .blur-reveal, .section-header, .section-kicker, .section-header-editorial, .about-layout, .skill-category-card, .research-card, .project-card, .pj-item, .career-row, .lang-ring-card, .timeline-card, .edu-card, .cert-card, .dual-column-card, .profile-card, .contact-card, .social-panel, .contact-form'
  );

  revealTargets.forEach(el => {
    // If element doesn't have an explicit animation class, give it slide-appear-up
    if (!el.classList.contains('slide-appear-up') &&
        !el.classList.contains('slide-appear-down') &&
        !el.classList.contains('slide-appear-left') &&
        !el.classList.contains('slide-appear-right') &&
        !el.classList.contains('pop-appear') &&
        !el.classList.contains('blur-reveal')) {
      el.classList.add('slide-appear-up');
    }
  });

  // Apply sequential stagger to grid children
  const gridGroups = document.querySelectorAll('.skills-wrapper, .projects-grid, .timeline, .edu-grid, .certifications-grid');
  gridGroups.forEach(grid => {
    Array.from(grid.children).forEach((child, idx) => {
      if (!child.className.includes('stagger-')) {
        child.classList.add(`stagger-${(idx % 12) + 1}`);
      }
    });
  });

  function checkAndRevealVisible() {
    const windowH = window.innerHeight || document.documentElement.clientHeight;
    revealTargets.forEach(el => {
      if (!el.classList.contains('revealed')) {
        const rect = el.getBoundingClientRect();
        // If element is in view or near viewport
        if (rect.top <= windowH * 0.95 && rect.bottom >= 0) {
          el.classList.add('revealed');
        }
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '80px 0px 80px 0px',
      threshold: 0.05
    });

    revealTargets.forEach(el => {
      revealObserver.observe(el);
    });
  } else {
    // Fallback only for legacy browsers without IntersectionObserver
    let isScrollTicking = false;
    window.addEventListener('scroll', () => {
      if (!isScrollTicking) {
        requestAnimationFrame(() => {
          checkAndRevealVisible();
          isScrollTicking = false;
        });
        isScrollTicking = true;
      }
    }, { passive: true });
  }

  // Initial check so above-the-fold content appears immediately
  checkAndRevealVisible();

  // ---------- 11. Skills Category Filters, Live Search & Mobile Slideshow ----------
  const skillFilterBtns = document.querySelectorAll('.skill-filter-btn');
  const skillCategoryCards = document.querySelectorAll('.skill-category-card');
  const skillSearchInput = document.getElementById('skillSearchInput');
  const skillsWrapper = document.getElementById('skillsWrapper');
  const skillsPrevBtn = document.getElementById('skillsPrevBtn');
  const skillsNextBtn = document.getElementById('skillsNextBtn');
  const skillsDots = document.querySelectorAll('.slider-dot');
  const skillsSlideCounter = document.getElementById('skillsSlideCounter');

  let currentSkillIndex = 0;
  const totalSkillCards = skillCategoryCards.length;

  function scrollToSkillCard(index, smooth = true) {
    if (index < 0) index = 0;
    if (index >= totalSkillCards) index = totalSkillCards - 1;
    currentSkillIndex = index;

    if (skillsWrapper && window.innerWidth <= 768) {
      const targetCard = skillCategoryCards[currentSkillIndex];
      if (targetCard) {
        skillsWrapper.scrollTo({
          left: targetCard.offsetLeft - skillsWrapper.offsetLeft,
          behavior: smooth ? 'smooth' : 'auto'
        });
      }
    }

    // Update dots
    skillsDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSkillIndex);
    });

    // Update slide counter
    if (skillsSlideCounter) {
      skillsSlideCounter.textContent = `${currentSkillIndex + 1} / ${totalSkillCards}`;
    }

    // Sync corresponding category filter tab
    const targetCard = skillCategoryCards[currentSkillIndex];
    if (targetCard) {
      const cat = targetCard.getAttribute('data-skill-category');
      skillFilterBtns.forEach(btn => {
        const filterVal = btn.getAttribute('data-skill-filter');
        const isMatch = (filterVal === cat);
        if (filterVal !== 'all') {
          btn.classList.toggle('active', isMatch);
          btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        } else {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        }
      });
    }
  }

  // Next / Prev button triggers
  if (skillsPrevBtn) {
    skillsPrevBtn.addEventListener('click', () => {
      scrollToSkillCard((currentSkillIndex - 1 + totalSkillCards) % totalSkillCards);
    });
  }
  if (skillsNextBtn) {
    skillsNextBtn.addEventListener('click', () => {
      scrollToSkillCard((currentSkillIndex + 1) % totalSkillCards);
    });
  }

  // Dots click navigation
  skillsDots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      scrollToSkillCard(idx);
    });
  });

  // Track touch/scroll movements on mobile skills wrapper
  if (skillsWrapper) {
    let scrollDebounce;
    skillsWrapper.addEventListener('scroll', () => {
      if (window.innerWidth > 768) return;
      clearTimeout(scrollDebounce);
      scrollDebounce = setTimeout(() => {
        const scrollLeft = skillsWrapper.scrollLeft;
        const width = skillsWrapper.clientWidth || 1;
        const newIndex = Math.round(scrollLeft / width);
        if (newIndex >= 0 && newIndex < totalSkillCards && newIndex !== currentSkillIndex) {
          currentSkillIndex = newIndex;
          skillsDots.forEach((d, i) => d.classList.toggle('active', i === currentSkillIndex));
          if (skillsSlideCounter) {
            skillsSlideCounter.textContent = `${currentSkillIndex + 1} / ${totalSkillCards}`;
          }
          const targetCard = skillCategoryCards[currentSkillIndex];
          if (targetCard) {
            const cat = targetCard.getAttribute('data-skill-category');
            skillFilterBtns.forEach(btn => {
              const filterVal = btn.getAttribute('data-skill-filter');
              const isMatch = (filterVal === cat);
              btn.classList.toggle('active', isMatch);
              btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
            });
          }
        }
      }, 40);
    }, { passive: true });
  }

  // Filter tabs handling
  if (skillFilterBtns.length > 0 && skillCategoryCards.length > 0) {
    skillFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        skillFilterBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const filterVal = btn.getAttribute('data-skill-filter');

        if (window.innerWidth <= 768) {
          // On mobile: unhide all cards for seamless swipe, and slide directly to selected card
          skillCategoryCards.forEach(c => c.classList.remove('hidden'));
          if (filterVal === 'all') {
            scrollToSkillCard(0);
          } else {
            const matchIndex = Array.from(skillCategoryCards).findIndex(
              c => c.getAttribute('data-skill-category') === filterVal
            );
            if (matchIndex !== -1) {
              scrollToSkillCard(matchIndex);
            }
          }
        } else {
          // On desktop: show/hide cards with smooth reveal
          skillCategoryCards.forEach(card => {
            const category = card.getAttribute('data-skill-category');
            if (filterVal === 'all' || category === filterVal) {
              card.classList.remove('hidden');
              card.style.opacity = '0';
              card.style.transform = 'translateY(12px)';
              setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
              }, 30);
            } else {
              card.classList.add('hidden');
            }
          });
        }
      });
    });
  }

  // Live search input handling
  if (skillSearchInput) {
    skillSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim().toLowerCase();
      const allPills = document.querySelectorAll('.skill-pill');

      if (!query) {
        allPills.forEach(p => p.classList.remove('highlight'));
        skillCategoryCards.forEach(c => c.classList.remove('hidden'));
        return;
      }

      let firstMatchedIndex = -1;
      skillCategoryCards.forEach((card, idx) => {
        const pillsInCard = card.querySelectorAll('.skill-pill');
        let cardHasMatch = false;

        pillsInCard.forEach(pill => {
          const text = pill.textContent.toLowerCase();
          if (text.includes(query)) {
            pill.classList.add('highlight');
            cardHasMatch = true;
          } else {
            pill.classList.remove('highlight');
          }
        });

        if (window.innerWidth <= 768) {
          card.classList.remove('hidden');
          if (cardHasMatch && firstMatchedIndex === -1) {
            firstMatchedIndex = idx;
          }
        } else {
          if (cardHasMatch) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        }
      });

      // On mobile, auto-slide to first matching domain card
      if (window.innerWidth <= 768 && firstMatchedIndex !== -1) {
        scrollToSkillCard(firstMatchedIndex);
      }
    });
  }

  // Touch Swipe & Scrubbing for Dynamic Tech Marquee Ribbon
  const marqueeContainer = document.querySelector('.marquee-track-container');
  const marqueeTrack = document.querySelector('.marquee-track');
  const marqueeGroups = document.querySelectorAll('.marquee-group');

  if (marqueeContainer && marqueeTrack && marqueeGroups.length > 0) {
    let touchStartX = 0;
    let isTouching = false;
    let manualOffset = 0;

    marqueeContainer.addEventListener('touchstart', (e) => {
      isTouching = true;
      touchStartX = e.touches[0].clientX;
      marqueeGroups.forEach(g => g.style.animationPlayState = 'paused');
    }, { passive: true });

    marqueeContainer.addEventListener('touchmove', (e) => {
      if (!isTouching) return;
      const currentX = e.touches[0].clientX;
      const diffX = currentX - touchStartX;
      manualOffset += diffX * 0.45;
      marqueeTrack.style.transform = `translate3d(${manualOffset}px, 0, 0)`;
      touchStartX = currentX;
    }, { passive: true });

    marqueeContainer.addEventListener('touchend', () => {
      isTouching = false;
      marqueeTrack.style.transition = 'transform 0.35s ease-out';
      marqueeTrack.style.transform = 'translate3d(0, 0, 0)';
      setTimeout(() => {
        marqueeTrack.style.transition = '';
        manualOffset = 0;
        marqueeGroups.forEach(g => g.style.animationPlayState = 'running');
      }, 350);
    }, { passive: true });
  }

  // ---------- 12. Dynamic Co-Curricular & Awards Tab Filtering ----------
  const actFilterBtns = document.querySelectorAll('.act-filter-btn');
  const actItems = document.querySelectorAll('.activity-item');
  const awardBoxes = document.querySelectorAll('.award-box');
  const actColumnCard = document.getElementById('activitiesColumnCard');
  const awardColumnCard = document.getElementById('awardsColumnCard');
  const actGrid = document.getElementById('activitiesAwardsGrid');

  if (actFilterBtns.length > 0) {
    actFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        actFilterBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const filter = btn.getAttribute('data-act-filter');

        let visibleActs = 0;
        let visibleAwards = 0;

        // Filter activity items
        actItems.forEach(item => {
          const category = item.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            item.classList.remove('hidden');
            item.style.opacity = '0';
            item.style.transform = 'translateY(12px)';
            setTimeout(() => {
              item.style.opacity = '1';
              item.style.transform = 'translateY(0)';
            }, 30);
            visibleActs++;
          } else {
            item.classList.add('hidden');
          }
        });

        // Filter award boxes
        awardBoxes.forEach(box => {
          const category = box.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            box.classList.remove('hidden');
            box.style.opacity = '0';
            box.style.transform = 'translateY(12px)';
            setTimeout(() => {
              box.style.opacity = '1';
              box.style.transform = 'translateY(0)';
            }, 30);
            visibleAwards++;
          } else {
            box.classList.add('hidden');
          }
        });

        // Smart column card layout handling
        if (actColumnCard && awardColumnCard && actGrid) {
          if (visibleActs === 0 && visibleAwards > 0) {
            actColumnCard.classList.add('hidden');
            awardColumnCard.classList.remove('hidden');
            actGrid.classList.add('collapsed-activities');
            actGrid.classList.remove('collapsed-awards');
          } else if (visibleAwards === 0 && visibleActs > 0) {
            awardColumnCard.classList.add('hidden');
            actColumnCard.classList.remove('hidden');
            actGrid.classList.add('collapsed-awards');
            actGrid.classList.remove('collapsed-activities');
          } else {
            actColumnCard.classList.remove('hidden');
            awardColumnCard.classList.remove('hidden');
            actGrid.classList.remove('collapsed-awards');
            actGrid.classList.remove('collapsed-activities');
          }
        }
      });
    });
  }

  // ---------- 13. Scroll Progress Indicator, Elevated Navbar & Back-To-Top Button ----------
  const navbar = document.getElementById('navbar');
  const navProgressBar = document.getElementById('navProgressBar');
  const backToTopBtn = document.getElementById('backToTop');
  const progressRingCircle = document.getElementById('progressRingCircle');
  const ringCircumference = 2 * Math.PI * 19; // ~119.38

  if (progressRingCircle) {
    progressRingCircle.style.strokeDasharray = `${ringCircumference}`;
    progressRingCircle.style.strokeDashoffset = `${ringCircumference}`;
  }

  let isScrollRunning = false;

  function updateScrollEffects() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = scrollHeight > 0 ? Math.min(1, Math.max(0, scrollTop / scrollHeight)) : 0;

    // Update Top Reading Progress Bar
    if (navProgressBar) {
      navProgressBar.style.width = `${(progress * 100).toFixed(1)}%`;
    }

    // Update Circular Progress on Back-To-Top Button
    if (progressRingCircle) {
      const offset = ringCircumference - progress * ringCircumference;
      progressRingCircle.style.strokeDashoffset = `${offset.toFixed(2)}`;
    }

    // Navbar elevated state (smooth transition once scrolled past hero header)
    if (navbar) {
      if (scrollTop > 45) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Back to top visibility
    if (backToTopBtn) {
      if (scrollTop > 420) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }

    isScrollRunning = false;
  }

  window.addEventListener('scroll', () => {
    if (!isScrollRunning) {
      requestAnimationFrame(updateScrollEffects);
      isScrollRunning = true;
    }
  }, { passive: true });

  // Initial calculation
  updateScrollEffects();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- 15. Tactile Interactive Mouse Spotlight for Cards ----------
  const spotlightCards = document.querySelectorAll(
    '.research-card, .pj-flagship-card, .project-card, .skill-category-card, .profile-card, .career-row, .lang-ring-card, .timeline-content, .cert-card, .award-box, .activity-item, .contact-card'
  );

  spotlightCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--card-mouse-x', `${x.toFixed(1)}px`);
      card.style.setProperty('--card-mouse-y', `${y.toFixed(1)}px`);
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--card-mouse-x', `-500px`);
      card.style.setProperty('--card-mouse-y', `-500px`);
    });
  });

  // ---------- 16. Dynamic Interactive Neural Constellation & Cursor Aura Background ----------
  const bgCanvas = document.getElementById('bgDynamicCanvas');
  const bgCursorGlow = document.getElementById('bgCursorGlow');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (bgCanvas) {
    const ctx = bgCanvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { x: -9999, y: -9999, active: false };
    const glowPos = { x: width * 0.5, y: height * 0.35 };
    let lastScrollY = window.pageYOffset || 0;
    let scrollVelocity = 0;
    let particles = [];
    let pulses = [];
    let rafId = null;

    function getThemeColors() {
      const isLight = htmlRoot.getAttribute('data-theme') === 'light';
      return isLight
        ? {
            node: [217, 111, 78],
            nodeAccent: [163, 106, 79],
            line: [217, 111, 78],
            pulse: [186, 84, 52],
            nodeAlpha: 0.42,
            lineAlpha: 0.16
          }
        : {
            node: [245, 169, 127],
            nodeAccent: [255, 213, 194],
            line: [245, 169, 127],
            pulse: [255, 213, 194],
            nodeAlpha: 0.55,
            lineAlpha: 0.18
          };
    }

    function createParticles() {
      const isMobile = width < 768;
      const count = isMobile ? 36 : Math.min(62, Math.max(40, Math.floor((width * height) / 26000)));
      const speedScale = isMobile ? 0.72 : 0.42;
      particles = [];
      for (let i = 0; i < count; i++) {
        const depth = 0.55 + Math.random() * 0.75;
        const angle = Math.random() * Math.PI * 2;
        const mag = (0.35 + Math.random() * 0.65) * speedScale * depth;
        const baseVx = Math.cos(angle) * mag;
        const baseVy = Math.sin(angle) * mag;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: baseVx,
          vy: baseVy,
          baseVx,
          baseVy,
          radius: (isMobile ? 1.35 : 1.15) + Math.random() * 1.55 * depth,
          depth,
          phase: Math.random() * Math.PI * 2,
          accent: Math.random() > 0.72
        });
      }
    }

    function resizeCanvas(forceRebuild = false) {
      const prevWidth = width;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      bgCanvas.width = Math.floor(width * dpr);
      bgCanvas.height = Math.floor(height * dpr);
      bgCanvas.style.width = `${width}px`;
      bgCanvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Avoid resetting particles when mobile browser URL bar hides/shows on scroll
      if (forceRebuild || particles.length === 0 || Math.abs(width - prevWidth) > 30) {
        createParticles();
      }
    }

    resizeCanvas(true);

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => resizeCanvas(false), 160);
    }, { passive: true });

    const isFineMouseDevice = () =>
      window.innerWidth > 768 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !isFineMouseDevice()) {
        pointer.active = false;
        if (bgCursorGlow) bgCursorGlow.classList.remove('active');
        return;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (bgCursorGlow && !bgCursorGlow.classList.contains('active')) {
        bgCursorGlow.classList.add('active');
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      pointer.active = false;
      if (bgCursorGlow) bgCursorGlow.classList.remove('active');
    });

    window.addEventListener('scroll', () => {
      const currentY = window.pageYOffset || 0;
      const delta = currentY - lastScrollY;
      scrollVelocity = Math.max(-18, Math.min(18, scrollVelocity + delta * 0.04));
      lastScrollY = currentY;
    }, { passive: true });

    function drawFrame(time) {
      ctx.clearRect(0, 0, width, height);
      const colors = getThemeColors();
      const isMobileView = width <= 768 || !isFineMouseDevice();
      const connectionDist = isMobileView ? 132 : 155;
      const pointerDist = 190;
      const usePointerEffect = pointer.active && !isMobileView;

      // Smooth cursor aura glow tracking (desktop mouse only)
      if (bgCursorGlow && usePointerEffect) {
        glowPos.x += (pointer.x - glowPos.x) * 0.09;
        glowPos.y += (pointer.y - glowPos.y) * 0.09;
        bgCursorGlow.style.transform = `translate3d(${(glowPos.x - 280).toFixed(1)}px, ${(glowPos.y - 280).toFixed(1)}px, 0)`;
      }

      // Decay scroll velocity smoothly
      scrollVelocity *= 0.91;

      // Update & draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Desktop mouse flow-around interaction ONLY (zero touch/hand interaction on phone)
        if (usePointerEffect) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < pointerDist * pointerDist && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const falloff = 1 - dist / pointerDist;

            // Tangential swirl so particles glide gracefully around the cursor like air currents
            const swirl = falloff * 0.11;
            p.vx += (-ny * swirl);
            p.vy += (nx * swirl);

            // Soft radial push inside inner comfort zone so particles never gather or pile up
            if (dist < pointerDist * 0.72) {
              const push = (1 - dist / (pointerDist * 0.72)) * 0.24;
              p.vx += nx * push;
              p.vy += ny * push;
            }
          }
        }

        // Smoothly relax velocity back toward natural ambient drift so particles always keep flowing
        p.vx += (p.baseVx - p.vx) * 0.035;
        p.vy += (p.baseVy - p.vy) * 0.035;

        // Cap speed so motion stays silky and refined
        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 2.2) {
          p.vx = (p.vx / speed) * 2.2;
          p.vy = (p.vy / speed) * 2.2;
        }

        // Gentle autonomous organic wave drift so phone view stays visibly alive & fluid
        const waveX = Math.sin(time * 0.0007 + p.phase) * 0.12;
        const waveY = Math.cos(time * 0.0006 + p.phase) * 0.12;

        p.x += p.vx + waveX;
        p.y += p.vy + waveY - (isMobileView ? 0 : scrollVelocity * 0.14 * p.depth);

        // Wrap around viewport edges cleanly
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        // Draw connections to neighboring nodes
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < connectionDist) {
            let alpha = (1 - dist / connectionDist) * (isMobileView ? colors.lineAlpha * 1.25 : colors.lineAlpha);

            // Boost line luminosity near cursor (desktop mouse only)
            if (usePointerEffect) {
              const midX = (p.x + q.x) * 0.5;
              const midY = (p.y + q.y) * 0.5;
              const mDist = Math.hypot(pointer.x - midX, pointer.y - midY);
              if (mDist < pointerDist) {
                alpha += (1 - mDist / pointerDist) * 0.22;
              }
            }

            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${colors.line[0]}, ${colors.line[1]}, ${colors.line[2]}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();

            // Occasionally spawn a traveling neural signal pulse along a connection
            if (pulses.length < 7 && Math.random() < 0.00055) {
              pulses.push({ from: p, to: q, t: 0, speed: 0.012 + Math.random() * 0.015 });
            }
          }
        }

        // Draw subtle cursor tether lines (desktop mouse only)
        if (usePointerEffect) {
          const mdx = pointer.x - p.x;
          const mdy = pointer.y - p.y;
          const mDist = Math.hypot(mdx, mdy);
          if (mDist < pointerDist * 0.85) {
            const mAlpha = (1 - mDist / (pointerDist * 0.85)) * 0.24;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${colors.nodeAccent[0]}, ${colors.nodeAccent[1]}, ${colors.nodeAccent[2]}, ${mAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }

        // Draw luminous node with gentle breathing pulse
        const twinkle = prefersReducedMotion ? 0.85 : 0.65 + 0.35 * Math.sin(time * 0.0018 + p.phase);
        const rgb = p.accent ? colors.nodeAccent : colors.node;
        const alpha = colors.nodeAlpha * twinkle;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.fill();

        if (p.accent) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 3.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(alpha * 0.16).toFixed(3)})`;
          ctx.fill();
        }
      }

      // Update & draw traveling neural pulses
      for (let k = pulses.length - 1; k >= 0; k--) {
        const pulse = pulses[k];
        pulse.t += pulse.speed;
        if (pulse.t >= 1) {
          pulses.splice(k, 1);
          continue;
        }
        const px = pulse.from.x + (pulse.to.x - pulse.from.x) * pulse.t;
        const py = pulse.from.y + (pulse.to.y - pulse.from.y) * pulse.t;
        const fade = Math.sin(pulse.t * Math.PI);

        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${colors.pulse[0]}, ${colors.pulse[1]}, ${colors.pulse[2]}, ${(0.85 * fade).toFixed(3)})`;
        ctx.fill();
      }

      if (!document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    rafId = requestAnimationFrame(drawFrame);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!rafId) {
        rafId = requestAnimationFrame(drawFrame);
      }
    });
  }

  // ---------- 17. Cinematic Hero Choreography (HELLO, WORLD! -> NAFIL ARDUL RIDIN -> Rising Portrait) ----------
  const heroSection = document.querySelector('.hero');
  const heroNameEl = document.getElementById('heroName');
  const heroNameText = document.getElementById('heroNameText');

  if (heroSection && heroNameEl && heroNameText) {
    const startStr = heroNameEl.getAttribute('data-start') || 'HELLO, WORLD!';
    const endStr = heroNameEl.getAttribute('data-end') || 'NAFIL ARDUL RIDIN';
    const shouldAnimate = htmlRoot.classList.contains('hero-anim') && !prefersReducedMotion;

    if (!shouldAnimate) {
      heroNameText.textContent = endStr;
      heroSection.classList.add('is-play');
    } else {
      heroNameText.textContent = startStr;
      const len = Math.max(startStr.length, endStr.length);

      setTimeout(() => {
        let it = 0;
        const scrambleTimer = setInterval(() => {
          it += 0.55;
          const cut = Math.floor(it);
          let output = '';
          for (let i = 0; i < len; i++) {
            output += i < cut ? (endStr.charAt(i) || '') : (startStr.charAt(i) || '');
          }
          heroNameText.textContent = output;

          if (cut >= len) {
            clearInterval(scrambleTimer);
            heroNameText.textContent = endStr;
            setTimeout(() => {
              heroSection.classList.add('is-play');
            }, 180);
          }
        }, 38);
      }, 650);

      // Failsafe so hero never gets stuck hidden
      setTimeout(() => {
        if (!heroSection.classList.contains('is-play')) {
          heroNameText.textContent = endStr;
          heroSection.classList.add('is-play');
        }
      }, 3600);
    }
  }

  // ---------- 18. Animated Count-Up Metrics ([data-count]) ----------
  const countEls = document.querySelectorAll('[data-count]');
  if (countEls.length > 0) {
    const animateCount = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      if (isNaN(target)) return;
      if (prefersReducedMotion) {
        el.textContent = target.toLocaleString();
        return;
      }
      const duration = 1200;
      const startTime = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased).toLocaleString();
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const countObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    countEls.forEach((el) => countObserver.observe(el));
  }

  // ---------- 19. Scroll-Lit Word-by-Word About Bio ----------
  const aboutTextEl = document.getElementById('aboutText');
  if (aboutTextEl) {
    const words = Array.from(aboutTextEl.querySelectorAll('.word'));
    const updateScrollLitWords = () => {
      if (prefersReducedMotion) {
        words.forEach((w) => w.classList.add('lit'));
        return;
      }
      const rect = aboutTextEl.getBoundingClientRect();
      const viewH = window.innerHeight || document.documentElement.clientHeight;
      const startY = viewH * 0.88;
      const endY = viewH * 0.28;
      const rawProgress = (startY - rect.top) / (startY - endY + rect.height * 0.45);
      const progress = Math.max(0.12, Math.min(1, rawProgress));
      const litCount = Math.ceil(progress * words.length);

      words.forEach((w, idx) => {
        if (idx < litCount) w.classList.add('lit');
        else w.classList.remove('lit');
      });
    };

    let litTicking = false;
    window.addEventListener('scroll', () => {
      if (!litTicking) {
        requestAnimationFrame(() => {
          updateScrollLitWords();
          litTicking = false;
        });
        litTicking = true;
      }
    }, { passive: true });
    updateScrollLitWords();
  }

  // ---------- 20. Animated SVG Language Proficiency Rings ----------
  const langCards = document.querySelectorAll('.lang-ring-card');
  if (langCards.length > 0) {
    const ringCircumferenceLang = 2 * Math.PI * 50; // ~314.16
    const langObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const card = entry.target;
        const pct = parseInt(card.getAttribute('data-percent') || '0', 10);
        const fillCircle = card.querySelector('.ring-fill');
        const pctNum = card.querySelector('.lang-pct-num');

        if (fillCircle) {
          const offset = ringCircumferenceLang * (1 - pct / 100);
          fillCircle.style.strokeDashoffset = `${offset.toFixed(2)}`;
        }
        if (pctNum) {
          if (prefersReducedMotion) {
            pctNum.textContent = pct;
          } else {
            const start = performance.now();
            const stepPct = (now) => {
              const t = Math.min(1, (now - start) / 1100);
              pctNum.textContent = Math.round(pct * (1 - Math.pow(1 - t, 3)));
              if (t < 1) requestAnimationFrame(stepPct);
            };
            requestAnimationFrame(stepPct);
          }
        }
        obs.unobserve(card);
      });
    }, { threshold: 0.35 });

    langCards.forEach((card) => langObserver.observe(card));
  }

  // ---------- 21. Subtle 3D Tilt Hover on Editorial Cards ----------
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5.5).toFixed(2)}deg) rotateY(${(x * 5.5).toFixed(2)}deg) translateY(-4px)`;
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

});
