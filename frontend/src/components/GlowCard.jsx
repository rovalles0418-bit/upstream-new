export default function GlowCard({ as: Tag = 'section', className = '', children, ...rest }) {
  return (
    <Tag className={`up-card ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  )
}
