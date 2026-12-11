import { LitElement, html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'

@customElement('dn-badge')
export class DnBadge extends LitElement {
    @property({ reflect: true }) variant: 'solid' | 'outline' = 'solid'

    //declarar estilos
    static styles = css`
    :host {
        display: inline-block;
    }
    span {
        display: inline-block;
        padding: 0.25rem 1.5rem;
        border-radius: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.025em;
        border: 2px solid var(--color-breaking-600, #ff0000);
    }
    :host([variant='solid']) span {
         background: var(--color-breaking-600, #ff0000);
         color: white;
    }
    :host([variant='outline']) span {
         background: transparent;
         color: var(--color-breaking-600, #ff0000);
    }

`
//retornar el componente
  render() {
    return html`<span part="badge"><slot></slot></span>`
  }
}


// El declare global le dice a TypeScript 
// que document.querySelector('dn-badge') es un DnBadge
declare global {
    interface HTMLElementTagNameMap {
        'dn-badge': DnBadge
    }
}