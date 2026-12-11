# `<dn-badge>`

Etiqueta en forma de píldora para mostrar una categoría o el tipo de una nota.

**Conceptos que introduce:** `@customElement`, `@property`, `reflect`, `:host`, `<slot>` y `::part`.

## Uso

```html
<dn-badge>Desarrollo</dn-badge>
<dn-badge variant="outline">IA</dn-badge>
```

En dev-news (React):

```tsx
<dn-badge className="mb-4">{subtitle}</dn-badge>
```

## API

### Propiedades y atributos

| Propiedad | Atributo | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `variant` | `variant` | `'solid' \| 'outline'` | `'solid'` | `solid`: fondo rojo y texto blanco. `outline`: solo borde y texto rojos. |

### Slots

| Slot | Descripción |
|---|---|
| *(por defecto)* | El texto de la etiqueta. |

### Parts

| Part | Elemento | Ejemplo |
|---|---|---|
| `badge` | El `<span>` de la píldora | `dn-badge::part(badge) { font-size: .875rem; }` |

### Variables CSS

| Variable | Uso | Respaldo |
|---|---|---|
| `--color-breaking-600` | Fondo, borde y texto | `#ff0000` |

---

## Cómo funciona, parte por parte

### 1. Importaciones

```ts
import { LitElement, html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'
```

- `LitElement`: la clase base de todos los componentes.
- `html` y `css`: funciones para escribir la plantilla y los estilos.
- `customElement` y `property`: decoradores. Se importan de `lit/decorators.js`, separados del resto, para que no ocupen espacio si no se usan.

### 2. Registro de la etiqueta

```ts
@customElement('dn-badge')
export class DnBadge extends LitElement {
```

`@customElement('dn-badge')` equivale a escribir al final del archivo:

```ts
customElements.define('dn-badge', DnBadge)
```

Desde ese momento, cada `<dn-badge>` de la página se convierte en una instancia de `DnBadge`. Si la etiqueta ya estaba en el HTML antes de que cargara el script, el navegador la "mejora" (*upgrade*) al registrarse.

### 3. La propiedad `variant`

```ts
@property({ reflect: true }) variant: 'solid' | 'outline' = 'solid'
```

- `@property()` hace que `variant` sea **reactiva**: si cambia, `render()` se vuelve a ejecutar.
- También la conecta con el atributo HTML: `<dn-badge variant="outline">` asigna `'outline'`.
- `= 'solid'` es el valor por defecto.
- **`reflect: true`** funciona en sentido contrario: si alguien cambia la propiedad desde JavaScript (`badge.variant = 'outline'`), Lit actualiza también el atributo HTML. Es necesario aquí porque los estilos dependen del **atributo** (`:host([variant='outline'])`). Sin `reflect`, el valor por defecto `'solid'` nunca aparecería como atributo y el estilo `solid` no se aplicaría.

El tipo `'solid' | 'outline'` solo ayuda en TypeScript. En HTML alguien podría escribir `variant="azul"`, y en ese caso ninguna de las dos reglas aplicaría.

### 4. Estilos

```ts
static styles = css`
  :host {
    display: inline-block;
  }
```

`:host` es la etiqueta `<dn-badge>` misma. Un elemento personalizado es `inline` por defecto, y en ese modo ignora márgenes verticales y alturas. Con `inline-block` se comporta como una píldora que respeta `margin` y `padding`, igual que un botón.

```css
span {
  display: inline-block;
  padding: 0.25rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  border: 2px solid var(--color-breaking-600, #ff0000);
}
```

Son los estilos comunes a las dos variantes. Equivalen a las clases que tenía la píldora en `SectionHeader` (`px-6 py-1 rounded-xl font-semibold uppercase tracking-wide`). Este `span` solo afecta al del componente, gracias al Shadow DOM.

El borde existe en las dos variantes, aunque en `solid` es del mismo color que el fondo. Así ambas miden lo mismo y no cambia el tamaño al alternarlas.

```css
:host([variant='solid']) span {
  background: var(--color-breaking-600, #ff0000);
  color: white;
}
:host([variant='outline']) span {
  background: transparent;
  color: var(--color-breaking-600, #ff0000);
}
```

`:host([variant='solid'])` se lee "cuando la etiqueta tiene el atributo `variant="solid"`". Es la forma de tener variantes en CSS dentro de un componente, y la razón de usar `reflect: true`.

`var(--color-breaking-600, #ff0000)` toma el rojo de la paleta de dev-news. Tailwind 4 publica cada color del `@theme` como variable CSS, y las variables sí atraviesan el Shadow DOM. Si la variable no existe (por ejemplo, en otra página), se usa `#ff0000`.

### 5. La plantilla

```ts
render() {
  return html`<span part="badge"><slot></slot></span>`
}
```

- **`<span>`**: la píldora visible.
- **`<slot>`**: aquí se muestra lo que el usuario escribe entre `<dn-badge>` y `</dn-badge>`. El texto no se copia dentro del Shadow DOM; sigue en la página y solo se proyecta en ese lugar.
- **`part="badge"`**: expone el `span` para personalizarlo desde afuera con `dn-badge::part(badge)`. Sin `part`, sería imposible estilizarlo.

### 6. Tipos globales

```ts
declare global {
  interface HTMLElementTagNameMap {
    'dn-badge': DnBadge
  }
}
```

Agrega `dn-badge` al mapa de etiquetas de TypeScript. Así, `document.querySelector('dn-badge')` devuelve un `DnBadge` y el editor autocompleta `.variant`.

---

## Personalización

```css
/* Cambiar el color de una badge */
.badge-ink {
  --color-breaking-600: var(--color-ink-800);
}

/* Ajustar el tamaño de todas */
dn-badge::part(badge) {
  font-size: 0.875rem;
  padding: 0.125rem 1rem;
}

/* Ocultarla hasta que cargue el JavaScript */
dn-badge:not(:defined) {
  visibility: hidden;
}
```

## Errores comunes

| Síntoma | Causa |
|---|---|
| Se ve como texto normal, sin estilos | El script del componente no se cargó. En DevTools no aparece `#shadow-root`. |
| Los márgenes verticales no funcionan | Falta `display: inline-block` en `:host` (o se escribió `host` sin los dos puntos). |
| La variante `solid` no se aplica | Falta `reflect: true` en la propiedad. |
| Las clases de Tailwind no cambian el interior | Es lo esperado: usa variables CSS o `::part(badge)`. |
