# `<dn-copy-button>`

Botón que copia un texto al portapapeles y muestra "Copiado ✓" durante 2 segundos. Pensado para los bloques de código de los tutoriales.

**Conceptos que introduce:** `@state`, eventos de la plantilla (`@click`), funciones asíncronas, `CustomEvent` y el ciclo de vida (`disconnectedCallback`).

## Uso

```html
<dn-copy-button value="npm install lit"></dn-copy-button>
```

Dentro de un bloque de código:

```html
<pre style="position: relative;">
  <dn-copy-button
    value="const saludo = 'hola'"
    style="position: absolute; top: 0.5rem; right: 0.5rem;"
  ></dn-copy-button>
  <code>const saludo = 'hola'</code>
</pre>
```

Escuchar cuando se copia:

```js
document.addEventListener('dn-copy', (e) => {
  console.log('Se copió:', e.detail.value)
})
```

> El portapapeles solo funciona en `localhost` o con HTTPS. Si abres el HTML como archivo (`file://`), falla.

## API

### Propiedades y atributos

| Propiedad | Atributo | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `value` | `value` | `string` | `''` | El texto que se copia. |

### Estado interno

| Estado | Tipo | Descripción |
|---|---|---|
| `copied` | `boolean` | `true` durante 2 segundos después de copiar. No se puede cambiar desde afuera. |

### Eventos

| Evento | `detail` | Cuándo |
|---|---|---|
| `dn-copy` | `{ value: string }` | Después de copiar con éxito. Burbujea y sale del Shadow DOM. |

### Variables CSS

| Variable | Uso | Respaldo |
|---|---|---|
| `--color-ink-800` | Fondo | `#282526` |
| `--color-ink-600` | Borde | `#555050` |
| `--color-ink-50` | Texto | `#faf9f9` |
| `--color-breaking-500` | Borde al pasar el mouse y foco | `#ff2323` |

---

## Cómo funciona, parte por parte

### 1. Importaciones

```ts
import { customElement, property, state } from 'lit/decorators.js'
```

`state` es nuevo respecto a los componentes anteriores.

### 2. Propiedad, estado y timer

```ts
@property() value = ''
@state() private copied = false
private timer?: number
```

Tres tipos de dato distintos:

| Dato | Quién lo cambia | ¿Vuelve a pintar? | ¿Atributo HTML? |
|---|---|---|---|
| `value` (`@property`) | Quien usa el componente | Sí | Sí |
| `copied` (`@state`) | Solo el componente | Sí | No |
| `timer` (campo normal) | Solo el componente | No | No |

- **`value`**: igual que las props de React. Llega desde afuera.
- **`copied`**: igual que `useState` de React. Es `private` porque nadie de afuera debería cambiarlo.
- **`timer`**: guarda el identificador del `setTimeout`. No lleva decorador porque cambiarlo no afecta lo que se ve; volver a pintar sería trabajo inútil.

### 3. Estilos

```css
button {
  font: inherit;
  font-size: 0.8rem;
  ...
}
```

`font: inherit` hace que el botón use la fuente de la página. Por defecto, los botones usan la fuente del sistema e ignoran la del sitio. Después se ajusta solo el tamaño.

Los colores salen de la escala `ink` de la paleta, porque el botón vive sobre bloques de código oscuros. El rojo aparece en `:hover` y `:focus-visible` como acento.

### 4. El método `copy()`

```ts
private async copy() {
  try {
    await navigator.clipboard.writeText(this.value)
    this.copied = true
```

- `navigator.clipboard.writeText` es la API moderna del portapapeles. Devuelve una promesa, por eso el método es `async` y usa `await`.
- Si copia bien, `this.copied = true` hace que `render()` se ejecute y el texto cambie a "Copiado ✓".

```ts
    this.dispatchEvent(
      new CustomEvent('dn-copy', {
        detail: { value: this.value },
        bubbles: true,
        composed: true,
      })
    )
```

El componente avisa hacia afuera que copió. Esto permite, por ejemplo, mostrar una notificación o registrar una métrica sin modificar el componente.

| Opción | Qué hace | Si falta |
|---|---|---|
| `detail` | Los datos que viajan con el evento | El evento llega sin datos |
| `bubbles: true` | El evento sube por los ancestros, como un clic | Solo se puede escuchar en la propia etiqueta |
| `composed: true` | El evento atraviesa el Shadow DOM | Nadie fuera del componente lo recibe |

El nombre empieza con `dn-` para no chocar con eventos del navegador como `copy`, que ya existe.

```ts
    clearTimeout(this.timer)
    this.timer = window.setTimeout(() => (this.copied = false), 2000)
```

Después de 2 segundos, `copied` vuelve a `false` y el texto regresa a "Copiar".

`clearTimeout` va antes porque, si el usuario da tres clics seguidos, sin él el primer timer regresaría el texto a "Copiar" antes de tiempo. Así, cada clic reinicia la cuenta.

Se usa `window.setTimeout` (y no solo `setTimeout`) porque en TypeScript devuelve un `number`, que coincide con el tipo de `timer`.

```ts
  } catch {
    // El navegador bloqueó el portapapeles
  }
}
```

`writeText` falla si la página no es segura (sin HTTPS) o si el usuario negó el permiso. El `catch` evita un error sin manejar en la consola.

### 5. Limpieza: `disconnectedCallback`

```ts
disconnectedCallback() {
  super.disconnectedCallback()
  clearTimeout(this.timer)
}
```

Se ejecuta cuando el componente se quita de la página, por ejemplo al navegar a otra nota en dev-news. Cancela el timer pendiente, para no cambiar el estado de un componente que ya no está en pantalla.

`super.disconnectedCallback()` va primero porque `LitElement` también hace su propia limpieza en ese método. Si se omite, se rompe el comportamiento interno de Lit.

Es el equivalente a la función de limpieza de un `useEffect` en React.

### 6. La plantilla

```ts
render() {
  return html`
    <button type="button" @click=${this.copy}>
      <span aria-live="polite">${this.copied ? 'Copiado ✓' : 'Copiar'}</span>
    </button>
  `
}
```

| Parte | Qué hace |
|---|---|
| `@click=${this.copy}` | Escucha el clic del botón. Lit enlaza `this` automáticamente, así que dentro de `copy()` `this` es el componente. |
| `aria-live="polite"` | Cuando cambia el texto, el lector de pantalla anuncia "Copiado" al terminar lo que esté leyendo. Sin esto, una persona ciega no sabría si funcionó. |
| `${this.copied ? ... : ...}` | El texto cambia según el estado. Lit solo actualiza ese texto, no vuelve a crear el botón. |

---

## Flujo completo de un clic

```
Usuario hace clic
  → @click llama a copy()
  → navigator.clipboard.writeText(value)
  → copied = true            → render(): "Copiado ✓"
  → dispatchEvent('dn-copy') → los listeners de afuera reciben { value }
  → setTimeout 2 s
  → copied = false           → render(): "Copiar"
```

## Errores comunes

| Síntoma | Causa |
|---|---|
| No pasa nada al hacer clic | La página no es segura (`file://`) o el script del componente no está cargado. |
| El listener de `dn-copy` nunca se ejecuta | Falta `composed: true` o `bubbles: true`. |
| `this` es `undefined` dentro de `copy()` | El método se pasó fuera de una plantilla de Lit (por ejemplo, a `addEventListener`) sin `.bind(this)`. Dentro de `@click` no ocurre. |
| El texto vuelve a "Copiar" antes de tiempo | Falta `clearTimeout` antes de crear el nuevo timer. |
