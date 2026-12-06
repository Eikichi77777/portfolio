import { projects } from './project-data.js';

// One DOM instance and controller for every project. Only content is configurable.
class ProjectDialog {
  constructor(projects) {
    this.projects = projects;
    this.activeId = null;
    this.activeIndex = 0;
    this.returnHash = '#works';
    this.inertElements = [];
    this.root = document.createElement('div');
    this.root.className = 'project-dialog';
    this.root.hidden = true;
    this.root.innerHTML = `
      <section class="project-dialog__panel" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" tabindex="-1">
        <button class="project-dialog__close" type="button" aria-label="閉じる"><svg class="project-dialog__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
        <div class="project-dialog__layout">
          <div class="project-dialog__info">
            <p class="project-dialog__kicker"></p>
            <h2 id="project-dialog-title"></h2>
            <p class="project-dialog__lead"></p>
            <dl class="project-dialog__meta"></dl>
            <div class="project-dialog__copy"></div>
          </div>
          <div class="project-dialog__gallery">
            <div class="project-dialog__image-stage">
              <img class="project-dialog__image" alt="">
              <button class="project-dialog__previous" type="button" aria-label="前の画像"><svg class="project-dialog__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m15.5 5-7 7 7 7"/></svg></button>
              <button class="project-dialog__next" type="button" aria-label="次の画像"><svg class="project-dialog__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m8.5 5 7 7-7 7"/></svg></button>
            </div>
            <p class="project-dialog__caption" aria-live="polite"></p>
            <div class="project-dialog__thumbnails" aria-label="プロジェクトの画像一覧"></div>
          </div>
        </div>
      </section>`;
    document.body.append(this.root);
    this.panel = this.root.querySelector('.project-dialog__panel');
    this.closeButton = this.root.querySelector('.project-dialog__close');
    this.image = this.root.querySelector('.project-dialog__image');
    this.caption = this.root.querySelector('.project-dialog__caption');
    this.thumbnails = this.root.querySelector('.project-dialog__thumbnails');
    this.closeButton.addEventListener('click', () => this.close());
    this.root.addEventListener('click', event => {
      if (event.target === this.root) this.close();
    });
    this.root.querySelector('.project-dialog__previous').addEventListener('click', () => this.showImage(this.activeIndex - 1));
    this.root.querySelector('.project-dialog__next').addEventListener('click', () => this.showImage(this.activeIndex + 1));
    this.root.addEventListener('keydown', event => this.onKeydown(event));
    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-modal-target]');
      const id = trigger?.dataset.modalTarget;
      if (!this.projects[id] || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      this.returnFocus = trigger;
      this.returnHash = location.hash || '#works';
      history.pushState(null, '', `#${id}`);
      this.sync();
    });
    window.addEventListener('hashchange', () => this.sync());
    window.addEventListener('popstate', () => this.sync());
    this.sync();
  }

  make(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  sync() {
    const id = location.hash.slice(1);
    const project = this.projects[id];
    if (!project) {
      if (this.activeId) this.hide();
      return;
    }
    if (id === this.activeId) return;
    this.activeId = id;
    this.root.querySelector('.project-dialog__kicker').textContent = project.kicker;
    this.root.querySelector('#project-dialog-title').textContent = project.title;
    this.root.querySelector('.project-dialog__lead').textContent = project.lead;
    this.root.querySelector('.project-dialog__meta').replaceChildren(...project.meta.map(item => {
      const pair = document.createElement('div');
      pair.append(this.make('dt', item.label), this.make('dd', item.value));
      return pair;
    }));
    this.root.querySelector('.project-dialog__copy').replaceChildren(...project.sections.map(item => {
      const section = document.createElement('section');
      section.append(this.make('h3', item.title), ...item.paragraphs.map(text => this.make('p', text)));
      if (item.items.length) {
        const list = document.createElement('ul');
        list.append(...item.items.map(text => this.make('li', text)));
        section.append(list);
      }
      return section;
    }));
    this.thumbnails.replaceChildren(...project.images.map((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'project-dialog__thumbnail';
      button.setAttribute('aria-label', `${item.caption}を表示`);
      const image = document.createElement('img');
      image.src = item.src;
      image.alt = item.caption;
      image.loading = 'lazy';
      button.append(image);
      button.addEventListener('click', () => this.showImage(index));
      return button;
    }));
    this.showImage(0);
    this.root.hidden = false;
    document.body.classList.add('modal-open');
    if (!this.inertElements.length) {
      this.inertElements = [...document.body.children]
        .filter(node => node !== this.root && !['SCRIPT', 'STYLE', 'LINK'].includes(node.tagName))
        .map(node => ({node, previous:node.inert}));
      this.inertElements.forEach(({node}) => { node.inert = true; });
    }
    this.root.querySelector('.project-dialog__info').scrollTop = 0;
    this.root.querySelector('.project-dialog__layout').scrollTop = 0;
    this.closeButton.focus({preventScroll:true});
  }

  showImage(index) {
    const items = this.projects[this.activeId].images;
    this.activeIndex = (index + items.length) % items.length;
    const item = items[this.activeIndex];
    this.image.src = item.src;
    this.image.alt = item.caption;
    this.caption.textContent = `${this.activeIndex + 1} / ${items.length}　${item.caption}`;
    [...this.thumbnails.children].forEach((button, i) => {
      button.setAttribute('aria-current', String(i === this.activeIndex));
    });
    if (!this.root.hidden) this.thumbnails.children[this.activeIndex]?.scrollIntoView({block:'nearest', inline:'nearest'});
  }

  close() {
    if (!this.activeId) return;
    const hash = this.projects[this.returnHash.slice(1)] ? '#works' : this.returnHash;
    history.replaceState(null, '', hash);
    this.hide();
  }

  hide() {
    const id = this.activeId;
    this.root.hidden = true;
    this.activeId = null;
    this.inertElements.forEach(({node, previous}) => { node.inert = previous; });
    this.inertElements = [];
    document.body.classList.toggle('modal-open', Boolean(document.querySelector('.case-overlay:target')));
    const trigger = this.returnFocus?.dataset.modalTarget === id
      ? this.returnFocus : document.querySelector(`[data-modal-target="${id}"]`);
    trigger?.focus({preventScroll:true});
  }

  onKeydown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      this.showImage(this.activeIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    } else if (event.key === 'Tab') {
      const buttons = [...this.panel.querySelectorAll('button')];
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  }
}

new ProjectDialog(projects);
