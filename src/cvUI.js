/**
 * CV UI Controller.
 * Manages the paper-style Korean stationery modal dialog,
 * floating interaction prompts, and the collapsible progress panel.
 */

export class CVUI {
  /**
   * @param {object} options
   * @param {HTMLElement} options.container Canvas wrapper or root UI container
   * @param {import('./cvManager.js').CVManager} options.cvManager
   * @param {import('./input.js').InputManager} options.inputManager
   */
  constructor({ container, cvManager, inputManager }) {
    this.container = container;
    this.cvManager = cvManager;
    this.inputManager = inputManager;
    this.currentStorefront = null;
    this.isOpen = false;
    this.isProgressExpanded = false;

    this.initElements();
    this.bindEvents();
    this.renderProgress(this.cvManager.getProgress());
  }

  initElements() {
    // 1. Proximity Prompt
    let prompt = this.container.querySelector('#interactionPrompt');
    if (!prompt) {
      prompt = document.createElement('div');
      prompt.id = 'interactionPrompt';
      prompt.className = 'interaction-prompt hidden';
      this.container.appendChild(prompt);
    }
    this.promptEl = prompt;

    // 2. Progress Panel (Collapsible)
    let progressPanel = this.container.querySelector('#cvProgressPanel');
    if (!progressPanel) {
      progressPanel = document.createElement('aside');
      progressPanel.id = 'cvProgressPanel';
      progressPanel.className = 'cv-progress-panel collapsed';
      this.container.appendChild(progressPanel);
    }
    this.progressPanelEl = progressPanel;

    // 3. Modal Overlay
    let modalOverlay = this.container.querySelector('#cvModalOverlay');
    if (!modalOverlay) {
      modalOverlay = document.createElement('div');
      modalOverlay.id = 'cvModalOverlay';
      modalOverlay.className = 'cv-modal-overlay hidden';
      modalOverlay.innerHTML = `
        <div class="cv-modal-paper" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <div class="washi-tape"></div>
          <header class="modal-header">
            <div class="modal-store-info">
              <span class="modal-pictogram" id="modalPictogram">☕</span>
              <div>
                <h2 id="modalStoreName" class="modal-store-name">Cafetería</h2>
                <span id="modalSectionBadge" class="modal-section-badge">Sobre mí</span>
              </div>
            </div>
            <button type="button" class="modal-close-icon-btn" id="modalCloseIconBtn" aria-label="Cerrar ventana">&times;</button>
          </header>
          <div class="modal-body" id="modalBody">
            <!-- Dynamic Content -->
          </div>
          <footer class="modal-footer">
            <div id="modalActionArea">
              <!-- Collect Button or Collected Status -->
            </div>
            <button type="button" class="btn-paper-close" id="modalCloseFooterBtn">Cerrar (Esc)</button>
          </footer>
        </div>
      `;
      this.container.appendChild(modalOverlay);
    }
    this.modalOverlayEl = modalOverlay;
    this.modalPaperEl = modalOverlay.querySelector('.cv-modal-paper');
    this.modalPictogramEl = modalOverlay.querySelector('#modalPictogram');
    this.modalStoreNameEl = modalOverlay.querySelector('#modalStoreName');
    this.modalSectionBadgeEl = modalOverlay.querySelector('#modalSectionBadge');
    this.modalBodyEl = modalOverlay.querySelector('#modalBody');
    this.modalActionAreaEl = modalOverlay.querySelector('#modalActionArea');
    this.modalCloseIconBtn = modalOverlay.querySelector('#modalCloseIconBtn');
    this.modalCloseFooterBtn = modalOverlay.querySelector('#modalCloseFooterBtn');

    // 4. Completion Toast / Banner
    let completionBanner = this.container.querySelector('#completionBanner');
    if (!completionBanner) {
      completionBanner = document.createElement('div');
      completionBanner.id = 'completionBanner';
      completionBanner.className = 'completion-banner hidden';
      this.container.appendChild(completionBanner);
    }
    this.completionBannerEl = completionBanner;
  }

