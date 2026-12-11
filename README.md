# dev-ui

Librería de componentes web hecha con [Lit](https://lit.dev) para el sitio **dev-news**.


Los componentes son etiquetas HTML propias (`<dn-badge>`, `<dn-favorite-button>`, `<dn-copy-button>`) que funcionan en cualquier página: HTML puro, React, Next.js, Vue o WordPress.

# Lo básico de Lit (lo que vas a usar el 90 % del tiempo)
- @customElement('dn-badge'): registra la etiqueta HTML.
- @property(): un dato que llega desde afuera, como una prop.
- @state(): estado interno.
- render(): devuelve html\...``, se vuelve a ejecutar cuando cambia una propiedad.
- static styles = css\...``: estilos aislados con Shadow DOM.
- <slot>: donde va el contenido que pones entre las etiquetas, como children.

## Componentes

| Etiqueta | Para qué sirve | Documentación |
|---|---|---|
| `<dn-badge>` | Etiqueta de categoría o tipo de nota | [dn-badge.md](/docs/dn-badge.md) |
| `<dn-favorite-button>` | Botón de corazón para favoritos | [dn-favorite-button.md](/docs/dn-favorite-button.md) |
| `<dn-copy-button>` | Botón para copiar código | [dn-copy-button.md](/docs/dn-copy-button.md) |

Cada documento explica cómo usar el componente y luego lo recorre parte por parte. Se recomienda leerlos en ese orden, porque cada uno introduce conceptos nuevos.

---

## Conceptos base

### ¿Qué es un componente web?

Es una etiqueta HTML que defines tú. El navegador la trata como cualquier otra (`<button>`, `<div>`) una vez que el JavaScript la registra. Se apoya en tres estándares del navegador, sin frameworks:

1. **Custom Elements**: registrar una etiqueta nueva (`customElements.define`).
2. **Shadow DOM**: un DOM interno, aislado del resto de la página.
3. **Templates y slots**: lugares donde se inserta el contenido que pone quien usa la etiqueta.

Lit es una capa delgada encima de estos estándares que hace el trabajo repetitivo: volver a pintar cuando cambia un dato, manejar atributos y escribir plantillas.

### Anatomía de un componente de Lit

```ts
import { LitElement, html, css } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'

@customElement('dn-ejemplo')            // 1. Registra la etiqueta
export class DnEjemplo extends LitElement { // 2. Hereda de LitElement

  @property() titulo = ''               // 3. Dato que llega desde afuera
  @state() private abierto = false      // 4. Estado interno

  static styles = css`...`              // 5. Estilos aislados

  render() {                            // 6. Qué se pinta
    return html`<p>${this.titulo}</p>`
  }
}

declare global {                        // 7. Tipos para TypeScript
  interface HTMLElementTagNameMap {
    'dn-ejemplo': DnEjemplo
  }
}
```

| Parte | Qué hace |
|---|---|
| `@customElement('nombre')` | Registra la etiqueta en el navegador. El nombre **debe llevar un guion** (`dn-badge`, no `badge`), para no chocar con etiquetas futuras de HTML. |
| `extends LitElement` | Da al componente su comportamiento reactivo: cuando cambia un dato, vuelve a pintar. |
| `@property()` | Un dato público. Se puede poner como atributo en HTML (`<dn-ejemplo titulo="Hola">`) o como propiedad en JavaScript (`el.titulo = 'Hola'`). Es el equivalente a las *props* de React. |
| `@state()` | Un dato privado. También vuelve a pintar al cambiar, pero no aparece como atributo. Es el equivalente a `useState` de React. |
| `static styles` | CSS que solo afecta el interior del componente. |
| `render()` | Devuelve la plantilla. Lit la vuelve a ejecutar cada vez que cambia una `@property` o un `@state`, y solo actualiza las partes del DOM que cambiaron. |
| `declare global` | Le dice a TypeScript que `document.querySelector('dn-ejemplo')` devuelve un `DnEjemplo`, con sus propiedades. |

### Plantillas: `html` y sus marcas

`html\`...\`` es un *tagged template* de JavaScript. Dentro de él, el carácter antes del atributo cambia su significado:

| Sintaxis | Qué hace | Ejemplo |
|---|---|---|
| `attr=${v}` | Pone un atributo con texto | `aria-label=${this.label}` |
| `?attr=${v}` | Agrega el atributo si `v` es verdadero y lo quita si es falso | `?disabled=${this.disabled}` |
| `.prop=${v}` | Asigna una propiedad de JavaScript (útil para objetos y arreglos) | `.items=${this.lista}` |
| `@evento=${fn}` | Escucha un evento | `@click=${this.copy}` |
| `${v}` como contenido | Inserta texto o una plantilla anidada | `<p>${this.titulo}</p>` |

Lit enlaza `this` automáticamente en `@evento`, así que no hace falta `.bind(this)`.

### Shadow DOM y estilos

Todo lo que pinta `render()` vive dentro de un **shadow root** (en DevTools aparece como `#shadow-root`). Eso tiene dos efectos:

- **Los estilos de adentro no salen.** Un `span { ... }` en el componente no afecta a los `<span>` de la página.
- **Los estilos de afuera no entran.** Ni Tailwind ni `globals.css` llegan al interior.

Hay tres formas controladas de cruzar esa frontera:

| Mecanismo | Dirección | Uso en esta librería |
|---|---|---|
| **Variables CSS** (`var(--color-breaking-600)`) | Afuera → adentro | Los colores. Las variables **sí** atraviesan el Shadow DOM, por eso los componentes usan la paleta de Tailwind de dev-news. |
| **`::part()`** | Afuera → adentro | Ajustes puntuales. Un elemento con `part="badge"` se estiliza desde afuera con `dn-badge::part(badge)`. |
| **Herencia** (`color`, `font`) | Afuera → adentro | Las propiedades heredables, como el color o la fuente del texto, sí pasan. |

Cada `var()` lleva un segundo valor de respaldo, por ejemplo `var(--color-breaking-600, #ff0000)`. Si la página no define la variable, se usa el respaldo.

### `:host`

Dentro de `static styles`, `:host` se refiere a la propia etiqueta (`<dn-badge>`), no a su interior.

```css
:host { display: inline-block; }                 /* la etiqueta completa */
:host([variant='outline']) span { ... }          /* cuando la etiqueta tiene ese atributo */
```

Por defecto, un elemento personalizado se comporta como `display: inline`. Por eso todos los componentes declaran `display` en `:host`.

### Slots

`<slot>` marca dónde va el contenido que el usuario pone entre las etiquetas, igual que `children` en React.

```html
<dn-badge>Desarrollo</dn-badge>
```

El texto `Desarrollo` sigue en el DOM normal (*light DOM*); el navegador solo lo **muestra** en el lugar del `<slot>`. Por eso es visible para buscadores aunque el componente aún no haya cargado.

### Ciclo de vida básico

| Método | Cuándo se ejecuta | Uso típico |
|---|---|---|
| `constructor()` | Al crear el elemento | Casi nunca hace falta en Lit |
| `connectedCallback()` | Al insertarse en la página | Agregar listeners globales |
| `render()` | Al iniciar y cada vez que cambia un dato reactivo | Pintar |
| `updated(changed)` | Después de cada actualización | Reaccionar a cambios ya pintados |
| `disconnectedCallback()` | Al quitarse de la página | Limpiar timers y listeners |

Al sobrescribir un método del ciclo de vida, siempre llama primero a la versión del padre: `super.disconnectedCallback()`.

### Eventos propios

Para avisar algo hacia afuera, el componente dispara un `CustomEvent`:

```ts
this.dispatchEvent(new CustomEvent('dn-algo', {
  detail: { ... },   // datos del evento
  bubbles: true,     // sube por el DOM
  composed: true,    // sale del Shadow DOM
}))
```

Sin `composed: true`, el evento se queda dentro del componente y nadie de afuera lo escucha. Los nombres de eventos de esta librería empiezan con `dn-` para no chocar con los del navegador.

---

## Principios de diseño de la librería

1. **Los componentes muestran; la aplicación decide.** `dn-favorite-button` no guarda favoritos: recibe `active` y la aplicación (Zustand en dev-news) maneja el estado.
2. **Colores con variables de la paleta**, siempre con respaldo.
3. **Accesibles desde el inicio**: `type="button"`, `aria-*`, foco visible con `:focus-visible`.
4. **Prefijo `dn-`** en etiquetas y eventos.
5. **Sin contenido importante dentro del Shadow DOM**: el texto que importa para SEO va en el slot.

## Cómo agregar un componente nuevo

1. Crea `src/components/dn-nombre.ts` con la anatomía de arriba.
2. Expórtalo en `src/index.ts`.
3. Agrégalo a `index.html` para probarlo con `npm run dev`.
4. Escribe su documento en `docs/dn-nombre.md` siguiendo el formato de los existentes.
5. En dev-news, declara su etiqueta en el archivo de tipos de JSX.

## Comandos

```bash
npm run dev      # página de pruebas con recarga automática
npm run build    # compila la librería en dist/
```
