# CSS Comparison

## Computed vs Declared CSS

### Computed Styles
The final browser-rendered values after the full cascade:
- `getComputedStyle(element)` returns the actual rendered values
- Includes inheritance, specificity resolution, media query application
- This is what the user actually sees

### Declared Styles
The original declarations found in stylesheets:
- Extracted from `document.styleSheets`
- Includes inline styles, `<style>` tags, external stylesheets
- May be overridden by higher-specificity rules
- Cross-origin stylesheets may be inaccessible

## Comparison Process

1. User enters expected CSS for a class
2. CSS is parsed into property-value pairs
3. Each value is normalized (colors, units, keywords)
4. Compared against computed values from `getComputedStyle()`
5. Property applicability is checked (flex props only on flex containers, etc.)
6. Declared rules are checked for overrides

## Normalization

All values are normalized before comparison:

- Colors: `#fff` → `rgb(255, 255, 255)`
- Zero values: `0px` → `0`
- Font weights: `normal` → `400`, `bold` → `700`
- Units: lowercase, standardized
- Whitespace: collapsed

## Comparison Statuses

| Status | Description |
|--------|-------------|
| match | Values are identical after normalization |
| equivalent | Semantically equal (e.g., `#fff` vs `rgb(255,255,255)`) |
| mismatch | Values differ |
| missing | Expected property not found in computed styles |
| unexpected | Computed property not in expected CSS (strict mode) |
| overridden | Declaration exists but another rule wins |
| not-applicable | Property doesn't apply to this element |
| unavailable | Source could not be inspected |

## Strict Mode

- **Off** (default): Only properties in expected CSS are checked
- **On**: All computed properties are checked; unexpected ones are flagged

## Limitations

- Cross-origin stylesheets may be inaccessible due to CORS
- `getComputedStyle()` returns computed (not specified) values
- Shorthand properties are expanded for comparison
- Some values (like `auto`, `normal`) have complex computed behavior
