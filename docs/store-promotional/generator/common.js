// Shared helpers of the store visuals (promo.html) and the demo animation (demo.html).

/**
Draws a curved arrow below the tab strip, from one element to another.
@param {SVGSVGElement} svg - Overlay receiving the arrow.
@param {HTMLElement} container - Positioned ancestor of the overlay (origin of the coordinates).
@param {HTMLElement} from - Start element.
@param {HTMLElement} to - End element (the arrow head points to it).
*/
// eslint-disable-next-line no-unused-vars
function drawArrow(svg, container, from, to) {
  const origin = container.getBoundingClientRect();
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const x1 = a.left + (a.width / 2) - origin.left;
  const y1 = a.bottom - origin.top + 4;
  const x2 = b.left + (b.width / 2) - origin.left;
  const y2 = b.bottom - origin.top + 6;
  const dip = 46;
  const curve = `M${x1},${y1} C${x1},${y1 + dip} ${x2},${y2 + dip} ${x2},${y2 + 4}`;
  svg.innerHTML = `
    <defs>
      <marker id="head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#e8604f"/>
      </marker>
    </defs>
    <path d="${curve}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    <path d="${curve}" fill="none" stroke="#e8604f" stroke-width="5" stroke-linecap="round" marker-end="url(#head)"/>`;
}