  bindEvents() {
    // Close buttons
    this.modalCloseIconBtn.addEventListener('click', () => this.closeModal());
    this.modalCloseFooterBtn.addEventListener('click', () => this.closeModal());

    // Click outside modal paper to close
    this.modalOverlayEl.addEventListener('click', (e) => {
      if (e.target === this.modalOverlayEl) {
        this.closeModal();
      }
    });

    // Keyboard controls (E to interact, Esc to close)
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.isOpen) {
        e.preventDefault();
        this.closeModal();
      } else if (e.code === 'KeyE') {
        const isInputActive = !this.inputManager || !this.inputManager.isPaused;
        if (!this.isOpen && isInputActive && this.nearbyStorefront) {
          e.preventDefault();
          this.openModal(this.nearbyStorefront);
        }
      }
    });

    // Prompt click (touch/mouse friendly)
    this.promptEl.addEventListener('click', () => {
      if (!this.isOpen && this.nearbyStorefront) {
        this.openModal(this.nearbyStorefront);
      }
    });

    // Subscribe to CV collection progress changes
    this.cvManager.onChange((progress) => {
      this.renderProgress(progress);
      if (progress.isComplete) {
        this.showCompletionToast();
      }
    });
  }

  /**
   * Sets current nearby storefront (called from game loop).
   * Updates prompt display accordingly.
   * @param {object|null} storefront
   */
  setNearbyStorefront(storefront) {
    if (this.isOpen) {
      this.hidePrompt();
      return;
    }

    this.nearbyStorefront = storefront;
    if (storefront) {
      const isCollected = this.cvManager.isCollected(storefront.id);
      const sectionLabel = storefront.sectionEs || storefront.section;
      const actionText = isCollected ? 'Leer' : 'Visitar';
      const statusBadge = isCollected ? '<span class="prompt-badge-collected">✓ Recolectado</span>' : '';

      this.promptEl.innerHTML = `
        <span class="prompt-key">E</span>
        <span class="prompt-label">${actionText} <strong>${storefront.name}</strong> &bull; ${sectionLabel}</span>
        ${statusBadge}
      `;
      this.promptEl.classList.remove('hidden');
    } else {
      this.hidePrompt();
    }
  }

  hidePrompt() {
    this.promptEl.classList.add('hidden');
  }

  /**
   * Opens the paper-style CV modal for a storefront.
   * Pauses character movement and renders formatted content.
   * @param {object} storefront 
   */
  openModal(storefront) {
    if (!storefront) return;

    this.currentStorefront = storefront;
    this.isOpen = true;
    this.hidePrompt();

    // Pause player movement
    if (this.inputManager) {
      this.inputManager.pause();
    }

    // Populate header
    this.modalPictogramEl.textContent = storefront.pictogram || '📋';
    this.modalStoreNameEl.textContent = `${storefront.name} (${storefront.koreanName || ''})`;
    this.modalSectionBadgeEl.textContent = storefront.sectionEs || storefront.section;

    // Render body content
    this.modalBodyEl.innerHTML = this.buildFragmentHTML(storefront);

    // Render action area (Collect vs. Already Collected)
    this.updateModalActionArea(storefront);

    // Show modal
    this.modalOverlayEl.classList.remove('hidden');
  }

  /**
   * Closes modal and resumes player movement.
   */
  closeModal() {
    if (!this.isOpen) return;

    this.isOpen = false;
    this.currentStorefront = null;
    this.modalOverlayEl.classList.add('hidden');

    // Resume player movement
    if (this.inputManager) {
      this.inputManager.resume();
    }
  }

  /**
   * Updates the modal action area (Collect Fragment button or Collected badge).
   * @param {object} storefront 
   */
  updateModalActionArea(storefront) {
    const isCollected = this.cvManager.isCollected(storefront.id);

    if (isCollected) {
      this.modalActionAreaEl.innerHTML = `
        <div class="collected-status-tag">
          <span class="stamp-icon">🌸</span>
          <span>Fragmento guardado en Mi CV</span>
        </div>
      `;
    } else {
      this.modalActionAreaEl.innerHTML = `
        <button type="button" class="btn-paper-collect" id="modalCollectBtn">
          ✨ Recolectar fragmento
        </button>
      `;

      const collectBtn = this.modalActionAreaEl.querySelector('#modalCollectBtn');
      if (collectBtn) {
        collectBtn.addEventListener('click', () => {
          const success = this.cvManager.collect(storefront.id);
          if (success) {
            this.updateModalActionArea(storefront);
            this.renderProgress(this.cvManager.getProgress());
          }
        });
      }
    }
  }

  /**
   * Generates formatted Korean stationery HTML for the specific storefront fragment.
   * @param {object} sf 
   * @returns {string} HTML string
   */
  buildFragmentHTML(sf) {
    if (sf.id === 'cafe') {
      return `
        <div class="fragment-intro">
          <h3 class="fragment-title">${sf.title}</h3>
          <p class="fragment-subtitle">${sf.subtitle}</p>
        </div>
        <div class="stationery-card paper-texture">
          <p class="fragment-text">${sf.summary}</p>
          <div class="meta-grid">
            ${sf.highlights.map(h => `
              <div class="meta-item">
                <span class="meta-label">${h.label}</span>
                <span class="meta-value">${h.value}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="external-links-container">
          <h4 class="links-title">Perfiles profesionales</h4>
          <div class="links-row">
            ${sf.links.map(l => `
              <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="paper-link-btn">
                <span>${l.icon}</span> <span>${l.label}</span> &rarr;
              </a>
            `).join('')}
          </div>
        </div>
      `;
    }

    if (sf.id === 'bookstore') {
      return `
        <div class="fragment-intro">
          <h3 class="fragment-title">${sf.title}</h3>
          <p class="fragment-subtitle">${sf.subtitle}</p>
        </div>
        ${sf.items.map(item => `
          <div class="stationery-card paper-texture">
            <div class="item-header">
              <h4 class="item-institution">${item.institution}</h4>
              <span class="item-period">${item.periodEs || item.period}</span>
            </div>
            <div class="item-degree">${item.degree}</div>
            <div class="gpa-pill">🎯 ${item.gpa}</div>
            <ul class="bullet-list">
              ${(item.distinctionsEs || item.distinctions).map(d => `<li>${d}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      `;
    }

    if (sf.id === 'stationery') {
      return `
        <div class="fragment-intro">
          <h3 class="fragment-title">${sf.title}</h3>
          <p class="fragment-subtitle">${sf.subtitle}</p>
        </div>
        <div class="projects-list">
          ${sf.items.map(p => `
            <div class="stationery-card paper-texture">
              <div class="item-header">
                <h4 class="project-name">${p.name}</h4>
                <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="paper-mini-link">Repositorio &rarr;</a>
              </div>
              <div class="tech-tags">
                ${p.technologies.map(t => `<span class="tech-tag">${t}</span>`).join('')}
              </div>
              <p class="fragment-text">${p.description}</p>
              ${p.note ? `<p class="editable-note">📝 <em>${p.note}</em></p>` : ''}
            </div>
          `).join('')}
        </div>
      `;
    }

    if (sf.id === 'convenience') {
      return `
        <div class="fragment-intro">
          <h3 class="fragment-title">${sf.title}</h3>
          <p class="fragment-subtitle">${sf.subtitle}</p>
        </div>
        <div class="skills-grid">
          ${sf.categories.map(cat => `
            <div class="skill-category-card paper-texture">
              <h4 class="category-header">${cat.category}</h4>
              <div class="skill-chips">
                ${cat.skills.map(s => `<span class="skill-chip">${s}</span>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (sf.id === 'flower') {
      return `
        <div class="fragment-intro">
          <h3 class="fragment-title">${sf.title}</h3>
          <p class="fragment-subtitle">${sf.subtitle}</p>
        </div>
        <div class="experience-list">
          ${sf.positions.map(pos => `
            <div class="stationery-card paper-texture">
              <div class="item-header">
                <div>
                  <h4 class="role-title">${pos.role}</h4>
                  <span class="role-dept">${pos.department}</span>
                </div>
                <span class="item-period">${pos.period}</span>
              </div>
              <ul class="bullet-list">
                ${pos.bullets.map(b => `<li>${b}</li>`).join('')}
              </ul>
            </div>
          `).join('')}

          ${sf.honors.map(h => `
            <div class="honor-card paper-texture">
              <div class="honor-badge">🌟 Distinción académica</div>
              <h4 class="honor-title">${h.title}</h4>
              <p class="fragment-text">${h.detail}</p>
            </div>
          `).join('')}
        </div>
      `;
    }

    return `<p>Contenido de ${sf.name}</p>`;
  }

  /**
   * Renders the collapsible "Mi CV · X/5" progress panel.
   * @param {{ collectedCount: number, totalCount: number, isComplete: boolean, collectedIds: string[] }} progress 
   */
  renderProgress(progress) {
    const { collectedCount, totalCount, isComplete } = progress;
    const percent = Math.round((collectedCount / totalCount) * 100);

    const isExpanded = this.isProgressExpanded;

    this.progressPanelEl.innerHTML = `
      <div class="progress-panel-header" id="progressToggleBtn">
        <div class="panel-header-title">
          <span class="panel-icon">📋</span>
          <strong>Mi CV</strong> &bull; <span class="progress-ratio">${collectedCount}/${totalCount}</span>
          ${isComplete ? '<span class="status-complete-pill">¡Completado! ✨</span>' : ''}
        </div>
        <button type="button" class="panel-toggle-chevron" aria-label="Mostrar u ocultar progreso del CV">
          ${isExpanded ? '▲' : '▼'}
        </button>
      </div>

      <div class="progress-panel-body ${isExpanded ? '' : 'hidden'}">
        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width: ${percent}%;"></div>
        </div>

        <ul class="progress-items-list">
          ${this.cvManager.storefronts.map(sf => {
            const collected = this.cvManager.isCollected(sf.id);
            const sectionLabel = sf.sectionEs || sf.section;
            return `
              <li class="progress-item ${collected ? 'collected' : 'uncollected'}">
                <div class="progress-item-info">
                  <span class="item-pictogram">${sf.pictogram}</span>
                  <div class="item-text-group">
                    <div class="item-name">${sf.name}</div>
                    <div class="item-section">${sectionLabel}</div>
                  </div>
                </div>
                <div class="progress-item-action">
                  ${collected
                    ? `<button type="button" class="btn-reopen-fragment" data-id="${sf.id}">Leer 📖</button>`
                    : '<span class="lock-hint">🔒 Por explorar</span>'
                  }
                </div>
              </li>
            `;
          }).join('')}
        </ul>

        <div class="progress-panel-footer">
          ${isComplete
            ? `<a href="documents/cv.pdf" target="_blank" rel="noopener noreferrer" class="panel-cv-pdf-link">📄 Ver CV en PDF</a>`
            : `<span class="pdf-locked-hint">🔒 Reúne 5/5 para ver el PDF</span>`
          }
          <a href="https://github.com/nat-aglo" target="_blank" rel="noopener noreferrer" class="panel-social-link" title="GitHub" aria-label="Perfil de GitHub">
            💻
          </a>
          <a href="https://linkedin.com/in/natalia-a-06171441a" target="_blank" rel="noopener noreferrer" class="panel-social-link" title="LinkedIn" aria-label="Perfil de LinkedIn">
            💼
          </a>
        </div>
      </div>
    `;

    // Bind toggle
    const toggleHeader = this.progressPanelEl.querySelector('#progressToggleBtn');
    if (toggleHeader) {
      toggleHeader.addEventListener('click', () => {
        this.isProgressExpanded = !this.isProgressExpanded;
        this.progressPanelEl.classList.toggle('collapsed', !this.isProgressExpanded);
        this.renderProgress(this.cvManager.getProgress());
      });
    }

    // Bind reopen buttons
    const reopenBtns = this.progressPanelEl.querySelectorAll('.btn-reopen-fragment');
    reopenBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sfId = btn.getAttribute('data-id');
        const sf = this.cvManager.getFragment(sfId);
        if (sf) {
          this.openModal(sf);
        }
      });
    });
  }

  /**
   * Displays celebratory completion toast when all 5 fragments are collected.
   */
  showCompletionToast() {
    this.completionBannerEl.innerHTML = `
      <div class="completion-card">
        <span class="completion-icon">🌸🎉</span>
        <div class="completion-content">
          <h4>¡Fragmentos de CV reunidos! (5/5)</h4>
          <p>Exploraste las 5 tiendas y completaste mi CV.</p>
        </div>
        <div class="completion-actions">
          <a href="documents/cv.pdf" target="_blank" rel="noopener noreferrer" class="btn-completion-pdf">Ver PDF completo</a>
          <button type="button" class="btn-completion-dismiss" id="dismissCompletionBtn" aria-label="Cerrar aviso">&times;</button>
        </div>
      </div>
    `;
    this.completionBannerEl.classList.remove('hidden');

    const dismissBtn = this.completionBannerEl.querySelector('#dismissCompletionBtn');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        this.completionBannerEl.classList.add('hidden');
      });
    }
  }
}
