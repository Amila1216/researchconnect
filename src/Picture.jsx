// Keep short asset keys in the demo records, including the standalone build.
const images = import.meta.glob('./images/*.webp', { eager: true, import: 'default' })
export function Picture({ src, alt = '', ...props }) {
  return <img src={images[src] || images['./images/symbol.webp']} alt={alt} {...props} />
}
