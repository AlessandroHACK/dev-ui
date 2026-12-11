import { LitElement, html, css } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'

@customElement('dn-copy-button')
export class DnCopyButton extends LitElement {
  // Llega desde afuera: el texto a copiar
  @property() value = ''

  // Estado interno: nadie de afuera lo cambia
  @state() private copied = false

  private timer?: number

  static styles = css`
    :host {
      display: inline-block;
    }
    button {
      font: inherit;
      font-size: 0.8rem;
      padding: 0.25rem 0.75rem;
      border-radius: 0.5rem;
      border: 1px solid var(--color-ink-600, #555050);
      background: var(--color-ink-800, #282526);
      color: var(--color-ink-50, #faf9f9);
      cursor: pointer;
    }
    button:hover {
      border-color: var(--color-breaking-500, #ff2323);
    }
    button:focus-visible {
      outline: 2px solid var(--color-breaking-500, #ff2323);
      outline-offset: 2px;
    }
  `

  private async copy() {
    try {
      await navigator.clipboard.writeText(this.value)
      this.copied = true

      // Avisar a quien use el componente
      this.dispatchEvent(
        new CustomEvent('dn-copy', {
          detail: { value: this.value },
          bubbles: true,
          composed: true,
        })
      )

      clearTimeout(this.timer)
      this.timer = window.setTimeout(() => (this.copied = false), 2000)
    } catch {
      // El navegador bloqueó el portapapeles (por ejemplo, sin HTTPS)
    }
  }

  // Se ejecuta cuando el componente se quita de la página
  disconnectedCallback() {
    super.disconnectedCallback()
    clearTimeout(this.timer)
  }

  render() {
    return html`
      <button type="button" @click=${this.copy}>
        <span aria-live="polite">${this.copied ? 'Copiado ✓' : 'Copiar'}</span>
      </button>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'dn-copy-button': DnCopyButton
  }
}