// Ubin satu software: logo bila ada file-nya, kalau tidak huruf singkatannya.
export default function ToolTile({ tool, className = '' }) {
  return (
    <span
      className={`tool-tile ${className}`}
      data-fill={tool.icon && tool.fill ? 'true' : undefined}
      style={{ '--tile': tool.color, '--tile-ink': tool.ink }}
      aria-hidden="true"
    >
      {tool.icon ? <img src={tool.icon} alt="" loading="lazy" draggable="false" /> : tool.short}
    </span>
  );
}
