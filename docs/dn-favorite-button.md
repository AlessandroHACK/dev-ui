# `<dn-favorite-button>`

Botón de corazón para agregar o quitar una nota de favoritos.

**Conceptos que introduce:** propiedades booleanas, atributos condicionales (`?attr=`), plantillas `svg`, `currentColor` y accesibilidad de botones tipo *toggle*.

## Uso

```html
<dn-favorite-button></dn-favorite-button>
<dn-favorite-button active></dn-favorite-button>
<dn-favorite-button disabled></dn-favorite-button>
```

El componente **no guarda** los favoritos: solo muestra el estado que le indican. Quien lo usa escucha el clic y decide.

```html
<dn-favorite-button id="fav"></dn-favorite-button>

<script type="module">
  const fav = document.querySelector('#fav')
  fav.addEventListener('click', () => {
    fav.active = !fav.active
  })
</script>
```

En dev-news (React + Zustand):

```tsx
<dn-favorite-button
  active={active}
  disabled={!hydrated}
  onClick={() => toggleFavorite(post)}
/>
```

## API

### Propiedades y atributos

| Propiedad | Atributo | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `active` | `active` | `boolean` | `false` | Corazón relleno. Se refleja como atributo. |
| `disabled` | `disabled` | `boolean` | `false` | Desactiva el botón. |

### Eventos

| Evento | Cuándo |
|---|---|
| `click` | Evento nativo del navegador. Sale del Shadow DOM y llega a la etiqueta. |

### Parts

No expone parts.

### Variables CSS

| Variable | Uso | Respaldo |
|---|---|---|
| `--color-breaking-500` | Color del corazón | `#ff2323` |

---

## Cómo funciona, parte por parte

### 1. Importaciones

```ts
import { LitElement, html, css, svg } from 'lit'
```

`svg` es nueva respecto a `dn-badge`. Es como `html`, pero para elementos que van **dentro** de un `<svg>` (`<path>`, `<circle>`, `<g>`). Los elementos SVG pertenecen a otro "espacio de nombres" del navegador, y si se crean con `html` no se dibujan.

### 2. Propiedades booleanas

```ts
@property({ type: Boolean, reflect: true }) active = false
@property({ type: Boolean }) disabled = false
```

En HTML, los atributos booleanos funcionan por **presencia**, no por valor:

```html
<dn-favorite-button active>            <!-- active = true -->
<dn-favorite-button>                   <!-- active = false -->
<dn-favorite-button active="false">    <!-- active = true (¡el atributo existe!) -->
```

`type: Boolean` le dice a Lit que convierta el atributo con esa regla. Sin esta opción, Lit leería el valor como texto: `active=""` sería una cadena vacía.

- **`active` lleva `reflect: true`**: al cambiar `fav.active = true` desde JavaScript, aparece el atributo `active` en la etiqueta. Sirve para verlo en DevTools y para estilizar desde afuera con `dn-favorite-button[active]`.
- **`disabled` no lo lleva**: solo hace falta que llegue al botón interno.

### 3. Estilos

```css
:host {
  display: inline-block;
}
```

Igual que en `dn-badge`: la etiqueta se comporta como un bloque en línea.

```css
button {
  display: inline-flex;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  color: var(--color-breaking-500, #ff2323);
}
```

- Las primeras cuatro líneas quitan el estilo por defecto del navegador al botón, para que solo se vea el ícono.
- `display: inline-flex` evita un espacio extra debajo del SVG, que aparece cuando un elemento en línea se alinea con la línea base del texto.
- **`color`** define el color del corazón, aunque el botón no tenga texto (ver `currentColor` abajo).

```css
button:disabled {
  cursor: default;
  opacity: 0.5;
}
```

Estado desactivado: sin cursor de mano y semitransparente.

```css
button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
  border-radius: 4px;
}
```

Contorno al navegar con el teclado. `:focus-visible` (a diferencia de `:focus`) no aparece al hacer clic con el mouse, solo con Tab.

```css
svg {
  width: 2rem;
  height: 2rem;
}
```

Tamaño del ícono, igual a `h-8 w-8` del `AddToFavorites` original.

### 4. El corazón

```ts
const heart = svg`
  <path
    d="M12 21s-7-4.4-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.6-9.5 9-9.5 9z"
    fill=${this.active ? 'currentColor' : 'none'}
    stroke="currentColor"
    stroke-width="2"
  />`
```

- **`d`**: las instrucciones de dibujo del corazón (mover, curvas y arcos) en un área de 24 × 24.
- **`fill`**: el relleno. Si `active` es verdadero se rellena; si no, queda vacío. Es lo único que cambia entre los dos estados.
- **`stroke`**: el contorno, siempre visible.

**`currentColor`** significa "el valor de la propiedad `color` de este elemento". El `path` no tiene `color`, así que lo hereda:

```
button   color: var(--color-breaking-500)   ← se define aquí
  └─ svg     hereda
       └─ path   fill / stroke = currentColor → rojo
```

Así basta cambiar la variable o el `color` del botón para recolorear todo el ícono.

### 5. La plantilla

```ts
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
```

| Parte | Qué hace |
|---|---|
| `type="button"` | Sin esto, un `<button>` dentro de un `<form>` envía el formulario. |
| `?disabled=${...}` | El `?` agrega el atributo `disabled` si el valor es verdadero y lo quita si es falso. Con `disabled=${...}` (sin `?`) se escribiría `disabled="false"`, y el botón quedaría desactivado igual, porque basta con que el atributo exista. |
| `aria-pressed` | Le dice al lector de pantalla que es un botón de dos estados y si está activado. Se pasa como texto `'true'`/`'false'` porque los atributos ARIA son cadenas. |
| `aria-label` | El nombre accesible del botón, ya que no tiene texto visible. |
| `viewBox="0 0 24 24"` | El sistema de coordenadas del dibujo. Permite escalar el ícono a cualquier tamaño sin deformarlo. |
| `aria-hidden="true"` | Oculta el SVG a los lectores de pantalla: el botón ya tiene su `aria-label`. |
| `${heart}` | Inserta el `path` creado con `svg`. |

### 6. ¿Por qué funciona el `click` desde afuera?

El evento `click` del navegador es `composed`: cruza la frontera del Shadow DOM. Al hacer clic en el `<button>` interno, el evento sube hasta `<dn-favorite-button>` y cualquier listener de afuera lo recibe. Por eso no hace falta un evento propio.

Cuando el botón está `disabled`, el navegador no dispara el `click`.

---

## Errores comunes

| Síntoma | Causa |
|---|---|
| `active="false"` lo muestra activo | Los booleanos se activan por presencia del atributo. Quita el atributo, o usa la propiedad: `el.active = false`. |
| El corazón no aparece | El `path` se creó con `html` en lugar de `svg`. |
| El corazón sale negro | Falta el `color` en el botón, o la variable no existe y no hay respaldo. |
| El clic no cambia el corazón | Es lo esperado: el componente no guarda estado. Quien lo usa debe cambiar `active`. |
