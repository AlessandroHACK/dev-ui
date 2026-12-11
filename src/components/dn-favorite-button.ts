import { LitElement, html, css, svg } from 'lit'
import { customElement, property } from 'lit/decorators.js'

@customElement('dn-favorite-button')
export class DnFavoriteButton extends LitElement {
  // type: Boolean → el atributo presente = true, ausente = false
  @property({ type: Boolean, reflect: true }) active = false
  @property({ type: Boolean }) disabled = false

  static styles = css`
    :host {
      display: inline-block;
    }
    button {
      display: inline-flex;
      padding: 0;
      border: 0;
      background: none;
      cursor: pointer;
      color: var(--color-breaking-500, #ff2323);
    }
    button:disabled {
      cursor: default;
      opacity: 0.5;
    }
    button:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
      border-radius: 4px;
    }
    svg {
      width: 2rem;
      height: 2rem;
    }
  `

  render() {
    const heart = svg`
      <path
        d="M12 21s-7-4.4-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.6-9.5 9-9.5 9z"
        fill=${this.active ? 'currentColor' : 'none'}
        stroke="currentColor"
        stroke-width="2"
      />`

    return html`
      <button
        type="button"
        ?disabled=${this.disabled}
        aria-pressed=${this.active ? 'true' : 'false'}
        aria-label=${this.active ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">${heart}</svg>
      </button>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'dn-favorite-button': DnFavoriteButton
  }
}